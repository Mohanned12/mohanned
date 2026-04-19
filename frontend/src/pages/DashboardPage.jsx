import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import KPICard from '../components/KPICard';
import DonutChart from '../components/DonutChart';
import LineChart from '../components/LineChart';
import BarChart from '../components/BarChart';
import StatsTable from '../components/StatsTable';
import { LayoutGrid, Box, AlertTriangle, FileWarning, BarChart2, FolderOpen, UploadCloud } from 'lucide-react';

export default function DashboardPage() {
  const { activeDataset, openUploadModal } = useData();
  const navigate = useNavigate();

  if (!activeDataset) {
    return (
      <div className="empty-state fade-in">
        <UploadCloud size={64} color="var(--glass-border)" style={{ marginBottom: '24px' }} />
        <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>Bienvenue sur mohanned</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', maxWidth: '400px' }}>
          Veuillez importer un jeu de données pour commencer l'analyse. L'IA générera automatiquement des insights.
        </p>
        <div style={{ display: 'flex', gap: '16px' }}>
          <button className="btn-primary" onClick={openUploadModal}>
            <UploadCloud size={18} /> Importer un jeu de données
          </button>
          <button className="btn-outline" onClick={() => navigate('/datasets')}>
             <FolderOpen size={16} /> Charger les données
          </button>
        </div>
      </div>
    );
  }

  const { stats, backendCharts } = activeDataset.analysisResult;
  const rawData = activeDataset.rawData;

  return (
    <div className="fade-in" style={{ maxWidth: '1440px', margin: '0 auto', paddingBottom: '40px' }}>
      <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '24px', margin: '0 0 8px 0', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 'normal', fontSize: '18px' }}>Jeu de données : </span>
            {activeDataset.fileName}
          </h1>
        </div>
      </header>

      {/* ROW 1: KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '24px' }}>
        <KPICard 
           label="Total Rows" 
           value={stats.rows.toLocaleString()} 
           icon={LayoutGrid} 
           color="#7C3AED" 
           borderColor="#7C3AED" 
        />
        <KPICard 
           label="Total Columns" 
           value={stats.columns.length} 
           icon={Box} 
           color="#06B6D4" 
           borderColor="#06B6D4" 
        />
        <KPICard 
           label="Missing Values" 
           value={stats.missing_cells > 0 ? stats.missing_cells.toLocaleString() : "Clean ✓"} 
           icon={AlertTriangle} 
           color={stats.missing_cells > 0 ? "#F59E0B" : "#10B981"} 
           borderColor={stats.missing_cells > 0 ? "#F59E0B" : "#10B981"} 
        />
        <KPICard 
           label="Duplicates" 
           value={stats.duplicate_rows > 0 ? stats.duplicate_rows.toLocaleString() : "None ✓"} 
           icon={FileWarning} 
           color={stats.duplicate_rows > 0 ? "#EC4899" : "#10B981"} 
           borderColor={stats.duplicate_rows > 0 ? "#EC4899" : "#10B981"} 
        />
      </div>

      {/* ROW 2: Main Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '35% 35% calc(30% - 48px)', gap: '24px', marginBottom: '24px' }}>
        <DonutChart stats={stats} />
        <LineChart stats={stats} rawData={rawData} />
        <BarChart stats={stats} />
      </div>

      {/* ROW 3: Details */}
      <div style={{ display: 'grid', gridTemplateColumns: '60% calc(40% - 24px)', gap: '24px' }}>
        {/* Heatmap */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>Variable Correlation Heatmap</h3>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {backendCharts && backendCharts.heatmap ? (
              <img 
                src={`data:image/png;base64,${backendCharts.heatmap}`} 
                alt="Correlation Heatmap" 
                style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '8px' }}
              />
            ) : (
               <div style={{ color: 'var(--text-secondary)' }}>Not enough numeric data for correlation heatmap</div>
            )}
          </div>
        </div>

        <StatsTable stats={stats} />
      </div>
    </div>
  );
}
