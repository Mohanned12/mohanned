import React, { useState, useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const darkTheme = {
  plugins: {
    legend: {
      position: 'bottom',
      labels: { color: "#ffffff", font: { size: 12 }, padding: 20 }
    },
    tooltip: {
      backgroundColor: "rgba(0,0,0,0.8)",
      titleColor: "#fff",
      bodyColor: "#ccc",
    }
  },
  cutout: '70%',
  maintainAspectRatio: false
};

const CHART_COLORS = ["#7C3AED","#06B6D4","#10B981","#F59E0B","#EC4899","#EF4444","#8B5CF6","#14B8A6"];

export default function DonutChart({ stats }) {
  // Find a categorical column
  const categoricalCols = stats.columns.filter(c => c.type === 'string' || c.type === 'object' || c.type === 'categorical');
  const defaultCol = categoricalCols.length > 0 ? categoricalCols[0].name : stats.columns[0].name;

  const [selectedCol, setSelectedCol] = useState(defaultCol);

  const chartData = useMemo(() => {
    const colStat = stats.columns.find(c => c.name === selectedCol);
    if (!colStat) return null;

    let labels = [];
    let data = [];

    // If categorical and has top_values or value_counts
    if (colStat.value_counts) {
      labels = Object.keys(colStat.value_counts).slice(0, 8);
      data = Object.values(colStat.value_counts).slice(0, 8);
    } else {
      // Fallback dummy distribution if no counts available
      labels = ['Total'];
      data = [colStat.count || stats.rows];
    }

    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: CHART_COLORS,
          borderColor: 'rgba(255,255,255,0.05)',
          borderWidth: 1,
        },
      ],
    };
  }, [selectedCol, stats]);

  if (!chartData) return null;

  const totalCount = chartData.datasets[0].data.reduce((a, b) => a + b, 0);

  return (
    <div className="glass-panel" style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '18px' }}>Distribution</h3>
        </div>
        <select 
          value={selectedCol} 
          onChange={(e) => setSelectedCol(e.target.value)}
          className="chart-select"
        >
          {categoricalCols.length > 0 
            ? categoricalCols.map(c => <option key={c.name} value={c.name}>{c.name}</option>)
            : stats.columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)
          }
        </select>
      </div>

      <div style={{ position: 'relative', flexGrow: 1, minHeight: '200px' }}>
        <Doughnut data={chartData} options={darkTheme} />
        <div style={{
          position: 'absolute',
          top: '40%', // Adjust to account for bottom legend
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>{totalCount}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Total</div>
        </div>
      </div>
    </div>
  );
}
