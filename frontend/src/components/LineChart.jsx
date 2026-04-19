import React, { useState, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend);

const darkTheme = {
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: "rgba(0,0,0,0.8)",
      titleColor: "#fff",
      bodyColor: "#ccc",
    }
  },
  scales: {
    x: {
      ticks: { color: "#888", maxTicksLimit: 10 },
      grid: { color: "rgba(255,255,255,0.05)" }
    },
    y: {
      ticks: { color: "#888", maxTicksLimit: 8 },
      grid: { color: "rgba(255,255,255,0.05)" }
    }
  },
  maintainAspectRatio: false,
  elements: {
    line: { tension: 0.4 }, // smooth curves
    point: { radius: 0, hitRadius: 10, hoverRadius: 4 }
  }
};

export default function LineChart({ stats, rawData }) {
  const numericCols = stats.columns.filter(c => c.type === 'number' || c.type === 'numeric');
  const defaultCol = numericCols.length > 0 ? numericCols[0].name : stats.columns[0].name;

  const [selectedCol, setSelectedCol] = useState(defaultCol);

  const chartData = useMemo(() => {
    if (!rawData || rawData.length === 0) return null;

    // Optional: look for date column
    const dateCol = stats.columns.find(c => c.type === 'datetime' || c.name.toLowerCase().includes('date') || c.name.toLowerCase().includes('time'));
    
    // We limit points to prevent massive chart freeze, take every Nth row or first 100
    const sampleSize = Math.min(rawData.length, 200);
    const step = Math.max(1, Math.floor(rawData.length / sampleSize));
    
    let labels = [];
    let dataContext = [];

    for (let i = 0; i < rawData.length; i += step) {
      if (dateCol && rawData[i][dateCol.name]) {
        labels.push(String(rawData[i][dateCol.name]).substring(0, 10)); // just display small string
      } else {
        labels.push(`Row ${i+1}`);
      }
      
      let val = parseFloat(rawData[i][selectedCol]);
      dataContext.push(isNaN(val) ? 0 : val);
    }

    return {
      labels,
      datasets: [
        {
          label: selectedCol,
          data: dataContext,
          borderColor: '#06B6D4',
          backgroundColor: (context) => {
            const ctx = context.chart.ctx;
            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, "rgba(124,58,237,0.5)"); // purple
            gradient.addColorStop(1, "rgba(6,182,212,0.0)"); // cyan trans
            return gradient;
          },
          borderWidth: 2,
          fill: true,
        },
      ],
    };
  }, [selectedCol, stats, rawData]);

  if (!chartData) return null;
  
  // Calculate min max for annotations basically
  const dataVals = chartData.datasets[0].data;
  const maxVal = Math.max(...dataVals);
  const minVal = Math.min(...dataVals);

  return (
    <div className="glass-panel" style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '18px' }}>Trend Analysis</h3>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Min: {minVal.toFixed(2)} | Max: {maxVal.toFixed(2)}</span>
        </div>
        <select 
          value={selectedCol} 
          onChange={(e) => setSelectedCol(e.target.value)}
          className="chart-select"
        >
          {numericCols.length > 0 
            ? numericCols.map(c => <option key={c.name} value={c.name}>{c.name}</option>)
            : stats.columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)
          }
        </select>
      </div>

      <div style={{ position: 'relative', flexGrow: 1, minHeight: '220px' }}>
        <Line data={chartData} options={darkTheme} />
      </div>
    </div>
  );
}
