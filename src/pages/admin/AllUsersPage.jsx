import React, { useEffect, useState } from 'react';
import { Mail, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Toolbar } from '../../components/Toolbar';
import { useToast } from '../../components/ToastContext';
import { api } from '../../services/api';

export default function AllUsersPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getUsers()
      .then((res) => setUsers(res?.userData || []))
      .catch(() => showToast('Failed to load users', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <div className="app-page">
      <Toolbar title="All Users" variant="purple" showBack />

      <main className="page-container">
        <div className="m3-card m3-card-pad">
          {loading ? (
            <div style={{ textAlign: 'center', color: '#6b7280' }}>Loading users...</div>
          ) : users.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#6b7280' }}>No users found.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', divideY: '1px solid #eee' }}>
              {users.map((u, idx) => (
                <div
                  key={u._id || u.email || idx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1.6fr auto',
                    alignItems: 'center',
                    gap: 10,
                    padding: '12px 0',
                    borderBottom: idx < users.length - 1 ? '1px solid #f3f4f6' : 'none',
                    fontSize: 14,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                    <User size={16} color="#6750a4" />
                    <span>{u.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#4b5563', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <Mail size={15} color="#6b7280" />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</span>
                  </div>
                  <div style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{u.age} years</div>
                </div>
              ))}
            </div>
          )}
        </div>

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
