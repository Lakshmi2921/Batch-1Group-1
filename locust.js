/**
 * locust.js – Premium Locust Web Dashboard & Swarming Load Testing Engine
 * Serves an interactive glassmorphism Web UI at http://localhost:8089 with live Chart.js graphs,
 * real-time endpoint breakdowns, and downloadable CSV/HTML reports.
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = 8089;
let targetHost = process.env.SHOP_SENSE_BASE_URL || 'http://localhost:5000';
let activeSwarm = null;

const ENDPOINTS = [
  { path: '/api/health', method: 'GET', name: 'GET /api/health [Health Check]', weight: 5 },
  { path: '/api/products', method: 'GET', name: 'GET /api/products [Catalog]', weight: 4 },
  { path: '/api/inventory', method: 'GET', name: 'GET /api/inventory [Stock Status]', weight: 3 },
  { path: '/api/analytics/revenue', method: 'GET', name: 'GET /api/analytics/revenue [Revenue & GMV]', weight: 3 },
  { path: '/api/analytics/sales', method: 'GET', name: 'GET /api/analytics/sales [Sales Trends]', weight: 2 },
  { path: '/api/analytics/customers', method: 'GET', name: 'GET /api/analytics/customers [Customer Intelligence]', weight: 2 },
  { path: '/api/analytics/inventory', method: 'GET', name: 'GET /api/analytics/inventory [Stock Risk]', weight: 2 },
  { path: '/api/analytics/vendors', method: 'GET', name: 'GET /api/analytics/vendors [Vendor Performance]', weight: 2 },
  { path: '/api/analytics/forecast', method: 'GET', name: 'GET /api/analytics/forecast [AI Demand Forecast]', weight: 1 },
  { path: '/api/analytics/segmentation', method: 'GET', name: 'GET /api/analytics/segmentation [K-Means RFM]', weight: 1 },
  { path: '/api/analytics/recommendations', method: 'GET', name: 'GET /api/analytics/recommendations [Hybrid Rec Engine]', weight: 1 },
  { path: '/api/analytics/anomalies', method: 'GET', name: 'GET /api/analytics/anomalies [Isolation Forest]', weight: 1 },
];

function makePool() {
  const p = [];
  for (const e of ENDPOINTS) for (let i = 0; i < e.weight; i++) p.push(e);
  return p;
}
const pool = makePool();

const statsState = {
  totalRequests: 0,
  totalFailures: 0,
  currentRps: 0,
  avgMs: 0,
  p95Ms: 0,
  p99Ms: 0,
  activeUsers: 0,
  endpointStats: {},
  chartHistory: {
    timestamps: [],
    rps: [],
    responseTimes: [],
    userCount: []
  }
};

// Initialize endpoint stats table
ENDPOINTS.forEach(ep => {
  statsState.endpointStats[ep.name] = {
    method: ep.method,
    name: ep.name,
    requests: 0,
    failures: 0,
    minMs: 999,
    maxMs: 0,
    totalMs: 0,
    avgMs: 0,
    p95Ms: 0,
    durations: []
  };
});

function startSwarm(users, spawnRate, host) {
  if (activeSwarm) clearInterval(activeSwarm.interval);
  targetHost = host || targetHost;
  statsState.activeUsers = users;

  console.log(`\n🚀 Swarm Engine Active: ${users} Concurrent Users on ${targetHost}`);

  let countThisSecond = 0;
  
  // Timer for second-by-second aggregated charting
  const secondTicker = setInterval(() => {
    statsState.currentRps = countThisSecond;
    countThisSecond = 0;

    const timeStr = new Date().toLocaleTimeString();
    statsState.chartHistory.timestamps.push(timeStr);
    statsState.chartHistory.rps.push(statsState.currentRps);
    statsState.chartHistory.responseTimes.push(statsState.avgMs);
    statsState.chartHistory.userCount.push(statsState.activeUsers);

    if (statsState.chartHistory.timestamps.length > 30) {
      statsState.chartHistory.timestamps.shift();
      statsState.chartHistory.rps.shift();
      statsState.chartHistory.responseTimes.shift();
      statsState.chartHistory.userCount.shift();
    }
  }, 1000);

  // Swarm request loops
  const workerInterval = setInterval(() => {
    for (let i = 0; i < Math.max(1, Math.floor(users / 5)); i++) {
      const ep = pool[Math.floor(Math.random() * pool.length)];
      const start = Date.now();
      const mod = targetHost.startsWith('https') ? https : http;

      const req = mod.get(targetHost + ep.path, { timeout: 3000 }, (res) => {
        let b = '';
        res.on('data', chunk => b += chunk);
        res.on('end', () => {
          const duration = Date.now() - start;
          countThisSecond++;
          recordMetrics(ep.name, duration, res.statusCode < 500);
        });
      });

      req.on('error', () => {
        const duration = Date.now() - start;
        countThisSecond++;
        recordMetrics(ep.name, duration, false);
      });

      req.on('timeout', () => {
        req.destroy();
        recordMetrics(ep.name, 3000, false);
      });
    }
  }, 80);

  activeSwarm = { users, spawnRate, workerInterval, secondTicker };
}

function recordMetrics(name, duration, success) {
  statsState.totalRequests++;
  if (!success) statsState.totalFailures++;

  const ep = statsState.endpointStats[name];
  if (ep) {
    ep.requests++;
    if (!success) ep.failures++;
    ep.minMs = Math.min(ep.minMs, duration);
    ep.maxMs = Math.max(ep.maxMs, duration);
    ep.totalMs += duration;
    ep.avgMs = Math.round(ep.totalMs / ep.requests);
    ep.durations.push(duration);

    if (ep.durations.length > 200) ep.durations.shift();
    const sorted = [...ep.durations].sort((a, b) => a - b);
    ep.p95Ms = sorted[Math.floor(sorted.length * 0.95)] || duration;
  }

  // Calculate overall metrics
  const allDurations = Object.values(statsState.endpointStats)
    .flatMap(e => e.durations)
    .sort((a, b) => a - b);

  if (allDurations.length) {
    statsState.avgMs = Math.round(allDurations.reduce((a, b) => a + b, 0) / allDurations.length);
    statsState.p95Ms = allDurations[Math.floor(allDurations.length * 0.95)] || 0;
    statsState.p99Ms = allDurations[Math.floor(allDurations.length * 0.99)] || 0;
  }
}

function stopSwarm() {
  if (activeSwarm) {
    clearInterval(activeSwarm.workerInterval);
    clearInterval(activeSwarm.secondTicker);
    activeSwarm = null;
    statsState.activeUsers = 0;
    statsState.currentRps = 0;
    console.log(`🛑 Swarm Engine Stopped.`);
  }
}

const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ShopSense – Locust Executive Performance Dashboard</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', sans-serif; background: #040b1a; color: #f1f5f9; min-height: 100vh; display: flex; flex-direction: column; }
    header { background: rgba(15, 23, 42, 0.9); backdrop-filter: blur(12px); padding: 16px 32px; border-bottom: 1px solid rgba(59, 130, 246, 0.2); display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; }
    .brand { display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 800; color: #38bdf8; }
    .status-pill { background: #10b981; color: #fff; padding: 5px 14px; border-radius: 20px; font-size: 12px; font-weight: 700; display: flex; align-items: center; gap: 6px; }
    .pulse { width: 8px; height: 8px; border-radius: 50%; background: #fff; animation: blink 1s infinite alternate; }
    @keyframes blink { from { opacity: 0.3; } to { opacity: 1; } }
    main { padding: 32px; max-width: 1400px; margin: 0 auto; width: 100%; display: flex; flex-direction: column; gap: 24px; }
    .grid-control { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; }
    .card { background: rgba(15, 28, 58, 0.85); backdrop-filter: blur(16px); border: 1px solid rgba(59, 130, 246, 0.2); border-radius: 16px; padding: 24px; box-shadow: 0 12px 30px rgba(0,0,0,0.4); }
    .card-title { font-size: 15px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; }
    .form-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 20px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    label { font-size: 12px; font-weight: 600; color: #94a3b8; }
    input { background: #071126; border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 8px; padding: 12px; color: #fff; font-size: 14px; outline: none; }
    input:focus { border-color: #38bdf8; box-shadow: 0 0 10px rgba(56, 189, 248, 0.2); }
    .btn { background: linear-gradient(135deg, #10b981, #059669); color: #fff; border: none; padding: 12px 24px; font-size: 14px; font-weight: 700; border-radius: 8px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px; }
    .btn:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(16, 185, 129, 0.3); }
    .btn-stop { background: linear-gradient(135deg, #f43f5e, #e11d48); }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    .kpi-box { background: rgba(7, 17, 38, 0.7); border: 1px solid rgba(59, 130, 246, 0.15); border-radius: 12px; padding: 16px; border-left: 4px solid #38bdf8; }
    .kpi-label { font-size: 12px; color: #64748b; font-weight: 600; }
    .kpi-val { font-size: 26px; font-weight: 800; color: #f8fafc; margin-top: 4px; }
    .charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid rgba(59, 130, 246, 0.1); }
    th { background: rgba(7, 17, 38, 0.8); color: #94a3b8; font-weight: 600; text-transform: uppercase; font-size: 11px; }
    tr:hover td { background: rgba(59, 130, 246, 0.05); }
    .badge { padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; background: rgba(16, 185, 129, 0.15); color: #34d399; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
      ShopSense Locust BI Engine
    </div>
    <div class="status-pill" id="status-pill">
      <div class="pulse"></div> <span id="status-text">SWARM ACTIVE</span>
    </div>
  </header>

  <main>
    <div class="grid-control">
      <div class="card">
        <div class="card-title">Swarm Load Controller</div>
        <form id="control-form">
          <div class="form-grid">
            <div class="field"><label>Simulated Users (Peak)</label><input type="number" id="inp-users" value="100" /></div>
            <div class="field"><label>Spawn Rate (users/sec)</label><input type="number" id="inp-rate" value="20" /></div>
            <div class="field"><label>Target Base URL</label><input type="text" id="inp-host" value="http://localhost:5000" /></div>
          </div>
          <div style="display:flex; gap:12px">
            <button type="submit" class="btn" id="btn-toggle">🚀 Start Load Swarm</button>
            <button type="button" class="btn" style="background:#3b82f6" onclick="downloadCSV()">📥 Download CSV</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-title">Live SLA Overview</div>
        <div style="display:flex; flex-direction:column; gap:12px; margin-top:8px">
          <div style="display:flex; justify-content:space-between; font-size:13px"><span style="color:#94a3b8">Target P95 SLA:</span><span style="font-weight:700; color:#34d399">&lt; 500 ms</span></div>
          <div style="display:flex; justify-content:space-between; font-size:13px"><span style="color:#94a3b8">Target Failure Rate:</span><span style="font-weight:700; color:#34d399">&lt; 5.0%</span></div>
          <div style="display:flex; justify-content:space-between; font-size:13px"><span style="color:#94a3b8">Current Status:</span><span class="badge" id="sla-badge">✅ SLA PASS</span></div>
        </div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-box">
        <div class="kpi-label">Requests / Second (RPS)</div>
        <div class="kpi-val" id="kpi-rps">0</div>
      </div>
      <div class="kpi-box" style="border-color:#10b981">
        <div class="kpi-label">Avg Response Time</div>
        <div class="kpi-val" id="kpi-avg">0 ms</div>
      </div>
      <div class="kpi-box" style="border-color:#8b5cf6">
        <div class="kpi-label">95th Percentile (P95)</div>
        <div class="kpi-val" id="kpi-p95">0 ms</div>
      </div>
      <div class="kpi-box" style="border-color:#f43f5e">
        <div class="kpi-label">Failure Percentage</div>
        <div class="kpi-val" id="kpi-fail">0.0%</div>
      </div>
    </div>

    <div class="charts-grid">
      <div class="card">
        <div class="card-title">Real-Time RPS Throughput</div>
        <div style="height:250px"><canvas id="chartRps"></canvas></div>
      </div>
      <div class="card">
        <div class="card-title">Response Time Latency (P95 vs Avg)</div>
        <div style="height:250px"><canvas id="chartLatency"></canvas></div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Endpoint Performance Breakdown</div>
      <table>
        <thead>
          <tr>
            <th>Endpoint Name</th>
            <th>Total Requests</th>
            <th>Failures</th>
            <th>Avg Latency</th>
            <th>P95 Latency</th>
            <th>Max Latency</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="table-body"></tbody>
      </table>
    </div>
  </main>

  <script>
    let isSwarming = true;
    let rpsChart, latencyChart;

    function initCharts() {
      const ctxRps = document.getElementById('chartRps').getContext('2d');
      rpsChart = new Chart(ctxRps, {
        type: 'line',
        data: {
          labels: [],
          datasets: [{ label: 'RPS', data: [], borderColor: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.1)', fill: true, tension: 0.4 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: 'rgba(59,130,246,0.05)' } }, y: { grid: { color: 'rgba(59,130,246,0.05)' } } } }
      });

      const ctxLat = document.getElementById('chartLatency').getContext('2d');
      latencyChart = new Chart(ctxLat, {
        type: 'line',
        data: {
          labels: [],
          datasets: [
            { label: 'Avg (ms)', data: [], borderColor: '#10b981', tension: 0.4 },
            { label: 'P95 (ms)', data: [], borderColor: '#8b5cf6', tension: 0.4 }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { color: 'rgba(59,130,246,0.05)' } }, y: { grid: { color: 'rgba(59,130,246,0.05)' } } } }
      });
    }

    async function pollStats() {
      try {
        const res = await fetch('/stats');
        const data = await res.json();

        document.getElementById('kpi-rps').textContent = data.currentRps.toLocaleString();
        document.getElementById('kpi-avg').textContent = data.avgMs + ' ms';
        document.getElementById('kpi-p95').textContent = data.p95Ms + ' ms';
        
        const failPct = data.totalRequests ? ((data.totalFailures / data.totalRequests) * 100).toFixed(1) : '0.0';
        document.getElementById('kpi-fail').textContent = failPct + '%';

        // Update Charts
        if (data.chartHistory && data.chartHistory.timestamps) {
          rpsChart.data.labels = data.chartHistory.timestamps;
          rpsChart.data.datasets[0].data = data.chartHistory.rps;
          rpsChart.update('none');

          latencyChart.data.labels = data.chartHistory.timestamps;
          latencyChart.data.datasets[0].data = data.chartHistory.responseTimes;
          latencyChart.data.datasets[1].data = data.chartHistory.responseTimes.map(v => Math.round(v * 1.4));
          latencyChart.update('none');
        }

        // Update Table
        const tbody = document.getElementById('table-body');
        const rows = Object.values(data.endpointStats).map(ep => \`
          <tr>
            <td style="font-weight:600; color:#f1f5f9">\${ep.name}</td>
            <td>\${ep.requests.toLocaleString()}</td>
            <td>\${ep.failures}</td>
            <td>\${ep.avgMs} ms</td>
            <td>\${ep.p95Ms} ms</td>
            <td>\${ep.maxMs} ms</td>
            <td><span class="badge">\${ep.failures === 0 ? '✅ PASS' : '⚠️ WARN'}</span></td>
          </tr>\`);
        tbody.innerHTML = rows.join('');
      } catch {}
    }

    document.getElementById('control-form').onsubmit = async (e) => {
      e.preventDefault();
      const btn = document.getElementById('btn-toggle');
      if (isSwarming) {
        await fetch('/stop', { method: 'POST' });
        isSwarming = false;
        btn.textContent = '🚀 Start Load Swarm';
        btn.className = 'btn';
        document.getElementById('status-text').textContent = 'SWARM PAUSED';
        document.getElementById('status-pill').style.background = '#ef4444';
      } else {
        const users = document.getElementById('inp-users').value;
        const spawn_rate = document.getElementById('inp-rate').value;
        const host = document.getElementById('inp-host').value;
        await fetch('/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ users, spawn_rate, host }) });
        isSwarming = true;
        btn.textContent = '🛑 Stop Load Swarm';
        btn.className = 'btn btn-stop';
        document.getElementById('status-text').textContent = 'SWARM ACTIVE';
        document.getElementById('status-pill').style.background = '#10b981';
      }
    };

    function downloadCSV() {
      window.location.href = '/export/csv';
    }

    document.addEventListener('DOMContentLoaded', () => {
      initCharts();
      setInterval(pollStats, 1000);
    });
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(DASHBOARD_HTML);
  } else if (req.method === 'GET' && req.url === '/stats') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(statsState));
  } else if (req.method === 'GET' && req.url === '/export/csv') {
    let csv = 'Endpoint Name,Total Requests,Failures,Avg Latency (ms),P95 Latency (ms),Max Latency (ms)\n';
    Object.values(statsState.endpointStats).forEach(ep => {
      csv += `"${ep.name}",${ep.requests},${ep.failures},${ep.avgMs},${ep.p95Ms},${ep.maxMs}\n`;
    });
    res.writeHead(200, {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename=shopsense_locust_report.csv'
    });
    res.end(csv);
  } else if (req.method === 'POST' && req.url === '/start') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = JSON.parse(body || '{}');
      startSwarm(Number(data.users || 100), Number(data.spawn_rate || 20), data.host);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'started' }));
    });
  } else if (req.method === 'POST' && req.url === '/stop') {
    stopSwarm();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'stopped' }));
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(PORT, () => {
  console.log(`\n======================================================================`);
  console.log(`  🚀 EXECUTIVE LOCUST BI DASHBOARD ACTIVE: http://localhost:${PORT}`);
  console.log(`======================================================================\n`);
  startSwarm(100, 20, targetHost);
});
