import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../../components/Toolbar';
import { useToast } from '../../components/ToastContext';
import { api } from '../../services/api';

export default function RegisteredTeamsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [teams, setTeams] = useState([]);
  const [userMap, setUserMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getRegisteredTeams(),
      api.getUsers().catch(() => ({ userData: [] })),
    ])
      .then(([regRes, userRes]) => {
        setTeams(regRes?.registerData || []);
        const map = {};
        (userRes?.userData || []).forEach((u) => {
          if (u._id) map[u._id] = u.name || u.email;
        });
        setUserMap(map);
      })
      .catch((err) => showToast(err.message || 'Failed to load registered teams', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <div className="app-page">
      <Toolbar title={`Registered Teams (${teams.length})`} variant="purple" showBack />

      <main className="page-container">
        {loading ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            Loading registered teams...
          </div>
        ) : teams.length === 0 ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            No teams registered yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {teams.map((reg, idx) => (
              <div key={reg._id || idx} className="m3-card m3-card-pad">
                <div style={{ fontSize: 18, fontWeight: 700, color: '#000000' }}>
                  {reg.tournamentName}
                </div>
                <div style={{ marginTop: 4, fontSize: 15, fontWeight: 600, color: '#374151' }}>
                  {reg.teamName}
                </div>
                <div style={{ marginTop: 4, fontSize: 13, color: '#6b7280' }}>
                  Registered by: {userMap[reg.user] || reg.user}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          className="btn btn-outlined btn-full"
          style={{ marginTop: 16 }}
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </main>
    </div>
  );
}
