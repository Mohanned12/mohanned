import React from 'react';
import { useData } from '../context/DataContext';

export default function ContextPanel({ onSuggestionClick }) {
  const { activeDataset } = useData();
  
  if (!activeDataset || !activeDataset.analysisResult) return null;
  const { fileName, analysisResult } = activeDataset;
  const { stats } = analysisResult;

  const suggestions = [
    "Show me a bar chart",
    "What are the outliers?",
    "Summarize this data",
    "Show correlation between columns",
    "Which value appears most?"
  ];

  return (
    <div style={{ padding: '24px', height: '100%', overflowY: 'auto' }} className="custom-scrollbar">
      <h2 style={{ fontSize: '18px', marginBottom: '24px', color: '#fff' }}>Dataset Context</h2>
      
      <div style={{ marginBottom: '24px' }}>
        <p style={{ margin: '0 0 8px 0', color: 'var(--text-secondary)', fontSize: '12px' }}>FILE INFO</p>
        <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ color: '#fff', fontWeight: '500', marginBottom: '8px', wordBreak: 'break-all' }}>{fileName}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <span>{stats.rows.toLocaleString()} rows</span>
            <span>{stats.columns.length} columns</span>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <p style={{ margin: '0 0 8px 0', color: 'var(--text-secondary)', fontSize: '12px' }}>COLUMNS</p>
        <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', maxHeight: '200px', overflowY: 'auto' }} className="custom-scrollbar">
          {stats.columns.map(col => (
            <div key={col.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '13px' }}>
              <span style={{ color: '#ddd' }}>{col.name}</span>
              <span style={{ color: col.type === 'number' || col.type === 'numeric' ? '#a78bfa' : '#67e8f9' }}>{col.type}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p style={{ margin: '0 0 8px 0', color: 'var(--text-secondary)', fontSize: '12px' }}>SUGGESTED QUESTIONS</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {suggestions.map((q, i) => (
            <button 
              key={i}
              onClick={() => onSuggestionClick(q)}
              style={{
                backgroundColor: 'rgba(124,58,237,0.1)',
                border: '1px solid rgba(124,58,237,0.3)',
                color: '#d8b4fe',
                padding: '6px 12px',
                borderRadius: '16px',
                fontSize: '12px',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(124,58,237,0.2)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(124,58,237,0.1)'}
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
