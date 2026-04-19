import React from 'react';

export default function StatsTable({ stats }) {
  if (!stats?.columns) return null;

  return (
    <div className="glass-panel" style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>Column Statistics</h3>
      
      <div style={{ flexGrow: 1, overflowY: 'auto', maxHeight: '300px' }} className="custom-scrollbar">
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
          <thead style={{ position: 'sticky', top: 0, backgroundColor: '#12122a', zIndex: 1 }}>
            <tr>
              <th style={{ padding: '12px 8px', borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>Column</th>
              <th style={{ padding: '12px 8px', borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>Type</th>
              <th style={{ padding: '12px 8px', borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>Min</th>
              <th style={{ padding: '12px 8px', borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>Max</th>
              <th style={{ padding: '12px 8px', borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>Mean</th>
              <th style={{ padding: '12px 8px', borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>Missing</th>
            </tr>
          </thead>
          <tbody>
            {stats.columns.map((col, idx) => {
              const isNumeric = col.type === 'number' || col.type === 'numeric';
              return (
                <tr key={col.name} style={{ backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                  <td style={{ padding: '12px 8px', fontWeight: '500' }}>{col.name}</td>
                  <td style={{ padding: '12px 8px' }}>
                    <span 
                      style={{ 
                        padding: '4px 8px', 
                        borderRadius: '12px', 
                        fontSize: '12px',
                        backgroundColor: isNumeric ? 'rgba(124,58,237,0.2)' : 'rgba(6,182,212,0.2)',
                        color: isNumeric ? '#a78bfa' : '#67e8f9'
                      }}
                    >
                      {col.type}
                    </span>
                  </td>
                  <td style={{ padding: '12px 8px', color: '#ccc' }}>
                    {col.min ? Number(col.min).toFixed(2) : '-'}
                  </td>
                  <td style={{ padding: '12px 8px', color: '#ccc' }}>
                    {col.max ? Number(col.max).toFixed(2) : '-'}
                  </td>
                  <td style={{ padding: '12px 8px', color: '#ccc' }}>
                    {col.mean ? Number(col.mean).toFixed(2) : '-'}
                  </td>
                  <td style={{ padding: '12px 8px', color: col.missing_count > 0 ? '#F59E0B' : '#10B981' }}>
                    {col.missing_count}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
