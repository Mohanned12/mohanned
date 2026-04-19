import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useData } from '../context/DataContext';
import API_BASE from '../config';
import ReactMarkdown from 'react-markdown';
import { GitCompare, Plus } from 'lucide-react';

export default function ComparePage() {
  const [searchParams] = useSearchParams();
  const { savedDatasets } = useData();
  
  const [datasetA, setDatasetA] = useState(searchParams.get('dataset_a') || '');
  const [datasetB, setDatasetB] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [compareResult, setCompareResult] = useState(null);

  const handleCompare = async () => {
    if (!datasetA || !datasetB) return;
    if (datasetA === datasetB) {
      alert("Veuillez sélectionner deux jeux de données différents à comparer.");
      return;
    }
    
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/api/datasets/compare`, {
        dataset_ids: [parseInt(datasetA), parseInt(datasetB)]
      });
      setCompareResult(res.data);
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la comparaison des jeux de données.");
    } finally {
      setLoading(false);
    }
  };

  const dsAInfo = compareResult?.datasets.find(d => d.id === parseInt(datasetA));
  const dsBInfo = compareResult?.datasets.find(d => d.id === parseInt(datasetB));

  return (
    <div className="fade-in" style={{ maxWidth: '1440px', margin: '0 auto', paddingBottom: '40px' }}>
      <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GitCompare color="#7C3AED" /> Comparer les Jeux de Données
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Sélectionnez deux jeux de données pour générer une analyse comparative par l'IA.</p>
        </div>
        <button className="btn-outline" onClick={() => setCompareResult(null)}>
          <Plus size={16} /> New Comparison
        </button>
      </header>

      {!compareResult && (
        <div className="glass-panel fade-in" style={{ padding: '32px', textAlign: 'center', maxWidth: '800px', margin: '40px auto' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '32px', marginBottom: '32px' }}>
            <div style={{ flex: 1, textAlign: 'left' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#ccc' }}>Jeu de données A</label>
              <select value={datasetA} onChange={e => setDatasetA(e.target.value)} className="modal-input">
                <option value="">-- Sélectionnez un jeu de données --</option>
                {savedDatasets.map(ds => (
                  <option key={ds.id} value={ds.id}>{ds.name} ({ds.rows} lignes)</option>
                ))}
              </select>
            </div>
            
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#888' }}>
              VS
            </div>

            <div style={{ flex: 1, textAlign: 'left' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#ccc' }}>Jeu de données B</label>
              <select value={datasetB} onChange={e => setDatasetB(e.target.value)} className="modal-input">
                <option value="">-- Sélectionnez un jeu de données --</option>
                {savedDatasets.map(ds => (
                  <option key={ds.id} value={ds.id}>{ds.name} ({ds.rows} lignes)</option>
                ))}
              </select>
            </div>
          </div>
          
          <button 
            className="btn-primary" 
            style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '16px' }}
            disabled={!datasetA || !datasetB || loading}
            onClick={handleCompare}
          >
            {loading ? 'Analyse des différences...' : 'Analyser et comparer'}
          </button>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div className="spinner"></div>
          <h3>L'IA compare vos jeux de données...</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Cela peut prendre 10 à 20 secondes.</p>
        </div>
      )}

      {compareResult && !loading && dsAInfo && dsBInfo && (
        <div className="fade-in">
          {/* Side by Side KPI Table */}
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '18px' }}>Comparaison des métriques</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr>
                  <th style={{ padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>Métrique</th>
                  <th style={{ padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#7C3AED' }}>{dsAInfo.name}</th>
                  <th style={{ padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#06B6D4' }}>{dsBInfo.name}</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px' }}>Total Lignes</td>
                  <td style={{ padding: '12px' }}>{dsAInfo.profile.rows?.toLocaleString() || 0}</td>
                  <td style={{ padding: '12px' }}>{dsBInfo.profile.rows?.toLocaleString() || 0}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px' }}>Total Colonnes</td>
                  <td style={{ padding: '12px' }}>{dsAInfo.profile.columns?.length || 0}</td>
                  <td style={{ padding: '12px' }}>{dsBInfo.profile.columns?.length || 0}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px' }}>Valeurs Manquantes</td>
                  <td style={{ padding: '12px' }}>{dsAInfo.profile.missing_cells || 0}</td>
                  <td style={{ padding: '12px' }}>{dsBInfo.profile.missing_cells || 0}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* AI Comparison Summary */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ margin: '0 0 24px', fontSize: '18px', color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>Analyse Comparative IA</h3>
            <div className="markdown-content" style={{ color: '#eee', lineHeight: '1.6', fontSize: '15px' }}>
              <ReactMarkdown>{compareResult.ai_comparison}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
