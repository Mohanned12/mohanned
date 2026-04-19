import React from 'react';
import { NavLink } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { LayoutDashboard, Folder, GitCompare, MessageSquare, UploadCloud, Hexagon, LogOut } from 'lucide-react';

export default function Sidebar() {
  const { openUploadModal, logout, currentUser } = useData();

  return (
    <div className="sidebar">
      <div style={{ padding: '30px 24px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 'bold', margin: '0', display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', textTransform: 'capitalize' }}>
          <Hexagon fill="#7C3AED" color="#7C3AED" size={24} /> mohanned
        </h1>
      </div>

      <nav style={{ padding: '0 16px', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <NavLink to="/" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} end>
          <LayoutDashboard size={18} /> Tableau de bord
        </NavLink>
        <NavLink to="/datasets" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Folder size={18} /> Mes Données
        </NavLink>
        <NavLink to="/compare" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <GitCompare size={18} /> Comparer
        </NavLink>
        <NavLink to="/chat" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <MessageSquare size={18} /> Chat IA
        </NavLink>
      </nav>

      <div style={{ padding: '24px 16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '13px' }}>
           Bonjour, <strong>{currentUser}</strong>
        </div>
        <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginBottom: '12px' }} onClick={openUploadModal}>
          <UploadCloud size={18} /> Importer
        </button>
        <button className="btn-outline" style={{ width: '100%', justifyContent: 'center', borderColor: 'transparent' }} onClick={logout}>
          <LogOut size={16} /> Se déconnecter
        </button>
      </div>
    </div>
  );
}
