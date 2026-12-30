import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://127.0.0.1:3000';

// Endurance / soak test to detect latency drift and memory leaks over time.
export const options = {
  vus: 20,
  duration: '30m',
  thresholds: {
    http_req_failed: ['rate<0.005'],
    http_req_duration: ['p(95)<500'],
  },
};

export default function () {
  const tours = http.get(`${BASE_URL}/api/owner/tournamentlist`);
  const matches = http.get(`${BASE_URL}/api/owner/matches`);
  check(tours, { 'tournaments 200': (r) => r.status === 200 });
  check(matches, { 'matches 200': (r) => r.status === 200 });
  sleep(2);
}
