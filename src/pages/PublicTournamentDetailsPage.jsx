import React, { useMemo } from 'react';
import { Calendar, Clock, MapPin, Shield, Users } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Toolbar } from '../components/Toolbar';

const TEAM_NAMES = [
  'Vellore Warriors',
  'Chennai Challengers',
  'Madurai Spikers',
  'Salem Blockers',
  'Erode Attackers',
  'Trichy Titans',
  'Covai Kings',
  'Kanyakumari Killers',
  'Dindigul Dragons',
  'Thanjavur Ninjas',
];

export default function PublicTournamentDetailsPage() {
  const location = useLocation();
  const tournament = location.state?.tournament;

  const winPossibilities = useMemo(() => {
    const pool = [...TEAM_NAMES];
    const items = [];
    for (let i = 0; i < 5; i += 1) {
      const idx = Math.floor(Math.random() * pool.length);
      const name = pool.splice(idx, 1)[0];
      items.push({ teamName: name, winPercentage: Math.floor(Math.random() * 101) });
    }
    return items.sort((a, b) => b.winPercentage - a.winPercentage);
  }, []);

  return (
    <div className="app-page">
      <Toolbar title="Tournament Details" variant="purple" showBack />
      <main className="page-container">
        {!tournament ? (
          <div className="m3-card m3-card-pad">Tournament details unavailable.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="m3-card m3-card-pad">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{tournament.name}</h2>
                <span className="type-badge">{tournament.type || 'Free'}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14, color: '#374151' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calendar size={16} color="#6750a4" />
                  <span>{tournament.formattedDate || tournament.date}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={16} color="#6750a4" />
                  <span>{tournament.time || '10:00 AM'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={16} color="#e91e63" />
                  <span>{tournament.location}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Users size={16} color="#009688" />
                  <span>{tournament.registeredCount ?? 0} teams registered</span>
                </div>
              </div>
            </div>

            <div className="m3-card m3-card-pad">
              <h3 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Shield size={18} color="#6750a4" />
                Win Possibility
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {winPossibilities.map((item) => (
                  <div key={item.teamName}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 4 }}>
                      <span style={{ fontWeight: 600 }}>{item.teamName}</span>
                      <span style={{ fontWeight: 700, color: 'var(--m3-primary)' }}>{item.winPercentage}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${item.winPercentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
