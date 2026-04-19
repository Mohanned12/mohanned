import React from 'react';

export default function KPICard({ label, value, icon: Icon, color, borderColor }) {
  return (
    <div 
      className="glass-panel" 
      style={{ 
        padding: '24px', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '16px',
        borderBottom: `4px solid ${borderColor}`,
        borderRadius: '16px 16px 8px 8px'
      }}
    >
      <div 
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          backgroundColor: `${color}20`, // 20% opacity of the color
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: color
        }}
      >
        <Icon size={24} />
      </div>
      <div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '4px' }}>
          {label}
        </div>
        <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#fff' }}>
          {value}
        </div>
      </div>
    </div>
  );
}
