import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Edit, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api } from '../services/api';
import { sessionManager } from '../services/session';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const fileRef = useRef(null);

  const [user, setUser] = useState(null);
  const [team, setTeam] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.getUserDashboard();
      setUser(res?.userData?.user || null);
      setTeam(res?.userData?.teamInformation || null);
    } catch {
      showToast('Failed to load profile', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await api.uploadProfileImage(file);
      showToast('Profile image updated', 'success');
      fetchProfile();
    } catch {
      showToast('Error uploading image', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleLogout = () => {
    sessionManager.clear();
    navigate('/login', { replace: true });
  };

  const teamName = team?.teamName || 'No Team';
  const memberCount = team?.members?.length ?? 0;

  return (
    <div className="app-page">
      <Toolbar
        title={`Welcome, ${user?.name || 'User'}`}
        variant="white"
        showBack
        rightSlot={
          <button type="button" className="btn btn-text" onClick={handleLogout}>
            <LogOut size={16} />
            Logout
          </button>
        }
      />

      <main className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="m3-card m3-card-pad">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>My Profile</h2>
            <button
              type="button"
              className="btn btn-text"
              onClick={() =>
                navigate('/profile/edit', {
                  state: { name: user?.name || '', age: String(user?.age || '') },
                })
              }
            >
              <Edit size={16} />
              Edit
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
            <div style={{ position: 'relative', width: 120, height: 120 }}>
              <div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  background: '#ede9fe',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid var(--m3-primary)',
                }}
              >
                {user?.photo ? (
                  <img
                    src={user.photo}
                    alt={user.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <User size={56} color="#6750a4" />
                )}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handlePhotoUpload}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label="Upload profile photo"
                style={{
                  position: 'absolute',
                  right: 0,
                  bottom: 0,
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: 'var(--m3-tonal-bg)',
                  color: 'var(--m3-tonal-text)',
                  border: '2px solid #ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <Camera size={18} />
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 22 }}>
            {[
              ['Name', user?.name || '-'],
              ['Email', user?.email || '-'],
              ['Age', user?.age ?? '-'],
              ['Role', user?.role || '-'],
              ['Team', teamName],
            ].map(([label, val]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span style={{ color: '#4b5563' }}>{label}</span>
                <span style={{ fontWeight: 600 }}>{val}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="m3-card m3-card-pad">
          <h2 style={{ margin: '0 0 14px', fontSize: 20, fontWeight: 700 }}>Team Information</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
              <span style={{ color: '#4b5563' }}>Team Name</span>
              <span style={{ fontWeight: 600 }}>{teamName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
              <span style={{ color: '#4b5563' }}>Total Members</span>
              <span style={{ fontWeight: 600 }}>{memberCount}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
