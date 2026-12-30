const KEYS = {
  TOKEN: 'storingToken',
  ROLE: 'userRole',
  VOTED: 'hasVoted',
};

export const sessionManager = {
  saveToken(token) {
    localStorage.setItem(KEYS.TOKEN, token);
  },
  getToken() {
    return localStorage.getItem(KEYS.TOKEN);
  },
  saveRole(role) {
    localStorage.setItem(KEYS.ROLE, role);
  },
  getRole() {
    return localStorage.getItem(KEYS.ROLE) || 'user';
  },
  setHasVoted(voted) {
    localStorage.setItem(KEYS.VOTED, voted ? 'true' : 'false');
  },
  hasVoted() {
    return localStorage.getItem(KEYS.VOTED) === 'true';
  },
  clear() {
    localStorage.removeItem(KEYS.TOKEN);
    localStorage.removeItem(KEYS.ROLE);
    localStorage.removeItem(KEYS.VOTED);
  },
};
