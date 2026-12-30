import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../../components/Toolbar';
import { useToast } from '../../components/ToastContext';
import { api } from '../../services/api';

export default function AllTeamsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [teams, setTeams] = useState([]);
  const [userMap, setUserMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getTeams(),
      api.getUsers().catch(() => ({ userData: [] })),
    ])
      .then(([teamRes, userRes]) => {
        setTeams(teamRes?.teamData || []);
        const map = {};
        (userRes?.userData || []).forEach((u) => {
          if (u._id) map[u._id] = u.name || u.email;
        });
        setUserMap(map);
      })
      .catch(() => showToast('Failed to load teams', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <div className="app-page">
      <Toolbar title="All Teams" variant="purple" showBack />

      <main className="page-container">
        {loading ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            Loading teams...
          </div>
        ) : teams.length === 0 ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            No teams found.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {teams.map((team, idx) => (
              <div key={team._id || idx} className="m3-card m3-card-pad">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{team.teamName}</h2>
                  <span className="type-badge">
                    {team.members?.length || 0}/11 members
                  </span>
                </div>
                <div style={{ color: '#4b5563', fontSize: 14, marginTop: 4 }}>Rank #{idx + 1}</div>

                <div style={{ marginTop: 14, fontWeight: 700, fontSize: 14 }}>Team Members:</div>
                <ul style={{ margin: '6px 0 0', paddingLeft: 20, color: '#374151', fontSize: 14 }}>
                  {(team.members || []).map((m, mIdx) => {
                    const label = typeof m === 'string' ? userMap[m] || m : m.name;
                    return <li key={m._id || m || mIdx}>{label}</li>;
                  })}
                </ul>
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
