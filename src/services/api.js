import { sessionManager } from './session';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000')
  .trim()
  .replace(/\/+$/, '');

function authHeaders(extra = {}) {
  const token = sessionManager.getToken();
  return token ? { Authorization: `Bearer ${token}`, ...extra } : { ...extra };
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }
  if (!res.ok) {
    const errMsg = data?.message || `Request failed (${res.status})`;
    const err = new Error(errMsg);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  register(payload) {
    return request('/api/user/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  login(payload) {
    return request('/api/user/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  adminLogin(payload) {
    return request('/api/owner/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  resetPassword(payload) {
    return request('/api/password/rest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  getUserDashboard() {
    return request('/api/user/userdashboard', {
      headers: authHeaders(),
    });
  },

  editProfile(payload) {
    return request('/api/user/edit', {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
  },

  uploadProfileImage(file) {
    const formData = new FormData();
    formData.append('profile', file);
    return request('/api/user/profile', {
      method: 'POST',
      headers: authHeaders(),
      body: formData,
    });
  },

  getAdminCounts() {
    return request('/api/owner/userCount');
  },

  getTournaments() {
    return request('/api/owner/tournamentlist');
  },

  getUsers() {
    return request('/api/owner/userlist');
  },

  getTeams() {
    return request('/api/owner/teamlist');
  },

  getRegisteredTeams() {
    return request('/api/owner/registerdteam');
  },

  createTournament(formData) {
    return request('/api/tournament/create', {
      method: 'POST',
      body: formData,
    });
  },

  deleteTournament(name) {
    return request('/api/tournament/delete', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
  },

  registerTournament(formData) {
    return request('/api/reg/tournament/register', {
      method: 'POST',
      headers: authHeaders(),
      body: formData,
    });
  },

  createTeam(teamName) {
    return request('/api/team/create', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ Teamname: teamName }),
    });
  },

  joinTeam(teamId) {
    return request(`/api/team/join/${teamId}`, {
      method: 'POST',
      headers: authHeaders(),
    });
  },

  leaveTeam(teamId) {
    return request(`/api/team/leave/${teamId}`, {
      method: 'POST',
      headers: authHeaders(),
    });
  },

  voteForTeam(teamName) {
    return request('/api/voted/vote', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ teamName }),
    });
  },

  getGalleryImages() {
    return request('/api/gallery/images');
  },

  uploadGalleryImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    return request('/api/gallery/upload', {
      method: 'POST',
      headers: authHeaders(),
      body: formData,
    });
  },

  getAllMatches() {
    return request('/api/owner/matches');
  },

  createMatch(payload) {
    return request('/api/owner/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  updateMatch(id, payload) {
    return request(`/api/owner/match/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
};

export function formatTournamentDate(dateStr) {
  if (!dateStr || !dateStr.includes('T')) return dateStr || '';
  try {
    const dateOnly = dateStr.split('T')[0];
    const parts = dateOnly.split('-');
    if (parts.length === 3) {
      return `${parts[1]}/${parts[2]}/${parts[0]}`;
    }
  } catch {
    return dateStr;
  }
  return dateStr;
}
