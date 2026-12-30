import React from 'react';
import { useLocation } from 'react-router-dom';
import { Toolbar } from '../../components/Toolbar';
import { formatTournamentDate } from '../../services/api';

export default function AdminTournamentDetailsPage() {
  const location = useLocation();
  const tournament = location.state?.tournament;

  return (
    <div className="app-page">
      <Toolbar title="Tournament Details" variant="purple" showBack />
      <main className="page-container">
        {!tournament ? (
          <div className="m3-card m3-card-pad">No tournament selected.</div>
        ) : (
          <div className="m3-card m3-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{tournament.name}</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>Date</span>
              <strong>{formatTournamentDate(tournament.date)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>Time</span>
              <strong>{tournament.time || '10:00 AM'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>Location</span>
              <strong>{tournament.location}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>Type</span>
              <strong>{tournament.type}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>Entry Fee</span>
              <strong>₹{tournament.fee || 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>Prize</span>
              <strong>{tournament.prize || 'N/A'}</strong>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
