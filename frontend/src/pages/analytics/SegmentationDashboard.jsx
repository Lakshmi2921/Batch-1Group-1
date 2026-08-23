import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import ClusterGraph from '../../components/charts/ClusterGraph';
import RadarChart from '../../components/charts/RadarChart';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { Users2, Cpu, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';

const SegmentationDashboard = () => {
  const [customers, setCustomers] = useState([]);
  const [segmentDist, setSegmentDist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clustering, setClustering] = useState(false);
  const [error, setError] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const fetchCustomerData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [custRes, segRes] = await Promise.allSettled([
        api.get('/customers/profile').catch(() => api.get('/admin/users')),
        api.get('/analytics/segmentation'),
      ]);

      if (custRes.status === 'fulfilled') {
        const data = custRes.value.data.data;
        setCustomers(data.customers || (data.user ? [data.user] : []));
      }

      if (segRes.status === 'fulfilled') {
        setSegmentDist(segRes.value.data.data.segments || []);
      }
    } catch (err) {
      if (!err.response) {
        setError('ShopSense analytics service is unavailable.');
      } else {
        setError(err.response.data?.message || 'Failed to load customer segmentation data.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerData();
  }, []);

  const handleRunClustering = async () => {
    setClustering(true);
    setStatusMessage(null);
    try {
      const res = await api.post('/analytics/segmentation/run');
      setStatusMessage(res.data.message || 'K-Means + DBSCAN segmentation completed successfully.');
      fetchCustomerData();
    } catch (err) {
      if (!err.response) {
        alert('ShopSense analytics service is unavailable.');
      } else {
        alert(err.response.data?.message || 'Segmentation model execution failed.');
      }
    } finally {
      setClustering(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton count={2} type="chart" />
      </div>
    );
  }

  const radarLabels = ['Recency', 'Frequency', 'Monetary Value', 'Retention Rate', 'Loyalty Score'];
  const premiumProfile = [85, 90, 88, 92, 95];

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight font-sans flex items-center gap-2">
            <Users2 className="text-indigo-500 animate-pulse" size={30} />
            Customer Intelligence &amp; Profiling
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Real K-Means (RFM features) &amp; DBSCAN churn detection algorithms.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCustomerData}
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 transition"
            title="Refresh"
          >
            <RefreshCw size={16} />
          </button>
          <button
            onClick={handleRunClustering}
            disabled={clustering}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-600 hover:to-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider shadow hover:shadow-teal-500/20 transition active:scale-95 disabled:opacity-50"
          >
            <Cpu size={16} />
            {clustering ? 'Running K-Means...' : 'Run AI Clustering'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {statusMessage && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center justify-between">
          <span className="flex items-center gap-2"><CheckCircle size={18} /> {statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="font-bold text-xs">✕</button>
        </div>
      )}

      {/* Main Clustering Scatter Plot & Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 lg:col-span-2 shadow">
          <h3 className="text-lg font-bold mb-6 font-sans">K-Means Customer Segment Distribution</h3>
          <div className="h-80">
            <ClusterGraph />
          </div>
        </div>

        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 shadow">
          <h3 className="text-lg font-bold mb-6 font-sans">Segment Behavior Profile</h3>
          <div className="h-80">
            <RadarChart labels={radarLabels} data={premiumProfile} label="RFM Loyalty Profile" />
          </div>
        </div>
      </div>

      {/* Customer Segment Breakdown */}
      {segmentDist.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {segmentDist.map(s => (
            <div key={s.segment} className="glass p-5 rounded-2xl border border-white/10 text-center">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{s.segment.replace('_', ' ')}</p>
              <p className="text-2xl font-black text-indigo-400 mt-1">{s.count}</p>
              <span className="text-xs text-slate-400 font-medium">{s.percentage}% of total</span>
            </div>
          ))}
        </div>
      )}

      {/* Customer Registry */}
      <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 overflow-x-auto shadow">
        <h3 className="text-lg font-bold mb-6 font-sans">Customer RFM Profiling Registry</h3>
        {customers.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No customer profiles found. Register customers to see RFM profiles.
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-300 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Segment Profile</th>
                <th className="py-3 px-4">Lifetime Value</th>
                <th className="py-3 px-4">Churn Risk</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c._id || c.id} className="border-b border-slate-200 dark:border-slate-800/40 hover:bg-white/5 transition">
                  <td className="py-4 px-4">
                    <p className="font-bold text-slate-200">{c.name}</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">{c.email}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wide ${
                      c.segment === 'premium' ? 'bg-emerald-500/10 text-emerald-400' :
                      c.segment === 'churn_risk' ? 'bg-rose-500/10 text-rose-400' :
                      'bg-indigo-500/10 text-indigo-400'
                    }`}>
                      {(c.segment || 'New Customer').replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-bold text-teal-400">${(c.lifetimeValue || 0).toFixed(2)}</td>
                  <td className="py-4 px-4 text-slate-400 font-bold">
                    {c.churnProbability != null ? `${Math.round(c.churnProbability * 100)}%` : 'Low Risk'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default SegmentationDashboard;
