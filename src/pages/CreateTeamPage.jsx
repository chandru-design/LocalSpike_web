import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api } from '../services/api';

export default function CreateTeamPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [teamName, setTeamName] = useState('');
  const [captainName, setCaptainName] = useState('[Your Name]');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .getUserDashboard()
      .then((res) => {
        const name = res?.userData?.user?.name;
        if (name) setCaptainName(name);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!teamName.trim()) {
      setError('Team name cannot be empty');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.createTeam(teamName.trim());
      showToast(res?.message || 'Team created successfully', 'success');
      navigate('/my-team', { replace: true });
    } catch (err) {
      showToast(err.message || 'Failed to create team', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-page">
      <Toolbar title="Create Team" variant="purple" showBack />

      <main className="page-container">
        <form className="m3-card m3-card-pad" onSubmit={handleSubmit}>
          <div className="m3-field" style={{ marginTop: 0 }}>
            <label className="m3-field-label">Team Name</label>
            <input
              type="text"
              className={`m3-input ${error ? 'has-error' : ''}`}
              placeholder="Enter team name"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
            />
            {error && <span className="m3-error-text">{error}</span>}
          </div>

          <div style={{ marginTop: 16, fontSize: 16, fontWeight: 500 }}>
            Captain: {captainName}
          </div>
          <div style={{ marginTop: 8, fontSize: 14, color: '#4b5563' }}>
            Maximum Players: 6
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            style={{ marginTop: 24 }}
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create'}
          </button>
        </form>
      </main>
    </div>
  );
}
