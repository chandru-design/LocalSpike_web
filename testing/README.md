# Local Spike — Complete Testing Framework

Professional, isolated testing framework covering **1,200 unique test cases** across Mobile (Android), Website (React/Vite), Security (OWASP), and Load & Performance (k6 + Web Vitals), integrated with GitHub Actions.

## Architecture

```
testing/
├── test-cases/
│   ├── Complete_Software_Testing_Suite.xlsx   # 5 sheets, 1,200 unique cases, formulas, dropdowns, chart
│   ├── generate_suite.py                      # Reproducible Excel/CSV generator
│   └── *_test_cases.csv / summary_metadata.json
├── mobile/                                    # Android Espresso + Appium capabilities & smoke script
├── website/                                   # Playwright POM framework (smoke, XSS/security, a11y/responsive)
├── security/                                  # Static audit script, Semgrep rules, OWASP ZAP baseline config
├── performance/                               # k6 scripts (smoke/load/stress/soak) + Playwright Web Vitals audit
├── test-data/                                 # Synthetic JSON fixtures (no real PII or secrets)
└── documentation/                             # Architecture summary & read-only defect/security audit
```

> Existing `frontend/tests/` (37 Playwright tests) remain untouched and fully functional.
> Because `frontend/` is the configured Git repository (`https://github.com/chandru-design/LocalSpike_web.git`), `testing/` and `.github/workflows/` live inside `frontend/`.

## Prerequisites

- **Website & Static Security & Web Perf**: Node.js 20+, `npm install`, `npx playwright install chromium`
- **Excel regeneration**: Python 3.10+, `pip install openpyxl pyyaml`
- **Mobile tests**: Android SDK, emulator/device (`./gradlew connectedDebugAndroidTest`), or Appium 2 + `webdriverio`
- **API Load tests**: [k6](https://k6.io/) targeting a local/staging backend instance

## Running Suites

```bash
# Existing website E2E tests (37 tests)
npm run test:e2e

# POM Website framework (smoke + browser security + responsive/a11y)
npx playwright test --config=testing/website/config/playwright.website.config.js

# Static security audit (generates JSON + Markdown report)
node testing/security/scanners/static-security-audit.mjs

# Frontend Web Vitals / route timing audit (requires dev/preview server on :5173)
node testing/performance/scripts/web-perf-audit.mjs

# k6 API performance tests (manual — local/staging only)
k6 run -e API_BASE_URL=http://127.0.0.1:3000 testing/performance/scripts/k6-smoke.js
k6 run -e API_BASE_URL=http://127.0.0.1:3000 testing/performance/scripts/k6-load.js
k6 run -e API_BASE_URL=http://127.0.0.1:3000 testing/performance/scripts/k6-stress-spike.js
k6 run -e API_BASE_URL=http://127.0.0.1:3000 testing/performance/scripts/k6-soak.js

# Regenerate Complete_Software_Testing_Suite.xlsx
python testing/test-cases/generate_suite.py
```

## GitHub Actions Workflows

1. **Mobile Application Automated Testing** (`.github/workflows/mobile-testing.yml`) — `workflow_dispatch`; validates Appium config/scripts and documents APK/Android-repo execution requirements cleanly (never fakes device execution).
2. **Website Automated Testing** (`.github/workflows/website-testing.yml`) — runs on `push`/`pull_request` to `main` and `workflow_dispatch`; executes both `frontend/tests/` and `testing/website/`, uploads HTML/JSON/JUnit reports.
3. **Security and Vulnerability Testing** (`.github/workflows/security-testing.yml`) — runs static audit + `npm audit` on `push`/`pull_request`, plus optional OWASP ZAP/Semgrep via `workflow_dispatch`.
4. **Load and Performance Testing** (`.github/workflows/performance-testing.yml`) — manual `workflow_dispatch` only; validates k6 scripts and runs Playwright Web Vitals audit against `vite preview` (plus optional live k6 smoke when `target_api_url` input is supplied).

## Safety & Limitations

- Never run active security scans or load tests against unauthorized external hosts or production databases.
- Use GitHub Secrets for any real credentials; all test-data files use synthetic values only.
- Mobile Espresso/Appium tests require the separate `app/` Android project, JDK, and an Android emulator/device.
- Backend API k6 load tests require a running local/staging backend + MongoDB instance.
- All 1,200 Excel test cases start as `Not Executed` until actually run with recorded evidence.
