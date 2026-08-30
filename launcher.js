/**
 * ShopSense - Milestone 4 Compulsory Full Platform Launcher
 * Cross-platform orchestration script (Windows, macOS, Linux)
 * Launches Backend API (5000), AI Service (8000), Locust Engine (8089), React Frontend (5173)
 */

const { spawn, exec } = require('child_process');
const path = require('path');

const rootDir = __dirname;

console.log('\x1b[36m%s\x1b[0m', '============================================================');
console.log('\x1b[1m\x1b[32m%s\x1b[0m', '  ShopSense Multi-Vendor E-Commerce Analytics Platform');
console.log('\x1b[33m%s\x1b[0m', '  Milestone 4 Compulsory Full Platform Launcher');
console.log('\x1b[36m%s\x1b[0m', '============================================================\n');

const services = [
  {
    name: 'Backend API (Express / Node.js)',
    port: 5000,
    cmd: 'node',
    args: ['server.js'],
    cwd: path.join(rootDir, 'backend'),
    color: '\x1b[34m' // Blue
  },
  {
    name: 'AI Microservice (Python FastAPI / Flask)',
    port: 8000,
    cmd: process.platform === 'win32' ? 'python' : 'python3',
    args: ['app.py'],
    cwd: path.join(rootDir, 'ai-service'),
    color: '\x1b[35m' // Magenta
  },
  {
    name: 'Locust Load Dashboard Engine',
    port: 8089,
    cmd: 'node',
    args: ['locust.js'],
    cwd: rootDir,
    color: '\x1b[33m' // Yellow
  },
  {
    name: 'React Storefront & Analytics Frontend',
    port: 5173,
    cmd: process.platform === 'win32' ? 'npx.cmd' : 'npx',
    args: ['vite'],
    cwd: path.join(rootDir, 'frontend'),
    color: '\x1b[36m' // Cyan
  }
];

const children = [];

function startService(svc) {
  console.log(`${svc.color}[STARTING] ${svc.name} on port ${svc.port}...\x1b[0m`);
  
  const child = spawn(svc.cmd, svc.args, {
    cwd: svc.cwd,
    shell: true,
    stdio: 'pipe',
    env: { ...process.env, PORT: svc.port }
  });

  child.stdout.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach(line => {
      if (line) console.log(`${svc.color}[${svc.name}]\x1b[0m ${line}`);
    });
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach(line => {
      if (line) console.log(`${svc.color}[${svc.name} err]\x1b[0m ${line}`);
    });
  });

  child.on('error', (err) => {
    console.error(`\x1b[31m[ERROR] Failed to start ${svc.name}: ${err.message}\x1b[0m`);
  });

  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.log(`\x1b[31m[STOPPED] ${svc.name} exited with code ${code}\x1b[0m`);
    }
  });

  children.push(child);
}

// Start services sequentially with 1.5s interval
services.forEach((svc, index) => {
  setTimeout(() => {
    startService(svc);
  }, index * 1500);
});

// Open Launcher in default browser after 6.5 seconds
setTimeout(() => {
  const launcherUrl = 'http://localhost:5000/launcher';
  console.log('\n\x1b[32m%s\x1b[0m', `🚀 Opening Service Launcher Dashboard at ${launcherUrl}...`);
  
  let openCmd;
  if (process.platform === 'win32') {
    openCmd = `start "" "${launcherUrl}"`;
  } else if (process.platform === 'darwin') {
    openCmd = `open "${launcherUrl}"`;
  } else {
    openCmd = `xdg-open "${launcherUrl}"`;
  }
  
  exec(openCmd, (err) => {
    if (err) console.log(`Open browser info: ${err.message}`);
  });

  console.log('\n\x1b[32m============================================================\x1b[0m');
  console.log('\x1b[1m\x1b[37m  All 4 Compulsory Services Are Now Running!              \x1b[0m');
  console.log('  ─────────────────────────────────────────────────────────');
  console.log('  React Frontend:         http://localhost:5173');
  console.log('  Node.js Backend API:    http://localhost:5000');
  console.log('  API Documentation:      http://localhost:5000/api-docs');
  console.log('  Executive BI Dashboard: http://localhost:5000/bi');
  console.log('  AI / ML Microservice:   http://localhost:8000');
  console.log('  Locust Load Dashboard:  http://localhost:8089');
  console.log('\x1b[32m============================================================\x1b[0m\n');
  console.log('Press Ctrl+C to terminate all services.\n');
}, 6500);

// Graceful Shutdown
function shutdown() {
  console.log('\n\x1b[31m[SHUTDOWN] Terminating all active services...\x1b[0m');
  children.forEach(child => {
    try {
      if (process.platform === 'win32' && child.pid) {
        exec(`taskkill /pid ${child.pid} /T /F`);
      } else if (child.pid) {
        child.kill('SIGTERM');
      }
    } catch (e) {}
  });
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
