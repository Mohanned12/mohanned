import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import DatasetCard from '../components/DatasetCard';
import axios from 'axios';
import API_BASE from '../config';

export default function DatasetsPage() {
  const { savedDatasets, fetchSavedDatasets, loadDataset, openUploadModal } = useData();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSavedDatasets();
  }, []);

  const handleLoad = async (id) => {
    await loadDataset(id);
    navigate('/');
  };

  const handleCompare = (id) => {
    navigate(`/compare?dataset_a=${id}`);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this dataset completely?")) {
      try {
        await axios.delete(`${API_BASE}/api/datasets/${id}`);
        fetchSavedDatasets();
      } catch (err) {
        alert("Failed to delete dataset.");
      }
    }
  };

  const filtered = savedDatasets.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="fade-in" style={{ maxWidth: '1440px', margin: '0 auto', paddingBottom: '40px' }}>
      <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '24px' }}>My Datasets</h2>
          <span style={{ color: 'var(--text-secondary)', fontSize: '14px', background: 'rgba(255,255,255,0.05)', padding: '4px 12px', borderRadius: '16px' }}>
            {savedDatasets.length} total
          </span>
        </div>
        
        <div style={{ display: 'flex', gap: '16px' }}>
          <input 
            type="text" 
            placeholder="Search datasets..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ 
              padding: '8px 16px', 
              borderRadius: '8px', 
              border: '1px solid rgba(255,255,255,0.1)', 
              background: 'rgba(255,255,255,0.05)', 
              color: '#fff',
              outline: 'none',
              width: '250px'
            }}
          />
        </div>
      </header>

      {savedDatasets.length === 0 ? (
        <div className="empty-state glass-panel" style={{ padding: '60px 24px', marginTop: '24px' }}>
           <h3 style={{ fontSize: '20px', marginBottom: '12px' }}>Aucun jeu de données enregistré</h3>
           <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Importez votre premier fichier pour commencer à construire votre base de données.</p>
           <button className="btn-primary" onClick={openUploadModal}>Importer un jeu de données</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {filtered.map(ds => (
            <DatasetCard 
              key={ds.id} 
              dataset={ds} 
              onLoad={handleLoad} 
              onCompare={handleCompare} 
              onDelete={handleDelete} 
            />
          ))}
          {filtered.length === 0 && (
             <div style={{ color: 'var(--text-secondary)' }}>No datasets match your search.</div>
          )}
        </div>
      )}
    </div>
  );
}
