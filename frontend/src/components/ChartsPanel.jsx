import React, { useState, useEffect } from 'react';

export default function ChartsPanel({ stats, backendCharts }) {
  if (!backendCharts || Object.keys(backendCharts).length === 0) {
    return (
      <div className="panel">
        <h2 style={{ fontSize: '18px', marginBottom: '20px', borderBottom: '1px solid #2a2a4a', paddingBottom: '10px' }}>
          Visualizations
        </h2>
        <p style={{ color: '#888' }}>No charts generated from backend yet.</p>
      </div>
    );
  }

  const numCols = stats?.numeric_columns?.length || 0;
  const catCols = (stats?.total_columns || 0) - numCols;

  // Defaults based on requested rules
  const defaultChart1 = catCols > 0 ? 'bar' : (numCols > 0 ? 'histogram' : Object.keys(backendCharts)[0]);
  const defaultChart2 = numCols > 1 ? 'heatmap' : 'line';
  const defaultChart3 = 'pie';

  const [chart1, setChart1] = useState(defaultChart1);
  const [chart2, setChart2] = useState(defaultChart2);
  const [chart3, setChart3] = useState(defaultChart3);

  // Fallbacks if default type is missing from backendCharts
  const safeGet = (targetChart, setFunc, backupPriority) => {
    if (!backendCharts[targetChart]) {
      const available = Object.keys(backendCharts);
      available.forEach(type => {
        if (targetChart !== type && backupPriority.includes(type)) {
           // We could auto-switch here, but for simplicity we rely on the dropdown.
        }
      });
    }
  }

  const availableOptions = Object.keys(backendCharts).map(key => (
    <option key={key} value={key}>{key.charAt(0).toUpperCase() + key.slice(1)}</option>
  ));

  return (
    <div className="panel" style={{ paddingRight: '12px' }}>
      <h2 style={{ fontSize: '18px', marginBottom: '20px', borderBottom: '1px solid #2a2a4a', paddingBottom: '10px' }}>
        Visualizations
      </h2>

      {/* CHART 1 */}
      <div className="chart-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <strong style={{ color: 'white' }}>Distribution Chart</strong>
          <select value={chart1} onChange={e => setChart1(e.target.value)}>
            <option value="">Select...</option>
            {availableOptions}
          </select>
        </div>
        {chart1 && backendCharts[chart1] ? (
          <>
            <img src={`data:image/png;base64,${backendCharts[chart1]}`} alt={`${chart1} chart`} style={{ width: '100%', borderRadius: '8px' }} />
            <p style={{ color: '#888', fontSize: '12px', marginTop: '8px', textAlign: 'center' }}>Showing {chart1} visualization</p>
          </>
        ) : (
          <p style={{ color: '#555', textAlign: 'center' }}>Chart not available. Select another type.</p>
        )}
      </div>

      {/* CHART 2 */}
      <div className="chart-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <strong style={{ color: 'white' }}>Relationships</strong>
          <select value={chart2} onChange={e => setChart2(e.target.value)}>
            <option value="">Select...</option>
            {availableOptions}
          </select>
        </div>
        {chart2 && backendCharts[chart2] ? (
          <>
            <img src={`data:image/png;base64,${backendCharts[chart2]}`} alt={`${chart2} chart`} style={{ width: '100%', borderRadius: '8px' }} />
            <p style={{ color: '#888', fontSize: '12px', marginTop: '8px', textAlign: 'center' }}>Showing {chart2} visualization</p>
          </>
        ) : (
          <p style={{ color: '#555', textAlign: 'center' }}>Chart not available. Select another type.</p>
        )}
      </div>

      {/* CHART 3 */}
      <div className="chart-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <strong style={{ color: 'white' }}>Additional View</strong>
          <select value={chart3} onChange={e => setChart3(e.target.value)}>
            <option value="">Select...</option>
            {availableOptions}
          </select>
        </div>
        {chart3 && backendCharts[chart3] ? (
          <>
            <img src={`data:image/png;base64,${backendCharts[chart3]}`} alt={`${chart3} chart`} style={{ width: '100%', borderRadius: '8px' }} />
            <p style={{ color: '#888', fontSize: '12px', marginTop: '8px', textAlign: 'center' }}>Showing {chart3} visualization</p>
          </>
        ) : (
          <p style={{ color: '#555', textAlign: 'center' }}>Chart not available. Select another type.</p>
        )}
      </div>

    </div>
  );
}
