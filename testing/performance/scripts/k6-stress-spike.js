import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://127.0.0.1:3000';

// Controlled spike profile for local/staging only. Execute manually.
export const options = {
  stages: [
    { duration: '20s', target: 5 },
    { duration: '10s', target: 100 },
    { duration: '30s', target: 100 },
    { duration: '20s', target: 5 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<1000'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/api/owner/tournamentlist`);
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(0.5);
}
