import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import axios from 'axios';
import { useData } from '../context/DataContext';
import ReactMarkdown from 'react-markdown';
import API_BASE from '../config';
import { Send } from 'lucide-react';

const ChatPanel = forwardRef(({ conversationId, modelUsed, initialSummary }, ref) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useImperativeHandle(ref, () => ({
    sendMessage(text) {
      if (!loading) {
        setInput(text);
        handleSendReq(text);
      }
    }
  }));

  useEffect(() => {
    if (conversationId) {
      fetchHistory();
    }
  }, [conversationId]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/history/${conversationId}`);
      const visibleMsg = res.data.history.filter(m => m.role !== 'system');
      
      if (visibleMsg.length === 0 && initialSummary) {
        setMessages([{ role: 'assistant', content: initialSummary }]);
      } else {
        setMessages(visibleMsg);
      }
    } catch(err) {
      console.error(err);
      if (initialSummary) {
        setMessages([{ role: 'assistant', content: initialSummary }]);
      }
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendReq = async (textToSubmit) => {
    if (!textToSubmit.trim() || !conversationId) return;
    
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: textToSubmit.trim() }]);
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE}/api/followup`, {
        conversation_id: conversationId,
        question: textToSubmit.trim()
      });

      setMessages(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: res.data.answer,
          chart: res.data.chart 
        }
      ]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Error: Could not reach backend." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => {
    handleSendReq(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      
      {/* MESSAGES AREA */}
      <div style={{ flexGrow: 1, padding: '24px', overflowY: 'auto' }} className="custom-scrollbar">
        {messages.map((msg, idx) => {
          let displayContent = msg.content;
          if (msg.chart) {
            displayContent = displayContent.replace(/```python[\s\S]*?```/g, "").trim();
            displayContent = displayContent.replace(/.*(?:Visualization of|Here is the Python code|Below is the Python code).*?\n/gmi, "").trim();
          }
            
          const isUser = msg.role === 'user';
          
          return (
            <div key={idx} style={{ 
              display: 'flex', 
              justifyContent: isUser ? 'flex-end' : 'flex-start',
              marginBottom: '24px'
            }}>
              <div style={{ 
                maxWidth: '80%', 
                backgroundColor: isUser ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.02)',
                border: isUser ? '1px solid rgba(124,58,237,0.4)' : '1px solid rgba(255,255,255,0.05)',
                borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                padding: '16px',
                position: 'relative'
              }}>
                <div className={isUser ? "" : "markdown-content"} style={{ wordBreak: 'break-word', outline: 'none', color: '#eee', fontSize: '14px', lineHeight: '1.6' }}>
                  {isUser ? displayContent : <ReactMarkdown>{displayContent}</ReactMarkdown>}
                </div>
                
                {msg.chart && (
                  <div style={{ marginTop: "16px", borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <img
                      src={`data:image/png;base64,${msg.chart}`}
                      alt="Generated chart"
                      style={{ width: "100%", display: 'block' }}
                    />
                  </div>
                )}
                
                {!isUser && modelUsed && (
                   <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '8px', textAlign: 'left' }}>
                     model: {modelUsed}
                   </div>
                )}
              </div>
            </div>
          );
        })}
        
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '24px' }}>
             <div style={{ 
                backgroundColor: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '16px 16px 16px 4px',
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
               <div className="typing-dot"></div>
               <div className="typing-dot" style={{ animationDelay: '0.2s' }}></div>
               <div className="typing-dot" style={{ animationDelay: '0.4s' }}></div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT AREA */}
      <div style={{ padding: '24px', backgroundColor: '#12122a', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ 
          position: 'relative', 
          backgroundColor: 'rgba(255,255,255,0.02)', 
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '12px',
          padding: '12px 56px 12px 16px'
        }}>
          <textarea 
            autoFocus
            value={input} 
            onChange={e => setInput(e.target.value)} 
            onKeyDown={handleKeyDown}
            placeholder="Posez une question sur les données... (Maj+Entrée pour saut de ligne)" 
            disabled={loading}
            style={{
              width: '100%',
              minHeight: '48px',
              maxHeight: '120px',
              background: 'transparent',
              border: 'none',
              color: '#fff',
              fontSize: '14px',
              resize: 'none',
              outline: 'none',
              fontFamily: 'inherit'
            }}
            className="custom-scrollbar"
          />
          <button 
            onClick={handleSend} 
            disabled={loading || !input.trim()}
            style={{
              position: 'absolute',
              right: '12px',
              bottom: '16px',
              backgroundColor: input.trim() && !loading ? '#7C3AED' : 'rgba(255,255,255,0.1)',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s'
            }}
          >
            <Send size={16} />
          </button>
          
          <div style={{ position: 'absolute', right: '12px', top: '-24px', fontSize: '11px', color: 'var(--text-secondary)' }}>
            {input.length} character{input.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>
      
    </div>
  );
});

ChatPanel.displayName = 'ChatPanel';

export default ChatPanel;
