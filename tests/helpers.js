import { expect } from '@playwright/test';

// Valid 1x1 PNG buffer for image upload tests
export const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

export const TEST_IMAGE_FILE = {
  name: 'test-image.png',
  mimeType: 'image/png',
  buffer: TINY_PNG,
};

const TINY_PNG_DATA_URL = `data:image/png;base64,${TINY_PNG.toString('base64')}`;

/**
 * Intercepts /api/** requests using the exact backend route paths and JSON response shapes.
 * Zero demo logic lives in frontend/src; tests exercise real fetch() calls & auth headers.
 */
export async function setupMockBackend(page, { mutate } = {}) {
  const db = {
    currentEmail: 'arjun@localspike.com',
    users: [
      {
        _id: 'u1',
        name: 'Arjun Kumar',
        email: 'arjun@localspike.com',
        password: 'password123',
        age: 22,
        role: 'user',
        photo: null,
        votedTeam: '',
      },
      {
        _id: 'u2',
        name: 'Karthik Raj',
        email: 'karthik@localspike.com',
        password: 'password123',
        age: 24,
        role: 'user',
        photo: null,
        votedTeam: '',
      },
      {
        _id: 'u3',
        name: 'Vikram S',
        email: 'vikram@localspike.com',
        password: 'password123',
        age: 21,
        role: 'user',
        photo: null,
        votedTeam: '',
      },
    ],
    teams: [
      { _id: 't1', teamName: 'Vellore Warriors', captain: 'u2', members: ['u2', 'u3'] },
      { _id: 't2', teamName: 'Chennai Challengers', captain: 'u3', members: ['u3'] },
      { _id: 't3', teamName: 'Salem Blockers', captain: 'u2', members: ['u2'] },
    ],
    tournaments: [
      {
        _id: 'tour1',
        name: 'Vellore Summer Championship 2025',
        date: '2025-12-20T00:00:00.000Z',
        time: '10:00 AM',
        location: 'VIT Stadium, Vellore',
        type: 'Paid',
        prize: '₹15,000 + Trophy',
        fee: 500,
        qrCode: TINY_PNG_DATA_URL,
      },
      {
        _id: 'tour2',
        name: 'CMC Community Spike Cup',
        date: '2025-12-28T00:00:00.000Z',
        time: '04:00 PM',
        location: 'CMC Grounds, Vellore',
        type: 'Free',
        prize: 'Championship Medals',
        fee: 0,
        qrCode: null,
      },
    ],
    registrations: [
      {
        _id: 'reg1',
        user: 'u2',
        tournamentName: 'Vellore Summer Championship 2025',
        teamName: 'Vellore Warriors',
        paymentScreenshot: 'free',
      },
    ],
    matches: [
      {
        _id: 'm1',
        tournamentName: 'Vellore Summer Championship 2025',
        teamA: 'Vellore Warriors',
        teamB: 'Chennai Challengers',
        status: 'Upcoming',
        teamAScore: 0,
        teamBScore: 0,
        predict: 'Vellore Warriors',
      },
      {
        _id: 'm2',
        tournamentName: 'CMC Community Spike Cup',
        teamA: 'Salem Blockers',
        teamB: 'Chennai Challengers',
        status: 'Completed',
        teamAScore: 3,
        teamBScore: 1,
        predict: 'Salem Blockers',
      },
    ],
    votes: [
      { teamName: 'Vellore Warriors', votes: 14 },
      { teamName: 'Chennai Challengers', votes: 9 },
      { teamName: 'Salem Blockers', votes: 5 },
    ],
    gallery: [
      { _id: 'g1', user: 'u1', url: TINY_PNG_DATA_URL },
      { _id: 'g2', user: 'u2', url: TINY_PNG_DATA_URL },
      { _id: 'g3', user: 'u3', url: TINY_PNG_DATA_URL },
    ],
  };

  if (mutate) mutate(db);

  const getAuthUser = (req) => {
    const auth = req.headers().authorization || '';
    if (!auth.startsWith('Bearer ')) return null;
    const token = auth.slice(7);
    const id = token.replace('jwt-', '');
    return db.users.find((u) => u._id === id) || db.users.find((u) => u.email === db.currentEmail) || null;
  };

  const json = (route, status, body) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });

  await page.route('**/api/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const method = req.method();

    const parseJson = () => {
      try {
        return req.postDataJSON() || {};
      } catch {
        return {};
      }
    };

    const parseMultipartField = (name) => {
      const raw = req.postData() || '';
      const regex = new RegExp(`name="${name}"[\\r\\n]+([\\s\\S]*?)[\\r\\n]+--`);
      const match = raw.match(regex);
      return match ? match[1].trim() : '';
    };

    // Auth
    if (method === 'POST' && path === '/api/user/register') {
      const { name, email, password, age } = parseJson();
      if (!email || !password || !name || !age) return json(route, 400, { message: 'Missing required fields' });
      if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return json(route, 409, { message: 'User already exists' });
      }
      const user = { _id: `u_${Date.now()}`, name, email, password, age: Number(age), role: 'user', photo: null, votedTeam: '' };
      db.users.push(user);
      return json(route, 201, { message: 'User created successfully', user });
    }

    if (method === 'POST' && path === '/api/user/login') {
      const { email, password } = parseJson();
      const user = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password);
      if (!user) return json(route, 404, { message: 'User not found' });
      db.currentEmail = user.email;
      return json(route, 200, { user: { token: { storingToken: `jwt-${user._id}` } } });
    }

    if (method === 'POST' && path === '/api/owner/admin') {
      const { email, password } = parseJson();
      if (email === 'admin@localspike.com' && password === 'admin123') {
        return json(route, 200, { admin: { _id: 'admin_1', email, password } });
      }
      return json(route, 200, { admin: null });
    }

    if (method === 'POST' && path === '/api/password/rest') {
      const { email, newPassword, confirmPassword } = parseJson();
      if (newPassword !== confirmPassword) {
        return json(route, 400, { message: 'Password does not match confirm password' });
      }
      const user = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
      if (!user) return json(route, 404, { message: 'User not found' });
      user.password = newPassword;
      return json(route, 200, { message: 'Password reset successful' });
    }

    // User Dashboard / Profile
    if (method === 'GET' && path === '/api/user/userdashboard') {
      const user = getAuthUser(req);
      if (!user) return json(route, 401, { message: 'Unauthorized: No token provided' });
      const team = db.teams.find((t) => t.captain === user._id || t.members.includes(user._id));
      const teamInformation = team
        ? {
            _id: team._id,
            teamName: team.teamName,
            members: team.members.map((mId) => {
              const m = db.users.find((u) => u._id === mId);
              return m ? { _id: m._id, name: m.name, email: m.email } : { _id: mId, name: mId, email: '' };
            }),
          }
        : null;
      const { password: _pw, ...safeUser } = user;
      return json(route, 200, {
        message: 'User Data Get successfully',
        userData: { user: safeUser, teamInformation },
      });
    }

    if (method === 'PUT' && path === '/api/user/edit') {
      const user = getAuthUser(req);
      if (!user) return json(route, 401, { message: 'Unauthorized' });
      const { name, age } = parseJson();
      user.name = name;
      user.age = Number(age);
      return json(route, 200, { user: { name: user.name, age: user.age } });
    }

    if (method === 'POST' && path === '/api/user/profile') {
      const user = getAuthUser(req);
      if (!user) return json(route, 401, { message: 'Unauthorized' });
      user.photo = TINY_PNG_DATA_URL;
      return json(route, 200, { message: 'Photo uploaded successfully', data: user });
    }

    // Owner / Admin reads
    if (method === 'GET' && path === '/api/owner/userCount') {
      return json(route, 200, {
        result: {
          tournamentResult: db.tournaments.length,
          userResult: db.users.length,
          totalTeam: db.teams.length,
          registerResult: db.registrations.length,
        },
      });
    }

    if (method === 'GET' && path === '/api/owner/tournamentlist') {
      return json(route, 200, { tournamentData: db.tournaments });
    }

    if (method === 'GET' && path === '/api/owner/userlist') {
      return json(route, 200, { userData: db.users.map(({ password: _pw, ...u }) => u) });
    }

    if (method === 'GET' && path === '/api/owner/teamlist') {
      return json(route, 200, { teamData: db.teams });
    }

    if (method === 'GET' && path === '/api/owner/registerdteam') {
      return json(route, 200, { registerData: db.registrations });
    }

    // Tournaments
    if (method === 'POST' && path === '/api/tournament/create') {
      const type = parseMultipartField('type') || 'Free';
      const tournament = {
        _id: `tour_${Date.now()}`,
        name: parseMultipartField('name'),
        date: parseMultipartField('date'),
        time: parseMultipartField('time'),
        location: parseMultipartField('location'),
        type,
        prize: parseMultipartField('prize') || 'none',
        fee: Number(parseMultipartField('fee') || 0),
        qrCode: type === 'Paid' ? TINY_PNG_DATA_URL : null,
      };
      db.tournaments.push(tournament);
      return json(route, 201, { tournament });
    }

    if (method === 'DELETE' && path === '/api/tournament/delete') {
      const { name } = parseJson();
      const idx = db.tournaments.findIndex((t) => t.name === name);
      if (idx === -1) return json(route, 404, { message: 'Tournament not found' });
      const [removed] = db.tournaments.splice(idx, 1);
      return json(route, 200, { message: 'Tournament deleted successfully', tournament: removed });
    }

    if (method === 'POST' && path === '/api/reg/tournament/register') {
      const user = getAuthUser(req);
      if (!user) return json(route, 401, { message: 'Unauthorized' });
      const tournamentName = parseMultipartField('tournamentName');
      const teamName = parseMultipartField('teamName');
      if (db.registrations.some((r) => r.tournamentName === tournamentName && r.teamName === teamName)) {
        return json(route, 409, { message: 'Team already registered for this tournament' });
      }
      const registration = {
        _id: `reg_${Date.now()}`,
        user: user._id,
        tournamentName,
        teamName,
        paymentScreenshot: TINY_PNG_DATA_URL,
      };
      db.registrations.push(registration);
      return json(route, 201, { message: 'Tournament registered successfully', registration });
    }

    // Teams
    if (method === 'POST' && path === '/api/team/create') {
      const user = getAuthUser(req);
      if (!user) return json(route, 401, { message: 'Unauthorized' });
      const { Teamname } = parseJson();
      const team = { _id: `t_${Date.now()}`, teamName: Teamname, captain: user._id, members: [user._id] };
      db.teams.push(team);
      return json(route, 200, { message: 'Team created successfully', teams: team });
    }

    if (method === 'POST' && path.startsWith('/api/team/join/')) {
      const user = getAuthUser(req);
      if (!user) return json(route, 401, { message: 'Unauthorized' });
      const teamId = path.split('/').pop();
      const team = db.teams.find((t) => t._id === teamId);
      if (!team) return json(route, 400, { message: 'Team not found' });
      if (team.members.includes(user._id)) return json(route, 400, { message: 'User already in team' });
      if (team.members.length >= 6) return json(route, 400, { message: 'Team is already full' });
      team.members.push(user._id);
      return json(route, 200, { message: 'Joined team successfully', team });
    }

    if (method === 'POST' && path.startsWith('/api/team/leave/')) {
      const user = getAuthUser(req);
      if (!user) return json(route, 401, { message: 'Unauthorized' });
      const teamId = path.split('/').pop();
      const team = db.teams.find((t) => t._id === teamId);
      if (!team) return json(route, 400, { message: 'Team not found' });
      if (team.captain === user._id) return json(route, 400, { message: 'Captain cannot leave the team' });
      team.members = team.members.filter((m) => m !== user._id);
      return json(route, 200, { message: 'Left team successfully', team });
    }

    // Votes
    if (method === 'POST' && path === '/api/voted/vote') {
      const user = getAuthUser(req);
      if (!user) return json(route, 401, { message: 'Unauthorized' });
      const { teamName } = parseJson();
      user.votedTeam = teamName;
      let entry = db.votes.find((v) => v.teamName === teamName);
      if (!entry) {
        entry = { teamName, votes: 0 };
        db.votes.push(entry);
      }
      entry.votes += 1;
      const totalVotes = db.votes.reduce((sum, v) => sum + v.votes, 0);
      return json(route, 200, {
        message: 'Vote recorded successfully',
        result: {
          totalVotes,
          teams: db.votes.map((v) => ({
            teamName: v.teamName,
            votes: v.votes,
            percentage: ((v.votes / totalVotes) * 100).toFixed(2),
          })),
        },
      });
    }

    // Gallery
    if (method === 'GET' && path === '/api/gallery/images') {
      return json(route, 200, { message: 'Images are available', result: db.gallery });
    }

    if (method === 'POST' && path === '/api/gallery/upload') {
      const user = getAuthUser(req);
      if (!user) return json(route, 401, { message: 'Unauthorized' });
      const item = { _id: `g_${Date.now()}`, user: user._id, url: TINY_PNG_DATA_URL };
      db.gallery.unshift(item);
      return json(route, 200, { message: 'Image upload successful', result: item });
    }

    // Matches
    if (method === 'GET' && path === '/api/owner/matches') {
      return json(route, 200, { success: true, data: db.matches });
    }

    if (method === 'POST' && path === '/api/owner/match') {
      const body = parseJson();
      const match = {
        _id: `m_${Date.now()}`,
        tournamentName: body.tournamentName,
        teamA: body.teamA,
        teamB: body.teamB,
        status: body.status || 'Upcoming',
        teamAScore: 0,
        teamBScore: 0,
        predict: body.teamA,
      };
      db.matches.push(match);
      return json(route, 201, { success: true, data: match });
    }

    if (method === 'PUT' && path.startsWith('/api/owner/match/')) {
      const id = path.split('/').pop();
      const body = parseJson();
      const match = db.matches.find((m) => m._id === id);
      if (!match) return json(route, 404, { success: false, message: 'Match not found' });
      match.teamAScore = Number(body.teamAScore);
      match.teamBScore = Number(body.teamBScore);
      match.status = body.status;
      return json(route, 200, { success: true, data: match });
    }

    return json(route, 404, { message: `Unhandled mock route: ${method} ${path}` });
  });

  return db;
}

export async function loginAsUser(page, email = 'arjun@localspike.com', password = 'password123') {
  await page.goto('/login');
  await page.locator('#login-email').fill(email);
  await page.locator('#login-password').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/home$/);
}

export async function loginAsAdmin(page, email = 'admin@localspike.com', password = 'admin123') {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Admin' }).click();
  await page.locator('#login-email').fill(email);
  await page.locator('#login-password').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByText('Admin Panel')).toBeVisible();
}
