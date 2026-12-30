import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../../components/Toolbar';

export default function RevenuePage() {
  const navigate = useNavigate();

  return (
    <div className="app-page">
      <Toolbar title="Revenue Overview" variant="purple" showBack />
      <main className="page-container">
        <div className="m3-card m3-card-pad">
          <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700 }}>Revenue</h2>
          <p style={{ margin: 0, color: '#4b5563' }}>
            Tournament registration fee summary and revenue overview.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outlined btn-full"
          style={{ marginTop: 16 }}
          onClick={() => navigate('/admin')}
        >
          Back to Dashboard
        </button>
      </main>
    </div>
  );
}
