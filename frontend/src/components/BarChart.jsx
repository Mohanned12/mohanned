import React, { useState, useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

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
      ticks: { color: "#888" },
      grid: { display: false }
    },
    y: {
      ticks: { color: "#888" },
      grid: { color: "rgba(255,255,255,0.05)" }
    }
  },
  maintainAspectRatio: false,
  indexAxis: 'y', // Horizontal bars
};

export default function BarChart({ stats }) {
  const categoricalCols = stats.columns.filter(c => c.type === 'string' || c.type === 'object' || c.type === 'categorical' || c.value_counts);
  const defaultCol = categoricalCols.length > 0 ? categoricalCols[0].name : stats.columns[0].name;

  const [selectedCol, setSelectedCol] = useState(defaultCol);

  const chartData = useMemo(() => {
    const colStat = stats.columns.find(c => c.name === selectedCol);
    if (!colStat) return null;

    let labels = [];
    let data = [];

    if (colStat.value_counts) {
      // Sort counts descending
      const sortedCounts = Object.entries(colStat.value_counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10); // top 10 values

      labels = sortedCounts.map(item => String(item[0]).substring(0, 20)); // truncate long strings
      data = sortedCounts.map(item => item[1]);
    } else {
      labels = ['Value'];
      data = [colStat.mean || 10]; // Fallback if no counts available
    }

    return {
      labels,
      datasets: [
        {
          label: 'Frequency',
          data,
          backgroundColor: (context) => {
            const ctx = context.chart.ctx;
            const gradient = ctx.createLinearGradient(0, 0, 400, 0); // horizontal gradient
            gradient.addColorStop(0, "#7C3AED"); // purple
            gradient.addColorStop(1, "#06B6D4"); // cyan
            return gradient;
          },
          borderRadius: 4,
        },
      ],
    };
  }, [selectedCol, stats]);

  if (!chartData) return null;

  return (
    <div className="glass-panel" style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '18px' }}>Frequency</h3>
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

      <div style={{ position: 'relative', flexGrow: 1, minHeight: '220px' }}>
        <Bar data={chartData} options={darkTheme} />
      </div>
    </div>
  );
}
