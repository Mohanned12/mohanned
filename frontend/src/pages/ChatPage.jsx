import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import ChatPanel from '../components/ChatPanel';
import ContextPanel from '../components/ContextPanel';
import { MessageSquare, FolderOpen } from 'lucide-react';

export default function ChatPage() {
  const { activeDataset } = useData();
  const navigate = useNavigate();
  const chatPanelRef = useRef();

  if (!activeDataset) {
    return (
      <div className="empty-state fade-in">
        <MessageSquare size={64} color="rgba(255,255,255,0.1)" style={{ marginBottom: '24px' }} />
        <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>No dataset loaded</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto 32px', lineHeight: '1.6' }}>
          Load a dataset first to start chatting about your data.
        </p>
        <button className="btn-primary" onClick={() => navigate('/datasets')}>
           <FolderOpen size={16} /> Go to My Datasets
        </button>
      </div>
    );
  }

  const handleSuggestionClick = (msg) => {
    if (chatPanelRef.current) {
        chatPanelRef.current.sendMessage(msg);
    }
  };

  const { fileName, analysisResult } = activeDataset;

  return (
    <div className="fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* HEADER */}
      <header style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare color="#7C3AED" /> AI Assistant
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', padding: '2px 8px', backgroundColor: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)', borderRadius: '12px', color: '#d8b4fe' }}>
              {analysisResult.modelUsed || 'gpt-4o'}
            </span>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Analyzing: <span style={{ color: '#fff' }}>{fileName}</span>
            </span>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT SPLIT */}
      <div style={{ flexGrow: 1, display: 'flex', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}>
        {/* LEFT - CHAT */}
        <div style={{ width: '65%', borderRight: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', backgroundColor: '#12122a' }}>
           <ChatPanel 
             ref={chatPanelRef}
             conversationId={analysisResult.conversationId} 
             initialSummary={analysisResult.insights}
             modelUsed={analysisResult.modelUsed}
           />
        </div>
        
        {/* RIGHT - CONTEXT */}
        <div style={{ width: '35%', backgroundColor: 'rgba(0,0,0,0.2)' }}>
           <ContextPanel onSuggestionClick={handleSuggestionClick} />
        </div>
      </div>
    </div>
  );
}
