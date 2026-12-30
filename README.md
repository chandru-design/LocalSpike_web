# Local Spike Web

React + Vite web frontend for **Local Spike** (volleyball tournaments, matches, teams, fan voting, gallery, profile, and admin management).

## Setup

```bash
npm install
```

Create a `.env` file pointing to the backend API (defaults to `http://localhost:3000`):

```env
VITE_API_BASE_URL=http://localhost:3000
```

## Scripts

```bash
npm run dev              # Start Vite dev server (http://localhost:5173)
npm run build            # Build production bundle
npm run preview          # Preview production build
npm run test:e2e         # Run Playwright E2E tests
npm run test:e2e:ui      # Open Playwright interactive UI
npm run test:e2e:report  # View Playwright HTML report
```
