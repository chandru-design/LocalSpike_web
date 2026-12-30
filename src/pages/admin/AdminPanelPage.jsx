import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  ClipboardList,
  LogOut,
  MapPin,
  Plus,
  Shield,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../../components/Toolbar';
import { useToast } from '../../components/ToastContext';
import { api, formatTournamentDate } from '../../services/api';
import { sessionManager } from '../../services/session';

const VELLORE_LOCATIONS = [
  'VIT Stadium, Vellore',
  'CMC Grounds, Vellore',
  'Gandhi Stadium, Vellore',
  'Nehru Stadium, Vellore',
  'Officer Line Ground, Vellore',
  'Sathuvachari Ground, Vellore',
  'Kosapet Ground, Vellore',
  'Bagayam Ground, Vellore',
];

function formatTime12h(time24) {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr, 10);
  const amPm = h < 12 ? 'AM' : 'PM';
  const h12 = h === 0 || h === 12 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${amPm}`;
}

export default function AdminPanelPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [counts, setCounts] = useState({
    userResult: 0,
    totalTeam: 0,
    tournamentResult: 0,
    registerResult: 0,
  });
  const [tournaments, setTournaments] = useState([]);

  // Create Tournament modal
  const [modalOpen, setModalOpen] = useState(false);
  const [tName, setTName] = useState('');
  const [tDate, setTDate] = useState('');
  const [tTime, setTTime] = useState('');
  const [tLocation, setTLocation] = useState('');
  const [tType, setTType] = useState('');
  const [tFee, setTFee] = useState('');
  const [tPrize, setTPrize] = useState('');
  const [qrFile, setQrFile] = useState(null);
  const [qrPreview, setQrPreview] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [cRes, tRes] = await Promise.all([
        api.getAdminCounts().catch(() => null),
        api.getTournaments().catch(() => null),
      ]);
      if (cRes?.result) {
        setCounts(cRes.result);
      }
      if (tRes?.tournamentData) {
        setTournaments(
          tRes.tournamentData.map((t) => ({
            ...t,
            formattedDate: formatTournamentDate(t.date),
          }))
        );
      }
    } catch {
      showToast('Error fetching admin data', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleLogout = () => {
    sessionManager.clear();
    navigate('/login', { replace: true });
  };

  const handleDeleteTournament = async (name) => {
    try {
      await api.deleteTournament(name);
      showToast('Tournament deleted', 'success');
      fetchData();
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  const handleQrSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQrFile(file);
    setQrPreview(URL.createObjectURL(file));
    showToast('Image selected');
  };

  const handleCreateTournament = async (e) => {
    e.preventDefault();
    if (!tName.trim() || !tDate || !tTime || !tLocation || !tType) {
      showToast('Please fill all required fields', 'error');
      return;
    }

    let finalFee = '0';
    if (tType === 'Paid') {
      if (!tFee.trim()) {
        showToast('Please enter entry fee', 'error');
        return;
      }
      if (!qrFile) {
        showToast('Please select a QR code image for Paid tournaments', 'error');
        return;
      }
      finalFee = tFee.trim();
    }

    setCreating(true);
    try {
      const formData = new FormData();
      formData.append('name', tName.trim());
      formData.append('date', tDate);
      formData.append('time', formatTime12h(tTime));
      formData.append('location', tLocation);
      formData.append('type', tType);
      formData.append('prize', tPrize.trim());
      formData.append('fee', finalFee);
      if (qrFile) {
        formData.append('rq', qrFile);
      }

      await api.createTournament(formData);
      showToast('Tournament created successfully', 'success');
      setModalOpen(false);
      setTName('');
      setTDate('');
      setTTime('');
      setTLocation('');
      setTType('');
      setTFee('');
      setTPrize('');
      setQrFile(null);
      setQrPreview('');
      fetchData();
    } catch (err) {
      showToast(err.message || 'Failed to create tournament', 'error');
    } finally {
      setCreating(false);
    }
  };

  const statCards = [
    {
      label: 'Total Users',
      value: counts.userResult ?? 0,
      color: '#2196F3',
      icon: Users,
      path: '/admin/users',
    },
    {
      label: 'Total Teams',
      value: counts.totalTeam ?? 0,
      color: '#4CAF50',
      icon: Users,
      path: '/admin/teams',
    },
    {
      label: 'Tournaments',
      value: counts.tournamentResult ?? 0,
      color: '#9C27B0',
      icon: Trophy,
      path: '/admin/tournaments',
    },
    {
      label: 'Registered Teams',
      value: counts.registerResult ?? 0,
      color: '#009688',
      icon: ClipboardList,
      path: '/admin/registered-teams',
    },
  ];

  return (
    <div className="app-page">
      <Toolbar
        title=""
        variant="purple"
        leftSlot={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
            <Shield size={24} color="#ffffff" />
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#ffffff', lineHeight: 1.2 }}>
                Admin Panel
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)' }}>
                Welcome, Admin
              </div>
            </div>
          </div>
        }
        rightSlot={
          <button
            type="button"
            className="btn"
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.75)',
              color: '#ffffff',
              padding: '7px 14px',
            }}
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Logout
          </button>
        }
      />

      <main className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 14,
          }}
        >
          {statCards.map(({ label, value, color, icon: Icon, path }) => (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              style={{
                backgroundColor: color,
                color: '#ffffff',
                borderRadius: 12,
                border: 'none',
                padding: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                textAlign: 'left',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div>
                <div style={{ fontSize: 14, opacity: 0.92 }}>{label}</div>
                <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{value}</div>
              </div>
              <Icon size={32} color="#ffffff" />
            </button>
          ))}
        </div>

        <div className="m3-card m3-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            type="button"
            className="btn btn-primary btn-full"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={18} />
            Create Tournament
          </button>
          <button
            type="button"
            className="btn btn-tonal btn-full"
            onClick={() => navigate('/admin/matches')}
          >
            <Calendar size={18} />
            Match Management
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {tournaments.map((t) => (
            <div key={t._id || t.name} className="m3-card m3-card-pad">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1, fontSize: 18, fontWeight: 700 }}>{t.name}</div>
                <span className="type-badge" style={{ textTransform: 'uppercase' }}>
                  {t.type || 'Free'}
                </span>
                <button
                  type="button"
                  className="btn btn-text-danger"
                  onClick={() => handleDeleteTournament(t.name)}
                >
                  Delete
                </button>
              </div>
              <div style={{ fontSize: 14, color: '#4b5563', marginTop: 6 }}>{t.formattedDate}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, color: '#374151', fontSize: 14 }}>
                <MapPin size={16} color="#6750a4" />
                <span>{t.location}</span>
              </div>
            </div>
          ))}
        </div>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Create New Tournament</h2>
              <button type="button" className="icon-btn" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: '#6b7280' }}>
              Fill in the tournament details
            </p>

            <form onSubmit={handleCreateTournament}>
              <div className="m3-field">
                <label className="m3-field-label">Tournament Name *</label>
                <input
                  type="text"
                  className="m3-input"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                />
              </div>

              <div className="m3-field">
                <label className="m3-field-label">Date *</label>
                <input
                  type="date"
                  className="m3-input"
                  value={tDate}
                  onChange={(e) => setTDate(e.target.value)}
                />
              </div>

              <div className="m3-field">
                <label className="m3-field-label">Time *</label>
                <input
                  type="time"
                  className="m3-input"
                  value={tTime}
                  onChange={(e) => setTTime(e.target.value)}
                />
              </div>

              <div className="m3-field">
                <label className="m3-field-label">Location (Vellore) *</label>
                <select
                  className="m3-select"
                  value={tLocation}
                  onChange={(e) => setTLocation(e.target.value)}
                >
                  <option value="">Select Location</option>
                  {VELLORE_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="m3-field">
                <label className="m3-field-label">Tournament Type *</label>
                <select
                  className="m3-select"
                  value={tType}
                  onChange={(e) => setTType(e.target.value)}
                >
                  <option value="">Select Type</option>
                  <option value="Free">Free</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>

              {tType === 'Paid' && (
                <div>
                  <div className="m3-field">
                    <label className="m3-field-label">Entry Fee (₹) *</label>
                    <input
                      type="number"
                      className="m3-input"
                      value={tFee}
                      onChange={(e) => setTFee(e.target.value)}
                    />
                  </div>
                  <div className="m3-field">
                    <label className="m3-field-label">Prize Details</label>
                    <input
                      type="text"
                      className="m3-input"
                      value={tPrize}
                      onChange={(e) => setTPrize(e.target.value)}
                    />
                  </div>
                  <div style={{ marginTop: 16 }}>
                    <label className="btn btn-outlined" style={{ cursor: 'pointer' }}>
                      <Upload size={16} />
                      Upload QR Code
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleQrSelect}
                      />
                    </label>
                    {qrFile && (
                      <div style={{ marginTop: 8, fontSize: 13, color: '#374151' }}>
                        {qrFile.name}
                      </div>
                    )}
                    {qrPreview && (
                      <img
                        src={qrPreview}
                        alt="QR Preview"
                        style={{
                          width: 100,
                          height: 100,
                          objectFit: 'cover',
                          borderRadius: 8,
                          marginTop: 8,
                        }}
                      />
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-full"
                style={{ marginTop: 22 }}
                disabled={creating}
              >
                {creating ? 'Creating...' : 'Create Tournament'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
