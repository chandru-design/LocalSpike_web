import React, { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Toolbar } from '../../components/Toolbar';
import { useToast } from '../../components/ToastContext';
import { api } from '../../services/api';

export default function AdminMatchManagementPage() {
  const { showToast } = useToast();

  const [matches, setMatches] = useState([]);
  const [tournamentNames, setTournamentNames] = useState([]);
  const [teamNames, setTeamNames] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fix Match modal
  const [fixOpen, setFixOpen] = useState(false);
  const [fTournament, setFTournament] = useState('');
  const [fTeamA, setFTeamA] = useState('');
  const [fTeamB, setFTeamB] = useState('');
  const [fStatus, setFStatus] = useState('Upcoming');

  // Update Match modal
  const [editMatch, setEditMatch] = useState(null);
  const [uStatus, setUStatus] = useState('Upcoming');
  const [uScoreA, setUScoreA] = useState('0');
  const [uScoreB, setUScoreB] = useState('0');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [mRes, rRes, tRes, teamsRes] = await Promise.all([
        api.getAllMatches().catch(() => ({ data: [] })),
        api.getRegisteredTeams().catch(() => ({ registerData: [] })),
        api.getTournaments().catch(() => ({ tournamentData: [] })),
        api.getTeams().catch(() => ({ teamData: [] })),
      ]);

      setMatches(mRes?.data || []);

      const uniqueTeams = new Set();
      (rRes?.registerData || []).forEach((item) => {
        if (item.teamName) uniqueTeams.add(item.teamName);
      });
      (teamsRes?.teamData || []).forEach((item) => {
        if (item.teamName) uniqueTeams.add(item.teamName);
      });
      setTeamNames(Array.from(uniqueTeams));

      setTournamentNames((tRes?.tournamentData || []).map((t) => t.name).filter(Boolean));
    } catch {
      showToast('Failed to load matches', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleScheduleMatch = async (e) => {
    e.preventDefault();
    if (!fTournament || !fTeamA || !fTeamB || !fStatus) {
      showToast('Please fill all fields', 'error');
      return;
    }
    try {
      await api.createMatch({
        teamA: fTeamA,
        teamB: fTeamB,
        tournamentName: fTournament,
        status: fStatus,
      });
      showToast('Match scheduled', 'success');
      setFixOpen(false);
      setFTournament('');
      setFTeamA('');
      setFTeamB('');
      setFStatus('Upcoming');
      fetchAll();
    } catch {
      showToast('Failed to schedule match', 'error');
    }
  };

  const openUpdateDialog = (match) => {
    setEditMatch(match);
    setUStatus(match.status || 'Upcoming');
    setUScoreA(String(match.teamAScore ?? 0));
    setUScoreB(String(match.teamBScore ?? 0));
  };

  const handleUpdateMatch = async (e) => {
    e.preventDefault();
    const scoreA = parseInt(uScoreA || '0', 10);
    const scoreB = parseInt(uScoreB || '0', 10);
    if (Number.isNaN(scoreA) || Number.isNaN(scoreB)) {
      showToast('Invalid scores', 'error');
      return;
    }
    try {
      await api.updateMatch(editMatch._id, {
        teamAScore: scoreA,
        teamBScore: scoreB,
        status: uStatus,
      });
      showToast('Updated successfully', 'success');
      setEditMatch(null);
      fetchAll();
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  return (
    <div className="app-page">
      <Toolbar title="Match Management" variant="purple" showBack />

      <main className="page-container" style={{ paddingBottom: 88 }}>
        {loading ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            Loading matches...
          </div>
        ) : matches.length === 0 ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            No matches scheduled yet. Tap + to fix a match!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {matches.map((match) => {
              const isCompleted = (match.status || '').toLowerCase() === 'completed';
              let winner = 'Draw';
              if ((match.teamAScore || 0) > (match.teamBScore || 0)) winner = match.teamA;
              else if ((match.teamBScore || 0) > (match.teamAScore || 0)) winner = match.teamB;

              return (
                <div key={match._id} className="m3-card m3-card-pad">
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr auto 1fr',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{match.teamA}</div>
                    <div style={{ fontStyle: 'italic', fontWeight: 700, color: '#6b7280' }}>VS</div>
                    <div style={{ fontWeight: 700, fontSize: 16, textAlign: 'right' }}>
                      {match.teamB}
                    </div>
                  </div>

                  {isCompleted && (
                    <div style={{ textAlign: 'center', marginTop: 10 }}>
                      <div style={{ fontSize: 20, fontWeight: 800 }}>
                        {match.teamAScore ?? 0} - {match.teamBScore ?? 0}
                      </div>
                      <div style={{ color: '#4CAF50', fontWeight: 700, marginTop: 4 }}>
                        Winner: {winner}
                      </div>
                    </div>
                  )}

                  <div style={{ height: 1, background: '#eeeeee', margin: '12px 0' }} />

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: '#6b7280' }}>{match.tournamentName}</span>
                    <span className={`status-pill ${isCompleted ? 'status-completed' : 'status-upcoming'}`}>
                      {(match.status || 'UPCOMING').toUpperCase()}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-tonal btn-full"
                    style={{ marginTop: 12 }}
                    onClick={() => openUpdateDialog(match)}
                  >
                    Update Score / Status
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <button
        type="button"
        className="fab"
        onClick={() => setFixOpen(true)}
        aria-label="Fix New Match"
        title="Fix New Match"
      >
        <Plus size={24} />
      </button>

      {fixOpen && (
        <div className="modal-backdrop" onClick={() => setFixOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: '0 0 12px', fontSize: 20, fontWeight: 700 }}>Fix New Match</h2>
            <form onSubmit={handleScheduleMatch}>
              <div className="m3-field">
                <label className="m3-field-label">Select Tournament</label>
                <select
                  className="m3-select"
                  value={fTournament}
                  onChange={(e) => setFTournament(e.target.value)}
                >
                  <option value="">Choose tournament</option>
                  {tournamentNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="m3-field">
                <label className="m3-field-label">Select Team 1</label>
                <select
                  className="m3-select"
                  value={fTeamA}
                  onChange={(e) => setFTeamA(e.target.value)}
                >
                  <option value="">Choose team 1</option>
                  {teamNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ textAlign: 'center', fontWeight: 700, marginTop: 12 }}>VS</div>

              <div className="m3-field" style={{ marginTop: 8 }}>
                <label className="m3-field-label">Select Team 2</label>
                <select
                  className="m3-select"
                  value={fTeamB}
                  onChange={(e) => setFTeamB(e.target.value)}
                >
                  <option value="">Choose team 2</option>
                  {teamNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="m3-field">
                <label className="m3-field-label">Select Status</label>
                <select
                  className="m3-select"
                  value={fStatus}
                  onChange={(e) => setFStatus(e.target.value)}
                >
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
                <button
                  type="button"
                  className="btn btn-outlined"
                  style={{ flex: 1 }}
                  onClick={() => setFixOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Schedule Match
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editMatch && (
        <div className="modal-backdrop" onClick={() => setEditMatch(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: '0 0 12px', fontSize: 20, fontWeight: 700 }}>
              Update Match Result
            </h2>
            <form onSubmit={handleUpdateMatch}>
              <div className="m3-field">
                <label className="m3-field-label">Match Status</label>
                <select
                  className="m3-select"
                  value={uStatus}
                  onChange={(e) => setUStatus(e.target.value)}
                >
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="m3-field">
                <label className="m3-field-label">{editMatch.teamA} Score</label>
                <input
                  type="number"
                  className="m3-input"
                  value={uScoreA}
                  onChange={(e) => setUScoreA(e.target.value)}
                />
              </div>

              <div className="m3-field">
                <label className="m3-field-label">{editMatch.teamB} Score</label>
                <input
                  type="number"
                  className="m3-input"
                  value={uScoreB}
                  onChange={(e) => setUScoreB(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
                <button
                  type="button"
                  className="btn btn-outlined"
                  style={{ flex: 1 }}
                  onClick={() => setEditMatch(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
