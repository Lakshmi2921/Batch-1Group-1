import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import ForecastGraph from '../../components/charts/ForecastGraph';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { Sparkles, Brain, Cpu, RefreshCw, BarChart2, AlertCircle, CheckCircle } from 'lucide-react';

const ForecastDashboard = () => {
  const [forecasts, setForecasts] = useState([]);
  const [summaryMetrics, setSummaryMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [runningModel, setRunningModel] = useState(false);
  const [error, setError] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const fetchForecastData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/forecast');
      const data = res.data.data;
      const list = data.forecasts || [];
      setForecasts(list);

      if (list.length > 0) {
        const avgConfidence = list.reduce((s, f) => s + (f.confidenceScore || f.confidenceLevel || 0), 0) / list.length;
        const avgAccuracy = list.reduce((s, f) => s + (f.forecastAccuracy || 0), 0) / list.length;
        setSummaryMetrics({
          accuracy: avgAccuracy > 0 ? `${avgAccuracy.toFixed(1)}%` : 'Calculated after sales cycle',
          confidenceScore: `${(avgConfidence > 1 ? avgConfidence : avgConfidence * 100).toFixed(1)}%`,
          totalPredictions: list.length,
          model: 'Weighted Moving Avg + Linear Reg + Seasonal',
        });
      } else {
        setSummaryMetrics(null);
      }
    } catch (err) {
      if (!err.response) {
        setError('ShopSense ML forecasting service is unavailable.');
      } else {
        setError(err.response.data?.message || 'Failed to load inventory forecasts.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecastData();
  }, []);

  const handleRunAIModel = async () => {
    setRunningModel(true);
    setStatusMessage(null);
    try {
      const res = await api.post('/forecast/batch', { forecastDays: 30 });
      setStatusMessage(res.data.message || 'Inventory forecasting completed successfully.');
      fetchForecastData();
    } catch (err) {
      if (!err.response) {
        alert('ShopSense ML forecasting service is unavailable.');
      } else {
        alert(err.response.data?.message || 'Forecast execution failed.');
      }
    } finally {
      setRunningModel(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton count={2} type="chart" />
      </div>
    );
  }

  // Chart data from actual forecasts or empty
  const labels = forecasts.length > 0
    ? forecasts.slice(0, 6).map((_, i) => `Period ${i + 1}`)
    : ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'];

  const historical = forecasts.length > 0
    ? forecasts.slice(0, 6).map(f => f.currentStock || 0)
    : [];

  const predicted = forecasts.length > 0
    ? forecasts.slice(0, 6).map(f => f.forecastedDemand || f.predictedStock || 0)
    : [];

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight font-sans flex items-center gap-2">
            <Brain className="text-teal-500 animate-pulse" size={30} />
            AI Demand &amp; Inventory Forecasting
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Real ML forecasting engine: Moving Average, Linear Regression, and Seasonal Decomposition.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchForecastData}
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 transition"
            title="Refresh Data"
          >
            <RefreshCw size={16} />
          </button>
          <button
            onClick={handleRunAIModel}
            disabled={runningModel}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-600 hover:to-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider shadow hover:shadow-teal-500/20 active:scale-95 transition disabled:opacity-50"
          >
            <Cpu size={16} />
            {runningModel ? 'Executing ML Models...' : 'Run Forecast Engine'}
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

      {/* Main Forecast Chart */}
      <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 shadow">
        <h3 className="text-lg font-bold mb-6 font-sans">Predicted Stock Demand Trends</h3>
        {forecasts.length === 0 ? (
          <div className="py-20 text-center text-slate-400 text-sm">
            <Brain size={36} className="mx-auto mb-3 opacity-40 text-teal-400" />
            <p className="font-semibold">Insufficient Historical Data / No Active Forecasts</p>
            <p className="text-xs text-slate-500 mt-1">Click "Run Forecast Engine" to process catalog products with the ML model.</p>
          </div>
        ) : (
          <div className="h-80">
            <ForecastGraph labels={labels} historicalData={historical} forecastData={predicted} />
          </div>
        )}
      </div>

      {/* Metrics & Forecast Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* ML Validation Card */}
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 space-y-4">
          <h4 className="text-sm font-bold uppercase tracking-wider text-teal-400 flex items-center gap-2">
            <Sparkles size={16} />
            Model Performance Validation
          </h4>
          {summaryMetrics ? (
            <div className="space-y-3 text-xs">
              <div className="flex justify-between border-b border-slate-700 pb-2">
                <span className="text-slate-400 font-medium">Model Architecture</span>
                <span className="font-bold text-slate-200 text-right max-w-[140px] leading-tight">{summaryMetrics.model}</span>
              </div>
              <div className="flex justify-between border-b border-slate-700 pb-2">
                <span className="text-slate-400 font-medium">Active Forecast Count</span>
                <span className="font-bold text-teal-400">{summaryMetrics.totalPredictions}</span>
              </div>
              <div className="flex justify-between border-b border-slate-700 pb-2">
                <span className="text-slate-400 font-medium">Forecast Accuracy</span>
                <span className="font-extrabold text-teal-400">{summaryMetrics.accuracy}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Average Confidence</span>
                <span className="font-extrabold text-indigo-400">{summaryMetrics.confidenceScore}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-4 text-center">Run forecasting engine to see performance metrics.</p>
          )}
        </div>

        {/* Prediction Table */}
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 lg:col-span-2 overflow-x-auto">
          <h4 className="text-sm font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2 mb-4">
            <BarChart2 size={16} />
            Inventory Forecast Results
          </h4>

          {forecasts.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              No forecast records found.
            </div>
          ) : (
            <table className="w-full text-left text-[11px] border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase">
                  <th className="py-2">Item</th>
                  <th className="py-2">Current Stock</th>
                  <th className="py-2">Predicted Demand</th>
                  <th className="py-2">Reorder Point</th>
                  <th className="py-2">Risk Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {forecasts.slice(0, 10).map((f) => (
                  <tr key={f._id || f.productId} className="font-medium hover:bg-white/5 transition">
                    <td className="py-3 font-bold text-slate-200">{f.product?.name || f.product?.sku || 'Product'}</td>
                    <td className="py-3 text-slate-300">{f.currentStock ?? '—'} units</td>
                    <td className="py-3 font-bold text-teal-400">{f.forecastedDemand ?? f.predictedStock ?? '—'} units</td>
                    <td className="py-3 text-slate-300">{f.reorderPoint ?? '—'} units</td>
                    <td className="py-3">
                      {f.isUnderstock ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/20 text-rose-400">Low Stock Risk</span>
                      ) : f.isOverstock ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-400">Overstock Risk</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-400">Healthy</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForecastDashboard;
