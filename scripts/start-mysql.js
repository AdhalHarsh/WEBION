/**
 * scripts/start-mysql.js
 * Ensures MySQL80 Windows service is running before the app starts.
 * Runs as part of `npm run dev` via concurrently.
 */
import { spawnSync } from 'child_process';

function getStatus() {
  try {
    const result = spawnSync('sc', ['query', 'MySQL80'], { encoding: 'utf8' });
    return result.stdout || '';
  } catch {
    return '';
  }
}

function isRunning() {
  return getStatus().includes('RUNNING');
}

function startService() {
  // Try net start (works without admin if service is set to auto/manual start)
  const result = spawnSync('net', ['start', 'MySQL80'], { encoding: 'utf8' });
  if (result.stderr && result.stderr.includes('Access is denied')) {
    console.warn('[mysql] ⚠ Access denied. Please do ONE of the following:');
    console.warn('[mysql]   Option A: Run your terminal as Administrator');
    console.warn('[mysql]   Option B: Run once as Admin: sc config MySQL80 start= auto');
    console.warn('[mysql]             After that, MySQL will start automatically on boot.');
  }
}

console.log('[mysql] Checking MySQL80 service...');

if (isRunning()) {
  console.log('[mysql] ✅ MySQL80 is already running.');
  process.exit(0);
}

console.log('[mysql] Starting MySQL80 service...');
startService();

// Wait up to 20 seconds for MySQL to start
let attempts = 0;
const interval = setInterval(() => {
  attempts++;
  if (isRunning()) {
    console.log('[mysql] ✅ MySQL80 started successfully.');
    clearInterval(interval);
    process.exit(0);
  }
  if (attempts >= 20) {
    console.warn('[mysql] ⚠ MySQL80 did not start in time.');
    console.warn('[mysql] Fix: Open PowerShell as Administrator and run:');
    console.warn('[mysql]   sc config MySQL80 start= auto');
    console.warn('[mysql]   Start-Service MySQL80');
    console.warn('[mysql] After that, `npm run dev` will always work without admin.');
    clearInterval(interval);
    process.exit(0); // exit 0 so concurrently keeps frontend/backend running
  }
  console.log(`[mysql] Waiting for MySQL... (${attempts}/20)`);
}, 1000);
