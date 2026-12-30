import React, { useEffect, useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import { Toolbar } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api } from '../services/api';

export default function MatchesPage() {
  const { showToast } = useToast();
  const [matches, setMatches] = useState([]);
  const [randomTeam, setRandomTeam] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await api.getAllMatches();
        if (mounted) {
          setMatches(res?.data || []);
          setRandomTeam(res?.randomTeam || '');
        }
      } catch {
        if (mounted) showToast('Failed to load matches', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  const filteredMatches = useMemo(() => {
    if (filter === 'All') return matches;
    return matches.filter(
      (m) => (m.status || '').toLowerCase() === filter.toLowerCase()
    );
  }, [matches, filter]);

  return (
    <div className="app-page">
      <Toolbar title="Matches" variant="purple" showBack />

      <main className="page-container">
        <div className="toggle-group" style={{ background: '#ffffff', marginBottom: 16 }}>
          {['All', 'Upcoming', 'Completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`toggle-group-btn ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            Loading matches...
          </div>
        ) : filteredMatches.length === 0 ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            No {filter === 'All' ? '' : filter.toLowerCase() + ' '}matches found.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredMatches.map((match) => {
              const isCompleted = (match.status || '').toLowerCase() === 'completed';
              const isUpcoming = (match.status || '').toLowerCase() === 'upcoming';

              let winPredictionText = '';
              if (match.predict && isUpcoming) {
                winPredictionText = `Winning Possibility: ${match.predict}`;
              } else if (
                randomTeam &&
                isUpcoming &&
                (randomTeam.trim().toLowerCase() === (match.teamA || '').toLowerCase() ||
                  randomTeam.trim().toLowerCase() === (match.teamB || '').toLowerCase())
              ) {
                winPredictionText = `Winning Possibility: ${randomTeam}`;
              }

              let winner = 'Draw';
              if ((match.teamAScore || 0) > (match.teamBScore || 0)) {
                winner = match.teamA;
              } else if ((match.teamBScore || 0) > (match.teamAScore || 0)) {
                winner = match.teamB;
              }

              return (
                <div key={match._id} className="m3-card m3-card-pad">
                  <div
                    style={{
                      textAlign: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#6b7280',
                      marginBottom: 12,
                    }}
                  >
                    {match.tournamentName}
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr auto 1fr',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                      <Users size={42} color="#6750a4" />
                      <span style={{ marginTop: 6, fontWeight: 700, fontSize: 15 }}>
                        {match.teamA}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span style={{ fontSize: 18, fontWeight: 800, fontStyle: 'italic' }}>VS</span>
                      {isCompleted && (
                        <div style={{ marginTop: 4, fontSize: 20, fontWeight: 800 }}>
                          {match.teamAScore ?? 0} - {match.teamBScore ?? 0}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                      <Users size={42} color="#6750a4" />
                      <span style={{ marginTop: 6, fontWeight: 700, fontSize: 15 }}>
                        {match.teamB}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 12, gap: 6 }}>
                    {isCompleted && (
                      <div style={{ color: '#4CAF50', fontWeight: 700, fontSize: 14 }}>
                        Winner: {winner}
                      </div>
                    )}

                    {winPredictionText && (
                      <div style={{ color: '#FF9800', fontWeight: 700, fontStyle: 'italic', fontSize: 14 }}>
                        {winPredictionText}
                      </div>
                    )}

                    <span
                      className={`status-pill ${isCompleted ? 'status-completed' : 'status-upcoming'}`}
                      style={{ marginTop: 4 }}
                    >
                      {match.status || 'Upcoming'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
