import React from 'react';
import { BarChart2, Trash2, Calendar } from 'lucide-react';

export default function DatasetCard({ dataset, onLoad, onCompare, onDelete }) {
  // Format Date gracefully: 'Jan 15, 2025'
  const dateObj = new Date(dataset.uploaded_at);
  const dateStr = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  
  // Calculate relative time: '2 days ago'
  const diffTime = Math.abs(new Date() - dateObj);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const relativeStr = diffDays === 0 ? "Aujourd'hui" : diffDays === 1 ? 'Hier' : `il y a ${diffDays} jours`;

  return (
    <div className="dataset-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(124, 58, 237, 0.1)', padding: '8px', borderRadius: '8px', color: '#7C3AED' }}>
            <BarChart2 size={20} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '16px', color: '#fff', wordBreak: 'break-all' }}>{dataset.name}</h3>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
              <Calendar size={12} /> {dateStr}
              <span style={{ margin: '0 4px' }}>·</span>
              <span>{relativeStr}</span>
            </div>
          </div>
        </div>
        
        <button className="btn-icon btn-danger" onClick={() => onDelete(dataset.id)} title="Delete Database Entry" style={{ padding: '6px' }}>
           <Trash2 size={16} />
        </button>
      </div>

      <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#ccc', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <span><strong>{dataset.rows?.toLocaleString() || 0}</strong> lignes</span>
        <span><strong>{dataset.columns || 0}</strong> colonnes</span>
      </div>

      <div style={{ marginBottom: '24px', minHeight: '52px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {dataset.column_names && dataset.column_names.slice(0, 3).map((col, idx) => (
            <span key={idx} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', color: '#dedede' }}>
              {col}
            </span>
          ))}
          {dataset.column_names && dataset.column_names.length > 3 && (
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', alignSelf: 'center', paddingLeft: '4px' }}>
              + {dataset.column_names.length - 3} autres
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button className="btn-primary" style={{ flex: 2, justifyContent: 'center' }} onClick={() => onLoad(dataset.id)}>
          Charger et analyser
        </button>
        <button className="btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={() => onCompare(dataset.id)}>
          Comparer
        </button>
      </div>
    </div>
  );
}
