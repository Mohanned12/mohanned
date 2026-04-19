import React, { useState } from 'react';
import { FilePlus, FileText, ArrowRight } from 'lucide-react';
import axios from 'axios';
import API_BASE from '../config';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../components/FileUpload';
import { useData } from '../context/DataContext';

export default function UploadPage() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { setAnalysisData } = useData();

  const handleDataParsed = async (data, filename) => {
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_BASE}/api/analyze`, {
        data: data,
        filename: filename
      });

      const rawStats = response.data.stats;
      
      // Calculate derived/formatted stats structure for UI components
      const totalMissing = Object.values(rawStats.missing_values || {}).reduce((a, b) => a + b, 0);
      const colsArray = Object.keys(rawStats.data_types || {}).map(col => {
        const isNumeric = rawStats.numeric_columns?.includes(col);
        const colStats = (isNumeric && rawStats.numeric_stats && rawStats.numeric_stats[col]) || {};
        
        // Compute value_counts for categorical distributions
        let value_counts = null;
        if (!isNumeric && Array.isArray(data)) {
          value_counts = {};
          data.forEach(row => {
            const val = row[col];
            if (val !== undefined && val !== null && val !== "") {
              const key = String(val);
              value_counts[key] = (value_counts[key] || 0) + 1;
            }
          });
        }
        
        return {
          name: col,
          type: isNumeric ? 'numeric' : 'categorical',
          missing_count: rawStats.missing_values?.[col] || 0,
          min: colStats.min,
          max: colStats.max,
          mean: colStats.mean,
          value_counts: value_counts
        };
      });

      const formattedStats = {
        rows: rawStats.total_rows || 0,
        columns: colsArray,
        missing_cells: totalMissing,
        duplicate_rows: rawStats.duplicates || 0
      };

      setAnalysisData(filename, {
        stats: formattedStats,
        insights: response.data.insights,
        modelUsed: response.data.model_used,
        conversationId: response.data.conversation_id,
        backendCharts: response.data.charts
      }, data);
      
      // Navigate to the dashboard after successful analysis
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert("Error analyzing data. Ensure backend is running and GITHUB_MODELS_TOKEN is set.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '24px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '32px', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '8px' }}>
          <span style={{ color: '#7C3AED' }}>✦</span> DataAI
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Powered by GitHub Models</p>
      </div>
      
      <div style={{ width: '100%', maxWidth: '600px' }}>
        <FileUpload onDataParsed={handleDataParsed} isLoading={isLoading} />
      </div>
    </div>
  );
}
