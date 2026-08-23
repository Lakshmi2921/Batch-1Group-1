import React, { useEffect, useState, useRef } from 'react';
import api from '../../api/axios';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import RevenueLineChart from '../../components/charts/RevenueLineChart';
import PieChart from '../../components/charts/PieChart';
import SalesBarChart from '../../components/charts/SalesBarChart';
import {
  Award, DollarSign, ShoppingCart, Users, TrendingUp, Download,
  Bell, Activity, Send, AlertCircle, CheckCircle, Database, Cpu, RefreshCw,
} from 'lucide-react';

// ── Helper ─────────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, color = 'text-indigo-400' }) => (
  <div className="glass p-5 rounded-2xl border border-white/10 text-center">
    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
    <p className={`text-2xl font-black mt-1 ${color}`}>{value}</p>
    {sub && <span className="text-xs text-slate-400 font-medium">{sub}</span>}
  </div>
);

const BusinessIntelligence = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('summary');

  // Real data states
  const [summary, setSummary] = useState(null);
  const [vendorBenchmarks, setVendorBenchmarks] = useState([]);
  const [mlModels, setMlModels] = useState([]);
  const [growthData, setGrowthData] = useState([]);

  // BI Query Chat
  const [queryInput, setQueryInput] = useState('');
  const [queryLoading, setQueryLoading] = useState(false);
  const [queryResult, setQueryResult] = useState(null);
  const [queryError, setQueryError] = useState(null);
  const chatEndRef = useRef(null);

  // Load all BI data on mount
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryRes, benchmarkRes, mlRes] = await Promise.allSettled([
        api.get('/bi/summary'),
        api.get('/bi/vendor-benchmarks'),
        api.get('/bi/ml-models'),
      ]);

      if (summaryRes.status === 'fulfilled') {
        setSummary(summaryRes.value.data.data);
      }
      if (benchmarkRes.status === 'fulfilled') {
        setVendorBenchmarks(benchmarkRes.value.data.data.vendors || []);
      }
      if (mlRes.status === 'fulfilled') {
        setMlModels(mlRes.value.data.data.models || []);
      }

      // Also fetch growth analytics
      try {
        const growthRes = await api.get('/analytics/sales/growth?months=6');
        setGrowthData(growthRes.data.data?.monthly || []);
      } catch (_) {
        // Not critical — just won't show growth chart
      }
    } catch (err) {
      setError('Failed to load BI data. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleBIQuery = async (e) => {
    e.preventDefault();
    if (!queryInput.trim()) return;
    setQueryLoading(true);
    setQueryError(null);
    setQueryResult(null);
    try {
      const res = await api.post('/bi/query', { question: queryInput });
      setQueryResult(res.data.data);
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      if (!err.response) {
        setQueryError('ShopSense server is unavailable.');
      } else {
        setQueryError(err.response.data?.message || 'Query failed. Please try again.');
      }
    } finally {
      setQueryLoading(false);
    }
  };

  const handleExport = (format) => {
    if (!summary) return;
    const exportData = { summary, vendorBenchmarks, mlModels, exportedAt: new Date().toISOString() };
    let content, type;
    if (format === 'json') {
      content = JSON.stringify(exportData, null, 2);
      type = 'application/json';
    } else {
      content = `ShopSense BI Report\nExported: ${new Date().toLocaleString()}\n\n`
        + `GMV (30 days): $${(summary.summary?.gmv || 0).toFixed(2)}\n`
        + `Net Profit: $${(summary.summary?.netProfit || 0).toFixed(2)}\n`
        + `Total Orders: ${summary.orders?.total || 0}\n`
        + `Total Customers: ${summary.customers?.total || 0}\n`
        + `Active Vendors: ${summary.vendors?.active || 0}\n`
        + `MoM Growth: ${summary.summary?.momGrowth ?? 'N/A'}%\n`;
      type = 'text/plain';
    }
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shopsense_bi_report.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <LoadingSkeleton className="h-32 rounded-3xl" />
        <div className="grid grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => <LoadingSkeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
        <LoadingSkeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  const fmt = (n) => n != null ? `$${Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—';
  const pct = (n) => n != null ? `${n}%` : '—';
  const num = (n) => n != null ? Number(n).toLocaleString() : '—';

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">

      {/* Header */}
      <div className="glass rounded-3xl p-8 border border-white/20 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-400 font-semibold text-xs rounded-full uppercase tracking-wider">
              Live Analytics
            </span>
            <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 font-semibold text-xs rounded-full flex items-center gap-1">
              <Database size={10} /> Real Database Data
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Award className="text-indigo-400" size={32} />
            ShopSense BI &amp; Advanced Analytics
          </h1>
          <p className="text-slate-400 text-sm">
            All metrics are fetched live from the database — no hardcoded values.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={loadAllData}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm rounded-xl transition border border-white/10"
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            onClick={() => handleExport('csv')}
            disabled={!summary}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-medium text-sm rounded-xl transition border border-white/10"
          >
            <Download size={16} /> Export CSV
          </button>
          <button
            onClick={() => handleExport('json')}
            disabled={!summary}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-medium text-sm rounded-xl transition border border-white/10"
          >
            <Download size={16} /> Export JSON
          </button>
        </div>
      </div>

      {/* Global Error */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={loadAllData} className="ml-auto text-xs underline">Retry</button>
        </div>
      )}

      {/* KPI Cards — Real data from /api/bi/summary */}
      {summary ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard
            label="GMV (30 days)"
            value={fmt(summary.summary?.gmv)}
            sub={summary.summary?.momGrowth != null ? `${summary.summary.momGrowth > 0 ? '+' : ''}${summary.summary.momGrowth}% MoM` : 'No prior period'}
            color="text-indigo-400"
          />
          <StatCard
            label="Net Profit Margin"
            value={pct(summary.summary?.profitMargin)}
            sub={fmt(summary.summary?.netProfit) + ' net profit'}
            color="text-emerald-400"
          />
          <StatCard
            label="Total Orders"
            value={num(summary.orders?.total)}
            sub={`${summary.orders?.cancellationRate ?? 0}% cancellation`}
            color="text-blue-400"
          />
          <StatCard
            label="Forecast Accuracy"
            value={summary.forecastAccuracy != null ? `${summary.forecastAccuracy}%` : 'N/A'}
            sub={summary.forecastAccuracyNote}
            color="text-purple-400"
          />
          <StatCard
            label="Active Vendors"
            value={num(summary.vendors?.active)}
            sub={`of ${num(summary.vendors?.total)} total`}
            color="text-amber-400"
          />
        </div>
      ) : !error && (
        <div className="p-4 bg-slate-800/40 rounded-2xl text-slate-400 text-sm text-center">
          No analytics data available. Add sales records to see live metrics.
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-700 space-x-6 overflow-x-auto">
        {[
          { id: 'summary', label: '📊 Revenue Analysis' },
          { id: 'benchmarks', label: '🏆 Vendor Benchmarks' },
          { id: 'ml', label: '🤖 ML Model Status' },
          { id: 'query', label: '💬 BI Query' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 text-sm font-semibold border-b-2 whitespace-nowrap transition ${
              activeTab === tab.id
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Revenue Analysis */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          {growthData.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass rounded-3xl p-6 border border-white/10">
                <h3 className="text-lg font-bold mb-4">Monthly Revenue Trend</h3>
                <div className="h-64">
                  <RevenueLineChart data={growthData.map(d => d.revenue || 0)} />
                </div>
              </div>
              <div className="glass rounded-3xl p-6 border border-white/10">
                <h3 className="text-lg font-bold mb-4">Customer Overview</h3>
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between py-2 border-b border-slate-700">
                    <span className="text-slate-400">Total Customers</span>
                    <span className="font-bold">{num(summary?.customers?.total)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-700">
                    <span className="text-slate-400">Avg Lifetime Value</span>
                    <span className="font-bold text-emerald-400">{fmt(summary?.customers?.avgLifetimeValue)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-700">
                    <span className="text-slate-400">Avg Churn Probability</span>
                    <span className="font-bold text-amber-400">{summary?.customers?.avgChurnProbability != null ? `${(summary.customers.avgChurnProbability * 100).toFixed(1)}%` : '—'}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-400">Orders (Total)</span>
                    <span className="font-bold">{num(summary?.orders?.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass rounded-3xl p-10 border border-white/10 text-center text-slate-400">
              <Activity size={32} className="mx-auto mb-3 opacity-40" />
              <p className="text-sm">No revenue trend data available. Add sales records to see charts.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab: Vendor Benchmarks — Real data */}
      {activeTab === 'benchmarks' && (
        <div className="glass rounded-3xl p-6 border border-white/10 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold">Vendor Benchmark Ranking</h3>
              <p className="text-slate-400 text-xs mt-1">Ranked by actual sales revenue from database.</p>
            </div>
          </div>
          {vendorBenchmarks.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-xs uppercase">
                    <th className="p-3">Rank</th>
                    <th className="p-3">Business Name</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Revenue</th>
                    <th className="p-3">Profit</th>
                    <th className="p-3">Orders</th>
                    <th className="p-3">Units Sold</th>
                    <th className="p-3">Revenue Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {vendorBenchmarks.map(v => (
                    <tr key={v.vendorId} className="hover:bg-slate-800/40 transition">
                      <td className="p-3 font-bold text-slate-300">#{v.rank}</td>
                      <td className="p-3 font-semibold text-white">{v.businessName}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 text-xs rounded-full font-bold ${v.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-600/40 text-slate-400'}`}>
                          {v.status}
                        </span>
                      </td>
                      <td className="p-3 font-medium text-emerald-400">{fmt(v.totalRevenue)}</td>
                      <td className="p-3 text-slate-300">{fmt(v.totalProfit)}</td>
                      <td className="p-3 text-slate-300">{num(v.orderCount)}</td>
                      <td className="p-3 text-slate-300">{num(v.totalUnits)}</td>
                      <td className="p-3 font-bold text-indigo-400">{v.revenueShare}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400">
              <Database size={28} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">No vendor sales data yet. Create orders to see vendor benchmarks.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab: ML Model Status — Real from DB */}
      {activeTab === 'ml' && (
        <div className="glass rounded-3xl p-6 border border-white/10 space-y-6">
          <div>
            <h3 className="text-xl font-bold">ML Model Status</h3>
            <p className="text-slate-400 text-xs mt-1">
              Status is determined from actual database records — not hardcoded values.
            </p>
          </div>
          {mlModels.length > 0 ? (
            <div className="space-y-4">
              {mlModels.map(m => (
                <div key={m.name} className="p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <h4 className="font-bold text-white">{m.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{m.algorithm}</p>
                    </div>
                    <span className={`px-3 py-1 text-xs rounded-full font-bold ${m.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                      {m.status === 'active' ? '✅ Active' : '⚠ Not Run Yet'}
                    </span>
                  </div>
                  {m.lastRun && (
                    <p className="text-xs text-slate-500 mt-2">Last run: {new Date(m.lastRun).toLocaleString()}</p>
                  )}
                  {m.recordCount != null && (
                    <p className="text-xs text-slate-500">Records: {m.recordCount}</p>
                  )}
                  {m.note && (
                    <p className="text-xs text-amber-400 mt-2 bg-amber-500/10 rounded-lg px-3 py-1">{m.note}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400">
              <Cpu size={28} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">No ML models have run yet.</p>
              <p className="text-xs mt-1">Use the Inventory Intelligence module to run forecasting.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab: BI Query Chat */}
      {activeTab === 'query' && (
        <div className="glass rounded-3xl p-6 border border-white/10 space-y-6">
          <div>
            <h3 className="text-xl font-bold">Business Intelligence Query</h3>
            <p className="text-slate-400 text-xs mt-1">
              Ask business questions. Answers come from live database aggregations.
              No fake AI responses.
            </p>
          </div>

          {/* Example queries */}
          <div className="flex flex-wrap gap-2">
            {[
              'Which products are best sellers?',
              'What is our GMV this month?',
              'Which products are at stockout risk?',
              'How many customers are at churn risk?',
              'Who are our top vendors?',
              'Show me demand forecasts',
            ].map(q => (
              <button
                key={q}
                onClick={() => setQueryInput(q)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 rounded-lg border border-white/10 transition"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Query form */}
          <form onSubmit={handleBIQuery} className="flex gap-3">
            <input
              type="text"
              value={queryInput}
              onChange={e => setQueryInput(e.target.value)}
              placeholder="Ask a business question..."
              className="flex-1 px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
            />
            <button
              type="submit"
              disabled={queryLoading || !queryInput.trim()}
              className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold text-sm rounded-xl transition flex items-center gap-2"
            >
              <Send size={16} />
              {queryLoading ? 'Analyzing...' : 'Ask'}
            </button>
          </form>

          {/* Error */}
          {queryError && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm flex items-center gap-2">
              <AlertCircle size={16} /> {queryError}
            </div>
          )}

          {/* Result */}
          {queryResult && (
            <div className="p-5 bg-slate-800/50 rounded-2xl border border-white/10 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle size={20} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-white text-sm mb-1">{queryResult.answer}</p>
                  <p className="text-xs text-slate-500">
                    Engine: <span className="text-slate-400">{queryResult.engine}</span> |
                    Source: <span className="text-slate-400">{queryResult.dataSource}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{queryResult.engineNote}</p>
                </div>
              </div>

              {queryResult.recommendedAction && (
                <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs text-indigo-300">
                  💡 <strong>Recommended Action:</strong> {queryResult.recommendedAction}
                </div>
              )}

              {queryResult.metrics && Object.keys(queryResult.metrics).length > 0 && (
                <div className="bg-slate-900/40 rounded-xl p-3">
                  <p className="text-xs text-slate-400 mb-2 font-semibold uppercase">Raw Data</p>
                  <pre className="text-xs text-slate-300 overflow-auto max-h-48 whitespace-pre-wrap">
                    {JSON.stringify(queryResult.metrics, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      )}
    </div>
  );
};

export default BusinessIntelligence;
