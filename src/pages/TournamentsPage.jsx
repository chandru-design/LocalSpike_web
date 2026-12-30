import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Download, MapPin, Trophy, Upload, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api, formatTournamentDate } from '../services/api';

export default function TournamentsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [tournaments, setTournaments] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Payment modal state
  const [selectedTournament, setSelectedTournament] = useState(null);
  const [teamName, setTeamName] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let currentUserId = null;
      try {
        const dash = await api.getUserDashboard();
        currentUserId = dash?.userData?.user?._id || null;
      } catch {
        // still fetch tournaments if dashboard fails
      }

      const [tourRes, regRes] = await Promise.all([
        api.getTournaments(),
        api.getRegisteredTeams().catch(() => ({ registerData: [] })),
      ]);

      const rawTours = tourRes?.tournamentData || [];
      const regData = regRes?.registerData || [];
      setRegistrations(regData);

      const counts = {};
      const userRegistered = new Set();
      regData.forEach((item) => {
        const tName = item.tournamentName;
        if (tName) {
          counts[tName] = (counts[tName] || 0) + 1;
          if (currentUserId && item.user === currentUserId) {
            userRegistered.add(tName);
          }
        }
      });

      setTournaments(
        rawTours.map((t) => ({
          ...t,
          formattedDate: formatTournamentDate(t.date),
          registeredCount: counts[t.name] || 0,
          isRegistered: userRegistered.has(t.name),
        }))
      );
    } catch {
      showToast('Error fetching tournaments', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCardClick = (t) => {
    if (t.isRegistered) {
      const found = registrations.find((r) => r.tournamentName === t.name);
      if (found?.teamName) {
        showToast(`Your Registered Team: ${found.teamName}`);
      } else {
        showToast('Team details not found');
      }
    }
  };

  const openPaymentModal = (t, e) => {
    e.stopPropagation();
    setSelectedTournament(t);
    setTeamName('');
    setScreenshotFile(null);
  };

  const handleDownloadQr = () => {
    if (!selectedTournament?.qrCode) return;
    const link = document.createElement('a');
    link.href = selectedTournament.qrCode;
    link.target = '_blank';
    link.download = `${selectedTournament.name}-qr.png`;
    link.click();
  };

  const handleConfirmRegistration = async (e) => {
    e.preventDefault();
    const isPaid = (selectedTournament?.type || '').toLowerCase() === 'paid';
    if (!teamName.trim()) {
      showToast('Please enter team name', 'error');
      return;
    }
    if (isPaid && !screenshotFile) {
      showToast('Please upload payment screenshot for Paid tournaments', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('tournamentName', selectedTournament.name);
      formData.append('teamName', teamName.trim());
      if (screenshotFile) {
        formData.append('paymentScreenshot', screenshotFile);
      }
      await api.registerTournament(formData);
      showToast('Registration request sent successfully', 'success');
      setSelectedTournament(null);
      fetchData();
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-page">
      <Toolbar title="Tournaments" variant="purple" showBack />

      <main className="page-container">
        {loading ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            Loading tournaments...
          </div>
        ) : tournaments.length === 0 ? (
          <div className="m3-card m3-card-pad" style={{ textAlign: 'center', color: '#6b7280' }}>
            No tournaments available right now.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {tournaments.map((t) => (
              <div
                key={t._id || t.name}
                className="m3-card m3-card-pad"
                onClick={() => handleCardClick(t)}
                style={{ cursor: t.isRegistered ? 'pointer' : 'default' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, flex: 1 }}>{t.name}</h2>
                  <span className="type-badge">{t.type || 'Free'}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12, color: '#374151', fontSize: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Trophy size={16} color="#ff9800" />
                    <span>Prize: {t.prize || 'N/A'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Calendar size={16} color="#6750a4" />
                    <span>{t.formattedDate}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <MapPin size={16} color="#e91e63" />
                    <span>{t.location}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Users size={16} color="#009688" />
                    <span>{t.registeredCount} teams registered</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 16, alignItems: 'center' }}>
                  {t.isRegistered ? (
                    <div
                      style={{
                        flex: 1,
                        textAlign: 'center',
                        padding: '10px 0',
                        fontWeight: 700,
                        fontSize: 16,
                        color: '#2e7d32',
                        background: '#e8f5e9',
                        borderRadius: 999,
                      }}
                    >
                      Registered
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                      onClick={(e) => openPaymentModal(t, e)}
                    >
                      Register Team
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-outlined"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('/tournaments/details', { state: { tournament: t } });
                    }}
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {selectedTournament && (
        <div className="modal-backdrop" onClick={() => setSelectedTournament(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Complete Payment</h2>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: '#4b5563' }}>
              Scan or download the QR code to complete payment for the tournament.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 16 }}>
              {selectedTournament.qrCode ? (
                <img
                  src={selectedTournament.qrCode}
                  alt="Tournament Payment QR"
                  style={{ width: 190, height: 190, objectFit: 'contain', borderRadius: 12, border: '1px solid #e5e7eb' }}
                />
              ) : (
                <div
                  style={{
                    width: 180,
                    height: 180,
                    borderRadius: 12,
                    background: '#f3f4f6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#6b7280',
                    fontSize: 13,
                    textAlign: 'center',
                    padding: 12,
                  }}
                >
                  Free Tournament (Upload confirmation screenshot)
                </div>
              )}

              {selectedTournament.qrCode && (
                <button
                  type="button"
                  className="btn btn-outlined"
                  style={{ marginTop: 10 }}
                  onClick={handleDownloadQr}
                >
                  <Download size={16} />
                  Download QR Code
                </button>
              )}

              <div style={{ marginTop: 10, fontSize: 18, fontWeight: 700 }}>
                Registration Fee: ₹{selectedTournament.fee || 0}
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                Scan with any UPI app to pay
              </div>
            </div>

            <form onSubmit={handleConfirmRegistration}>
              <div className="m3-field">
                <label className="m3-field-label">Enter Team Name</label>
                <input
                  type="text"
                  className="m3-input"
                  placeholder="Enter Team Name"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                />
              </div>

              <div style={{ marginTop: 16 }}>
                <label className="btn btn-outlined btn-full" style={{ cursor: 'pointer' }}>
                  <Upload size={16} />
                  {screenshotFile ? screenshotFile.name : 'Upload Payment Screenshot'}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setScreenshotFile(file);
                        showToast('Screenshot selected');
                      }
                    }}
                  />
                </label>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
                <button
                  type="button"
                  className="btn btn-outlined"
                  style={{ flex: 1 }}
                  onClick={() => setSelectedTournament(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Confirm Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
