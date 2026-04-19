import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import Sidebar from './components/Sidebar';
import UploadModal from './components/UploadModal';
import DashboardPage from './pages/DashboardPage';
import DatasetsPage from './pages/DatasetsPage';
import ComparePage from './pages/ComparePage';
import ChatPage from './pages/ChatPage';
import AuthPage from './pages/AuthPage';
import { useData } from './context/DataContext';
import './App.css';

function AppContent() {
  const { currentUser } = useData();

  if (!currentUser) {
    return <AuthPage />;
  }

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        
        <main className="main-content custom-scrollbar">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/datasets" element={<DatasetsPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/chat" element={<ChatPage />} />
          </Routes>
        </main>
        
        <UploadModal />
      </div>
    </BrowserRouter>
  );
}

function App() {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}

export default App;
