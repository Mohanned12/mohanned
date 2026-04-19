import React, { useState } from 'react';
import axios from 'axios';
import API_BASE from '../config';
import { useData } from '../context/DataContext';
import { Hexagon, Lock, User, ArrowRight } from 'lucide-react';

export default function AuthPage() {
  const { login } = useData();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password) {
      setError('Please fill in both fields');
      return;
    }
    
    setLoading(true);
    
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
      const res = await axios.post(`${API_BASE}${endpoint}`, { username, password });
      
      const { access_token, username: returnedUser } = res.data;
      
      // Call DataContext login binding
      login(returnedUser, access_token);
      
    } catch (err) {
      if (err.response && err.response.data && err.response.data.detail) {
        setError(err.response.data.detail);
      } else {
        setError("An unexpected error occurred. Is the backend running?");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '100vh', 
      width: '100%',
      backgroundColor: 'var(--bg-main)',
      position: 'absolute',
      top: 0,
      left: 0,
      zIndex: 9999
    }}>
      <div className="modal-card fade-in" style={{ width: '400px', padding: '40px' }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
          <Hexagon fill="#7C3AED" color="#7C3AED" size={48} style={{ marginBottom: '16px' }} />
          <h1 style={{ fontSize: '24px', margin: '0 0 8px 0', textTransform: 'capitalize' }}>mohanned</h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '14px' }}>
            {isLogin ? 'Connectez-vous à votre compte' : 'Créer un nouveau compte'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {error && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '12px', borderRadius: '8px', fontSize: '13px', textAlign: 'center' }}>
              {error}
            </div>
          )}
        
          <div style={{ position: 'relative' }}>
            <User size={18} color="var(--text-secondary)" style={{ position: 'absolute', left: '16px', top: '12px' }} />
            <input 
               type="text" 
               placeholder="Nom d'utilisateur" 
               value={username} onChange={e => setUsername(e.target.value)} 
               className="modal-input" 
               style={{ paddingLeft: '48px' }}
            />
          </div>
          
          <div style={{ position: 'relative' }}>
            <Lock size={18} color="var(--text-secondary)" style={{ position: 'absolute', left: '16px', top: '12px' }} />
            <input 
               type="password" 
               placeholder="Mot de passe" 
               value={password} onChange={e => setPassword(e.target.value)} 
               className="modal-input" 
               style={{ paddingLeft: '48px' }}
            />
          </div>

          <button className="btn-primary" type="submit" disabled={loading} style={{ justifyContent: 'center', padding: '12px', marginTop: '8px' }}>
            {loading ? <div className="spinner" style={{ width: '20px', height: '20px', margin: 0, borderWidth: '2px' }}/> : (
              <>
                 {isLogin ? 'Se connecter' : "S'inscrire"} <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'var(--text-secondary)' }}>
          {isLogin ? "Vous n'avez pas de compte ? " : "Vous avez déjà un compte ? "}
          <span 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            style={{ color: 'var(--primary-purple)', cursor: 'pointer', fontWeight: '500' }}
          >
            {isLogin ? "S'inscrire" : 'Se connecter'}
          </span>
        </div>

      </div>
    </div>
  );
}
