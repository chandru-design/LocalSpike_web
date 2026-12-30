import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://127.0.0.1:3000';

export const options = {
  vus: 5,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<250'],
  },
};

export default function () {
  const ping = http.get(`${BASE_URL}/ping`);
  check(ping, { 'GET /ping status 200': (r) => r.status === 200 });

  const tours = http.get(`${BASE_URL}/api/owner/tournamentlist`);
  check(tours, { 'GET tournamentlist status 200': (r) => r.status === 200 });

  const matches = http.get(`${BASE_URL}/api/owner/matches`);
  check(matches, { 'GET matches status 200': (r) => r.status === 200 });

  sleep(1);
}
