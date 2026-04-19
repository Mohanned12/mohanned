import React from 'react';

export default function SummaryPanel({ stats }) {
  if (!stats) return null;
  
  const m = stats.missing_values || {};
  const sumMissing = Object.values(m).reduce((a, b) => a + b, 0);

  const numCols = stats.numeric_columns?.length || 0;
  // Subtract numeric columns from total to get categorical (object/string etc)
  const catCols = stats.total_columns - numCols;

  return (
    <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ fontSize: '18px', marginBottom: '20px', borderBottom: '1px solid #2a2a4a', paddingBottom: '10px' }}>
        Aperçu des données
      </h2>
      
      <div className="metric-card">
        <div className="metric-label">Total des lignes</div>
        <div className="metric-value">{stats.total_rows?.toLocaleString() || 0}</div>
      </div>
      
      <div className="metric-card">
        <div className="metric-label">Total des colonnes</div>
        <div className="metric-value">{stats.total_columns || 0}</div>
      </div>
      
      <div className="metric-card">
        <div className="metric-label">Lignes en double</div>
        <div className="metric-value">{stats.duplicates || 0}</div>
      </div>
      
      <div className="metric-card">
        <div className="metric-label">Valeurs manquantes</div>
        <div className="metric-value">{sumMissing}</div>
      </div>
      
      <div className="metric-card">
        <div className="metric-label">Colonnes numériques</div>
        <div className="metric-value">{numCols}</div>
      </div>
      
      <div className="metric-card">
        <div className="metric-label">Colonnes catégorielles</div>
        <div className="metric-value">{catCols}</div>
      </div>

      <h3 style={{ fontSize: '14px', marginTop: '24px', marginBottom: '12px', color: '#888' }}>
        Détails des colonnes
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {Object.entries(stats.data_types || {}).map(([col, type]) => {
          const isNumeric = stats.numeric_columns?.includes(col);
          const colMissing = m[col] || 0;
          let minVal, maxVal;
          if (isNumeric && stats.numeric_stats && stats.numeric_stats[col]) {
            minVal = stats.numeric_stats[col].min;
            maxVal = stats.numeric_stats[col].max;
          }

          return (
            <div key={col} style={{ background: '#0f0f1a', padding: '10px', borderRadius: '8px', border: '1px solid #2a2a4a', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <strong style={{ color: 'white', wordBreak: 'break-word', paddingRight: '8px' }}>{col}</strong>
                <span style={{ 
                  background: isNumeric ? 'rgba(124, 58, 237, 0.2)' : 'rgba(20, 184, 166, 0.2)', 
                  color: isNumeric ? '#a78bfa' : '#5eead4',
                  padding: '2px 6px', 
                  borderRadius: '12px', 
                  fontSize: '11px',
                  whiteSpace: 'nowrap'
                }}>
                  {isNumeric ? 'Numérique' : 'Catégorielle'}
                </span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#888', fontSize: '12px' }}>
                <span>Manquant : {colMissing}</span>
                {isNumeric && minVal !== undefined && (
                  <span>[{minVal} - {maxVal}]</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
