import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sessionManager } from '../services/session';

export default function SplashPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      const token = sessionManager.getToken();
      if (token) {
        navigate(sessionManager.getRole() === 'admin' ? '/admin' : '/home', {
          replace: true,
        });
      } else {
        navigate('/login', { replace: true });
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div
      className="app-page white-bg"
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
      }}
      onClick={() => {
        const token = sessionManager.getToken();
        if (token) {
          navigate(sessionManager.getRole() === 'admin' ? '/admin' : '/home', {
            replace: true,
          });
        } else {
          navigate('/login', { replace: true });
        }
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0, color: '#111827' }}>
          Local Spike
        </h1>
      </div>
    </div>
  );
}
