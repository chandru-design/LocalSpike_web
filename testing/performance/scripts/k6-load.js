import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://127.0.0.1:3000';

// Gradual VU ramp-up (simulated virtual users, not real registered users)
export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 25 },
    { duration: '1m', target: 50 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

export default function () {
  const responses = http.batch([
    ['GET', `${BASE_URL}/api/owner/tournamentlist`],
    ['GET', `${BASE_URL}/api/owner/matches`],
    ['GET', `${BASE_URL}/api/gallery/images`],
    ['GET', `${BASE_URL}/api/owner/userCount`],
  ]);

  responses.forEach((res) => {
    check(res, { 'status is 200': (r) => r.status === 200 });
  });

  sleep(1);
}
