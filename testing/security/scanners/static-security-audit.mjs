/**
 * Safe, non-destructive static security & hygiene scanner for Local Spike.
 * Scans frontend/src (and sibling Backend/ + app/ if present on disk).
 * NEVER reads or prints .env file values or real credentials.
 *
 * Outputs JSON + Markdown report to testing/security/reports/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '../../..');
const workspaceRoot = path.resolve(frontendRoot, '..');
const reportDir = path.resolve(__dirname, '../reports');
fs.mkdirSync(reportDir, { recursive: true });

const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'build', '.gradle', 'playwright-report', 'test-results']);

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, exts, out);
    } else if (!entry.name.startsWith('.env') && exts.some((e) => entry.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

const RULES = [
  { id: 'FE-XSS-01', severity: 'HIGH', scope: 'frontend', regex: /dangerouslySetInnerHTML/, title: 'Raw HTML sink (dangerouslySetInnerHTML)' },
  { id: 'FE-EXEC-01', severity: 'HIGH', scope: 'frontend', regex: /\beval\s*\(|new\s+Function\s*\(/, title: 'Dynamic JS execution (eval/Function)' },
  { id: 'FE-LOG-01', severity: 'MEDIUM', scope: 'frontend', regex: /console\.(log|info)\(.*(token|password|secret)/i, title: 'Potential secret logging in frontend' },
  { id: 'BE-CORS-01', severity: 'MEDIUM', scope: 'backend', regex: /app\.use\(\s*cors\(\s*\)\s*\)/, title: 'Wide-open wildcard CORS middleware (SEC-FIND-08)' },
  { id: 'BE-JWT-01', severity: 'HIGH', scope: 'backend', regex: /JWT_SECRET_KEY\s*\|\|\s*['"][^'"]+['"]/, title: 'Hardcoded fallback JWT secret (SEC-FIND-04)' },
  { id: 'BE-LOG-01', severity: 'MEDIUM', scope: 'backend', regex: /console\.log\(\s*req\s*\)/, title: 'Full request object logged (may leak credentials/JWT)' },
  { id: 'BE-PWD-01', severity: 'HIGH', scope: 'backend', regex: /default\s*:\s*["']admin["']/, title: 'Hardcoded default admin password in schema (SEC-FIND-03)' },
  { id: 'BE-MULTER-01', severity: 'MEDIUM', scope: 'backend', regex: /multer\(\s*\{\s*storage\s*:\s*multer\.memoryStorage\(\)\s*,?\s*\}\s*\)/, title: 'Multer memoryStorage without fileSize/MIME limits (SEC-FIND-09)' },
  { id: 'MOB-TLS-01', severity: 'HIGH', scope: 'mobile', regex: /usesCleartextTraffic\s*=\s*"true"/, title: 'Android cleartext HTTP traffic enabled (SEC-FIND-06)' },
  { id: 'MOB-BKP-01', severity: 'MEDIUM', scope: 'mobile', regex: /allowBackup\s*=\s*"true"/, title: 'Android allowBackup enabled (SEC-FIND-06)' },
  { id: 'MOB-LOG-01', severity: 'HIGH', scope: 'mobile', regex: /HttpLoggingInterceptor\.Level\.BODY/, title: 'Unconditional OkHttp BODY logging (SEC-FIND-05)' },
  { id: 'MOB-R8-01', severity: 'LOW', scope: 'mobile', regex: /isMinifyEnabled\s*=\s*false/, title: 'Android release R8 minification disabled (SEC-FIND-11)' },
  { id: 'SEC-KEY-01', severity: 'CRITICAL', scope: 'all', regex: /(ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/, title: 'Potential hardcoded token/private key' },
];

const targets = [
  { scope: 'frontend', files: walk(path.join(frontendRoot, 'src'), ['.js', '.jsx', '.ts', '.tsx']) },
  { scope: 'backend', files: walk(path.join(workspaceRoot, 'Backend'), ['.js', '.mjs']) },
  { scope: 'mobile', files: walk(path.join(workspaceRoot, 'app', 'app'), ['.java', '.xml', '.kts']) },
];

const findings = [];
let filesScanned = 0;

for (const group of targets) {
  for (const file of group.files) {
    filesScanned += 1;
    const rel = path.relative(workspaceRoot, file).replace(/\\/g, '/');
    const lines = fs.readFileSync(file, 'utf-8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      for (const rule of RULES) {
        if (rule.scope !== 'all' && rule.scope !== group.scope) continue;
        if (rule.regex.test(line)) {
          findings.push({
            ruleId: rule.id,
            severity: rule.severity,
            title: rule.title,
            file: rel,
            line: i + 1,
          });
        }
      }
    }
  }
}

// Check .gitignore protects .env
const gitignorePath = path.join(frontendRoot, '.gitignore');
const gitignore = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, 'utf-8') : '';
const gitignoreProtectsEnv = /^\.env\s*$/m.test(gitignore);

// Optional npm audit (non-fatal if offline in sandbox)
let npmAudit = { status: 'skipped' };
try {
  const out = execSync('npm audit --json', { cwd: frontendRoot, stdio: ['ignore', 'pipe', 'pipe'], timeout: 20_000 }).toString();
  const parsed = JSON.parse(out);
  npmAudit = { status: 'completed', vulnerabilities: parsed.metadata?.vulnerabilities || {} };
} catch (err) {
  if (err.stdout) {
    try {
      const parsed = JSON.parse(err.stdout.toString());
      npmAudit = { status: 'completed', vulnerabilities: parsed.metadata?.vulnerabilities || {} };
    } catch {
      npmAudit = { status: 'unavailable', reason: 'Offline or non-JSON npm audit output' };
    }
  } else {
    npmAudit = { status: 'unavailable', reason: 'Network unavailable for npm audit' };
  }
}

const bySeverity = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
for (const f of findings) bySeverity[f.severity] = (bySeverity[f.severity] || 0) + 1;

const report = {
  generatedAt: new Date().toISOString(),
  scanner: 'static-security-audit.mjs',
  filesScanned,
  gitignoreProtectsEnv,
  npmAudit,
  summary: {
    totalFindings: findings.length,
    bySeverity,
  },
  findings,
};

fs.writeFileSync(path.join(reportDir, 'static-security-report.json'), JSON.stringify(report, null, 2));

const md = [
  '# Static Security Audit Report',
  '',
  `- Generated: ${report.generatedAt}`,
  `- Files scanned: ${filesScanned}`,
  `- \`.gitignore\` blocks \`.env\`: ${gitignoreProtectsEnv ? 'YES' : 'NO'}`,
  `- \`npm audit\`: ${npmAudit.status}`,
  `- Total findings: ${findings.length} (CRITICAL: ${bySeverity.CRITICAL}, HIGH: ${bySeverity.HIGH}, MEDIUM: ${bySeverity.MEDIUM}, LOW: ${bySeverity.LOW})`,
  '',
  '| Rule | Severity | Title | File | Line |',
  '| --- | --- | --- | --- | --- |',
  ...findings.map((f) => `| ${f.ruleId} | ${f.severity} | ${f.title} | \`${f.file}\` | ${f.line} |`),
  '',
].join('\n');

fs.writeFileSync(path.join(reportDir, 'static-security-report.md'), md);
console.log(JSON.stringify(report.summary, null, 2));
console.log(`Files scanned: ${filesScanned}, .gitignore protects .env: ${gitignoreProtectsEnv}`);
