import React, { useCallback, useEffect, useState } from 'react';
import { LogOut, Plus, User, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api } from '../services/api';

export default function MyTeamPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [teamInfo, setTeamInfo] = useState(null);
  const [availableTeams, setAvailableTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmAction, setConfirmAction] = useState(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const dash = await api.getUserDashboard();
      const info = dash?.userData?.teamInformation || null;
      setTeamInfo(info);

      if (!info) {
        const listRes = await api.getTeams();
        setAvailableTeams(listRes?.teamData || []);
      }
    } catch {
      try {
        const listRes = await api.getTeams();
        setAvailableTeams(listRes?.teamData || []);
      } catch {
        // ignore
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleJoinTeam = async (teamId) => {
    try {
      await api.joinTeam(teamId);
      showToast('Joined successfully', 'success');
      setConfirmAction(null);
      loadStatus();
    } catch (err) {
      showToast(err.message || 'Failed to join team', 'error');
    }
  };

  const handleLeaveTeam = async () => {
    if (!teamInfo?._id) {
      showToast('Team ID not found', 'error');
      return;
    }
    try {
      await api.leaveTeam(teamInfo._id);
      showToast('Left team successfully', 'success');
      setConfirmAction(null);
      loadStatus();
    } catch (err) {
      showToast(err.message || 'Failed to leave team', 'error');
    }
  };

  return (
    <div className="app-page">
      <Toolbar title="Local Spike" variant="purple" showBack />

      <main className="page-container">
        {loading ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            Loading team status...
          </div>
        ) : teamInfo ? (
          <div className="m3-card m3-card-pad">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Users size={24} color="#6750a4" />
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>
                My Team: {teamInfo.teamName}
              </h2>
            </div>

            <div style={{ marginTop: 6, color: '#4b5563', fontSize: 14 }}>
              Team members: {teamInfo.members?.length || 0}/6
            </div>

            <h3 style={{ margin: '18px 0 10px', fontSize: 18, fontWeight: 700 }}>Team Members</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(teamInfo.members || []).map((member, idx) => (
                <div
                  key={member._id || idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    background: '#f3f4f6',
                    borderRadius: 10,
                  }}
                >
                  <User size={18} color="#6750a4" />
                  <span style={{ fontWeight: 600 }}>{member.name || member}</span>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 16,
                padding: 14,
                background: '#FFFF00',
                color: '#111827',
                fontWeight: 600,
                borderRadius: 8,
              }}
            >
              Your team is active!
            </div>

            <button
              type="button"
              className="btn btn-danger btn-full"
              style={{ marginTop: 16 }}
              onClick={() => setConfirmAction({ type: 'leave' })}
            >
              <LogOut size={18} />
              Leave Team
            </button>
          </div>
        ) : (
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700 }}>Available Teams</h2>
            <p style={{ margin: '0 0 16px', color: '#4b5563', fontSize: 14 }}>
              Browse and join teams looking for members
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {availableTeams.length === 0 ? (
                <div className="m3-card m3-card-pad" style={{ color: '#6b7280' }}>
                  No teams created yet. Create the first team!
                </div>
              ) : (
                availableTeams.map((team) => {
                  const memberCount = team.members?.length || 0;
                  const isFull = memberCount >= 6;
                  return (
                    <div
                      key={team._id}
                      className="m3-card m3-card-pad"
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
                    >
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700 }}>{team.teamName}</div>
                        <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                          Members: {memberCount}/6
                        </div>
                      </div>
                      {isFull ? (
                        <span style={{ fontWeight: 700, color: '#6b7280', fontSize: 14 }}>
                          Team Full
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() =>
                            setConfirmAction({
                              type: 'join',
                              teamId: team._id,
                              teamName: team.teamName,
                            })
                          }
                        >
                          Join
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <button
              type="button"
              className="btn btn-primary btn-full"
              style={{ marginTop: 18 }}
              onClick={() => navigate('/my-team/create')}
            >
              <Plus size={18} />
              Create Team
            </button>
          </div>
        )}
      </main>

      {confirmAction && (
        <div className="modal-backdrop" onClick={() => setConfirmAction(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700 }}>
              {confirmAction.type === 'join' ? 'Join Team' : 'Leave Team'}
            </h2>
            <p style={{ margin: '0 0 20px', color: '#4b5563' }}>
              {confirmAction.type === 'join'
                ? `Join ${confirmAction.teamName}?`
                : 'Are you sure you want to leave this team?'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="btn btn-outlined"
                onClick={() => setConfirmAction(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`btn ${confirmAction.type === 'leave' ? 'btn-danger' : 'btn-primary'}`}
                onClick={() =>
                  confirmAction.type === 'join'
                    ? handleJoinTeam(confirmAction.teamId)
                    : handleLeaveTeam()
                }
              >
                {confirmAction.type === 'join' ? 'Join' : 'Leave'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
