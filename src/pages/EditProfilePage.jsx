import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Toolbar } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api } from '../services/api';

export default function EditProfilePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialName = location.state?.name && location.state.name !== '-' ? location.state.name : '';
  const initialAge = location.state?.age && location.state.age !== '-' ? location.state.age : '';

  const [name, setName] = useState(initialName);
  const [age, setAge] = useState(initialAge);
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || !String(age).trim()) {
      showToast('Fields cannot be empty', 'error');
      return;
    }
    const parsedAge = parseInt(age, 10);
    if (Number.isNaN(parsedAge) || parsedAge <= 0) {
      showToast('Please enter a valid age', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await api.editProfile({ name: name.trim(), age: parsedAge });
      showToast(res?.message || 'Profile updated', 'success');
      navigate('/profile', { replace: true });
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-page">
      <Toolbar title="Edit Profile" variant="white" showBack />

      <main className="page-container">
        <form className="m3-card m3-card-pad" onSubmit={handleSave}>
          <div className="m3-field" style={{ marginTop: 0 }}>
            <label className="m3-field-label">Name</label>
            <input
              type="text"
              className="m3-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="m3-field">
            <label className="m3-field-label">Age</label>
            <input
              type="number"
              className="m3-input"
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            style={{ marginTop: 24 }}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </main>
    </div>
  );
}
