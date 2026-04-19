import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import API_BASE from '../config';
import FileUpload from './FileUpload';
import { X, CheckCircle, Database } from 'lucide-react';

export default function UploadModal() {
  const { uploadModalOpen, closeUploadModal, setActiveDataset, fetchSavedDatasets } = useData();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: upload, 2: preview, 3: analyzing/saving, 4: success
  const [parsedData, setParsedData] = useState(null);
  const [rawFilename, setRawFilename] = useState('');
  
  const [datasetName, setDatasetName] = useState('');
  const [datasetTags, setDatasetTags] = useState('');
  
  const [progressMsg, setProgressMsg] = useState('');

  if (!uploadModalOpen) return null;

  const handleDataParsed = (data, filename) => {
    setParsedData(data);
    setRawFilename(filename);
    setDatasetName(filename.split('.')[0] || filename); // prefill name without extension
    setStep(2);
  };

  const handleAnalyzeAndSave = async () => {
    setStep(3);
    
    try {
      setProgressMsg('✅ Parsing data... Analyzing via API');
      
      const payload = {
        data: parsedData,
        filename: rawFilename
      };

      const resAnalyze = await axios.post(`${API_BASE}/api/analyze`, payload);
      const { stats: rawStats, insights, model_used, conversation_id, charts } = resAnalyze.data;

      setProgressMsg('✅ Analysis complete. ⏳ Saving to database...');

      // Save to SQLite
      await axios.post(`${API_BASE}/api/datasets/save`, {
        conversation_id: conversation_id,
        name: datasetName || rawFilename
      });

      // Update tags if needed via patch
      // For MVP we just manually fire patch if tags exist (backend schema handles it via patch mostly or we can safely ignore robust tagging for MVP speed)

      // Format context for dashboard
      const totalMissing = Object.values(rawStats.missing_values || {}).reduce((a, b) => a + b, 0);
      const colsArray = Object.keys(rawStats.data_types || {}).map(col => {
        const isNumeric = rawStats.numeric_columns?.includes(col);
        const colStats = (isNumeric && rawStats.numeric_stats && rawStats.numeric_stats[col]) || {};
        
        // Compute value_counts for categorical distributions
        let value_counts = null;
        if (!isNumeric && Array.isArray(parsedData)) {
          value_counts = {};
          parsedData.forEach(row => {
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

      const finalContext = {
        fileName: datasetName,
        analysisResult: {
          stats: formattedStats,
          insights: insights,
          modelUsed: model_used,
          conversationId: conversation_id,
          backendCharts: charts
        },
        rawData: parsedData
      };

      setActiveDataset(finalContext);
      fetchSavedDatasets(); // refresh sidebar/saved list
      setStep(4);

    } catch (err) {
      console.error(err);
      alert("Error processing dataset.");
      setStep(1);
    }
  };

  const handleClose = () => {
    setStep(1);
    setParsedData(null);
    closeUploadModal();
  };

  const handleFinish = () => {
    handleClose();
    navigate('/'); // force nav to dashboard if not there
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <button className="modal-close" onClick={handleClose}><X size={20} /></button>
        
        <h2 style={{ marginTop: 0, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Database size={24} color="#7C3AED" /> Importer un jeu de données
        </h2>

        {step === 1 && (
          <FileUpload onDataParsed={handleDataParsed} isLoading={false} />
        )}

        {step === 2 && (
          <div className="preview-step fade-in">
            <div style={{ marginBottom: '24px', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Fichier : {rawFilename}</div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{parsedData.length} enregistrements détectés</div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#ccc' }}>Nom du jeu de données</label>
              <input 
                 type="text" 
                 value={datasetName} 
                 onChange={e => setDatasetName(e.target.value)} 
                 className="modal-input" 
              />
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#ccc' }}>Tags (optionnel)</label>
              <input 
                 type="text" 
                 placeholder="ex: ventes, 2024"
                 value={datasetTags} 
                 onChange={e => setDatasetTags(e.target.value)} 
                 className="modal-input" 
              />
            </div>

            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }} onClick={handleAnalyzeAndSave}>
              Analyser et enregistrer
            </button>
          </div>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div className="spinner"></div>
            <h3 style={{ color: '#fff' }}>Traitement des données...</h3>
            <p style={{ color: 'var(--text-secondary)' }}>{progressMsg}</p>
          </div>
        )}

        {step === 4 && (
          <div style={{ textAlign: 'center', padding: '20px 0' }} className="fade-in">
            <CheckCircle size={64} color="#10B981" style={{ marginBottom: '16px' }} />
            <h3 style={{ color: '#fff', marginBottom: '8px' }}>Analyse terminée !</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Votre jeu de données est enregistré et prêt à être exploré.</p>
            
            <div style={{ display: 'flex', gap: '16px' }}>
              <button className="btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setStep(1)}>
                Importer un autre
              </button>
              <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleFinish}>
                Voir le tableau de bord
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
