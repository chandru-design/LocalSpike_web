import React, { useEffect, useState } from 'react';
import {
  Bell,
  Calendar,
  Image as ImageIcon,
  LogOut,
  Star,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api } from '../services/api';
import { sessionManager } from '../services/session';

export default function HomePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [user, setUser] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function loadDashboard() {
      try {
        const res = await api.getUserDashboard();
        if (mounted && res?.userData?.user) {
          setUser(res.userData.user);
        }
      } catch {
        if (mounted) showToast('Error loading dashboard', 'error');
      }
    }
    loadDashboard();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  const handleLogout = () => {
    sessionManager.clear();
    navigate('/login', { replace: true });
  };

  const modules = [
    { label: 'Tournaments', path: '/tournaments', grad: 'grad-1', icon: Trophy },
    { label: 'Matches', path: '/matches', grad: 'grad-2', icon: Calendar },
    { label: 'My Team', path: '/my-team', grad: 'grad-6', icon: Users },
    { label: 'Fan Voting', path: '/fan-vote', grad: 'grad-4', icon: Star },
    { label: 'Gallery', path: '/gallery', grad: 'grad-5', icon: ImageIcon },
    { label: 'Subscribe', path: '/subscription', grad: 'grad-3', icon: Bell },
  ];

  return (
    <div className="app-page">
      <Toolbar
        title=""
        variant="purple"
        rightSlot={
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => navigate('/profile')}
              title="Profile"
              aria-label="Profile"
            >
              <User size={22} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={22} />
            </button>
          </div>
        }
      />

      <main className="page-container">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 20,
            marginTop: 4,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 21, fontWeight: 700, color: '#000000' }}>
            Welcome, {user?.name || 'User'}
          </h2>

          <button
            type="button"
            onClick={() => navigate('/profile')}
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              border: '2px solid var(--m3-primary)',
              padding: 2,
              background: '#ffffff',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Open Profile"
          >
            {user?.photo ? (
              <img
                src={user.photo}
                alt={user.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
              />
            ) : (
              <User size={28} color="#6750a4" />
            )}
          </button>
        </div>

        <div className="home-grid">
          {modules.map(({ label, path, grad, icon: Icon }) => (
            <button
              key={path}
              type="button"
              className={`home-gradient-card ${grad}`}
              onClick={() => navigate(path)}
            >
              <Icon size={50} strokeWidth={2} color="#ffffff" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
