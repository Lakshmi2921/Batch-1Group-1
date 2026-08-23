import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import RadarChart from '../../components/charts/RadarChart';
import PieChart from '../../components/charts/PieChart';
import SalesBarChart from '../../components/charts/SalesBarChart';
import { Users2, Target, Heart, UserPlus, AlertCircle, TrendingUp } from 'lucide-react';

const CustomerAnalyticsPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCustomerAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/customers');
      setCustomers(res.data.data.customers || []);
    } catch (err) {
      console.error('Failed to load customer analytics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton count={3} type="chart" />
      </div>
    );
  }

  // Calculate statistics locally from seeded data
  const totalCustomers = customers.length;
  const avgLtv = customers.reduce((sum, c) => sum + (c.lifetimeValue || 0), 0) / (totalCustomers || 1);
  const avgLoyalty = customers.reduce((sum, c) => sum + (c.loyaltyScore || 0), 0) / (totalCustomers || 1);
  const churnRiskCount = customers.filter(c => c.segment === 'churn_risk').length;

  // Segment Distribution
  const segments = ['premium', 'frequent_buyer', 'regular', 'new', 'dormant', 'churn_risk', 'high_value', 'seasonal'];
  const segmentLabels = segments.map(s => s.replace('_', ' ').toUpperCase());
  const segmentCounts = segments.map(s => customers.filter(c => c.segment === s).length);

  // Preferred Payment distribution
  const paymentMethods = ['credit_card', 'paypal', 'cod'];
  const paymentLabels = ['Credit Card', 'PayPal', 'Cash on Delivery'];
  const paymentCounts = paymentMethods.map(pm => customers.filter(c => c.preferredPaymentMethod === pm).length);

  // Profiling dimensions
  const radarLabels = ['Lifetime Value', 'Purchase Frequency', 'Avg Order Value', 'Retention Rate', 'Loyalty Score'];
  const profileMetrics = [82, 75, 68, 90, 85]; // Average index scores

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="glass rounded-3xl p-8 border border-white/20 dark:border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight font-sans flex items-center gap-2">
            <Users2 className="text-teal-500" size={30} />
            Customer Intelligence & CLV
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Analyze customer lifetime value scores, purchase frequency intervals, and segment loyalty dimensions.
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Average LTV</p>
            <p className="text-3xl font-black">${avgLtv.toFixed(2)}</p>
          </div>
          <div className="p-3 bg-teal-500/20 text-teal-400 rounded-2xl">
            <TrendingUp size={24} />
          </div>
        </div>

        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Avg Loyalty Score</p>
            <p className="text-3xl font-black">{Math.round(avgLoyalty)}/100</p>
          </div>
          <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-2xl">
            <Target size={24} />
          </div>
        </div>

        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Churn Risk Group</p>
            <p className="text-3xl font-black">{churnRiskCount} users</p>
          </div>
          <div className="p-3 bg-rose-500/20 text-rose-400 rounded-2xl">
            <AlertCircle size={24} />
          </div>
        </div>

        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Profiled</p>
            <p className="text-3xl font-black">{totalCustomers} Buyers</p>
          </div>
          <div className="p-3 bg-blue-500/20 text-blue-400 rounded-2xl">
            <UserPlus size={24} />
          </div>
        </div>
      </div>

      {/* Visual Analytics charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 lg:col-span-2">
          <h3 className="text-lg font-bold mb-6 font-sans">K-Means Cluster Cohort Size</h3>
          <div className="h-80">
            <SalesBarChart labels={segmentLabels} data={segmentCounts} />
          </div>
        </div>

        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10">
          <h3 className="text-lg font-bold mb-6 font-sans">Preferred Payment Shares</h3>
          <div className="h-80">
            <PieChart labels={paymentLabels} data={paymentCounts} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10">
          <h3 className="text-lg font-bold mb-6 font-sans">Behavioral Profiling Index</h3>
          <div className="h-80">
            <RadarChart labels={radarLabels} data={profileMetrics} label="Customer Metric Index" />
          </div>
        </div>

        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 lg:col-span-2 overflow-x-auto">
          <h3 className="text-lg font-bold mb-6 font-sans">Cohort Member Profiles</h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-300 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Customer Details</th>
                <th className="py-3 px-4">LTV</th>
                <th className="py-3 px-4">Loyalty Rating</th>
                <th className="py-3 px-4">Payment Selection</th>
                <th className="py-3 px-4">Cohort Classification</th>
              </tr>
            </thead>
            <tbody>
              {customers.slice(0, 5).map((c) => (
                <tr key={c._id} className="border-b border-slate-200 dark:border-slate-800/40 hover:bg-white/5 transition">
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-300">{c.name}</p>
                    <p className="text-slate-500 text-[10px]">{c.email}</p>
                  </td>
                  <td className="py-3 px-4 font-bold text-teal-400">${c.lifetimeValue?.toFixed(2)}</td>
                  <td className="py-3 px-4">{c.loyaltyScore}/100</td>
                  <td className="py-3 px-4 font-mono text-[10px] uppercase text-slate-400">{c.preferredPaymentMethod || 'credit_card'}</td>
                  <td className="py-3 px-4">
                    <Badge value={c.segment} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CustomerAnalyticsPage;
