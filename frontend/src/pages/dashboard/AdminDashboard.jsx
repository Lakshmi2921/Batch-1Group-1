import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStart, fetchDashboardSuccess, actionFailure } from '../../store/slices/analyticsSlice';
import api from '../../api/axios';
import KPICard from '../../components/common/KPICard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import RevenueLineChart from '../../components/charts/RevenueLineChart';
import SalesBarChart from '../../components/charts/SalesBarChart';
import PieChart from '../../components/charts/PieChart';
import HeatMap from '../../components/charts/HeatMap';
import { Users, ShoppingCart, DollarSign, Database, TrendingUp, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { kpis, recentOrders, loading } = useSelector((state) => state.analytics);
  const [vendorsList, setVendorsList] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async () => {
    dispatch(fetchStart());
    try {
      const response = await api.get('/dashboard');
      dispatch(fetchDashboardSuccess(response.data.data));

      // Fetch pending approval vendors list
      const vendorsRes = await api.get('/vendors?status=pending');
      setVendorsList(vendorsRes.data.data.vendors);
    } catch (err) {
      dispatch(actionFailure(err.response?.data?.message || 'Error loading dashboard.'));
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApproveVendor = async (id) => {
    try {
      await api.put(`/vendors/${id}/approve`);
      // Refresh
      fetchDashboardData();
    } catch (err) {
      alert('Approval action failed');
    }
  };

  if (loading && !kpis) {
    return (
      <div className="space-y-8 p-6">
        <div className="flex justify-between items-center">
          <div className="h-8 w-48 bg-slate-300 dark:bg-slate-700 rounded animate-pulse"></div>
        </div>
        <LoadingSkeleton count={4} type="card" />
        <LoadingSkeleton count={2} type="chart" />
      </div>
    );
  }

  // Aggregate mock chart metrics from historical orders
  const dailyLabels = ['Jul 11', 'Jul 12', 'Jul 13', 'Jul 14', 'Jul 15', 'Jul 16', 'Jul 17'];
  const dailyRevenue = [2500, 3100, 1800, 4200, 5100, 3900, 4800];
  const dailyVolume = [12, 18, 9, 22, 29, 21, 26];

  const categoryLabels = ['Electronics', 'Fashion', 'Home & Kitchen'];
  const categoryRevenue = [43500, 18500, 12000];

  return (
    <div className="space-y-8 p-6">
      {/* Header banner */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight font-sans">Control Tower</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Cross-vendor metrics and administrative action logs.</p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/20 hover:bg-white/10 text-xs font-semibold tracking-wide transition active:scale-95 shadow"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          Refresh Stats
        </button>
      </div>

      {/* KPI stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Marketplace Revenue (GMV)"
          value={kpis?.revenue || 68450}
          change={12.4}
          icon={<DollarSign size={20} />}
        />
        <KPICard
          title="Total Orders Count"
          value={kpis?.orders || 1240}
          suffix=""
          change={8.2}
          icon={<ShoppingCart size={20} />}
        />
        <KPICard
          title="Active Sellers Partners"
          value={kpis?.activeVendors || 14}
          suffix=""
          change={15.0}
          icon={<Users size={20} />}
        />
        <KPICard
          title="Warehouse Low Stock Alerts"
          value={kpis?.lowStock || 4}
          suffix=""
          change={-2.4}
          icon={<Database size={20} />}
        />
      </div>

      {/* Visual Analytics graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 lg:col-span-2">
          <h3 className="text-lg font-bold mb-6 font-sans">Marketplace Revenue Curve</h3>
          <div className="h-80">
            <RevenueLineChart labels={dailyLabels} data={dailyRevenue} />
          </div>
        </div>

        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10">
          <h3 className="text-lg font-bold mb-6 font-sans">Category Share Breakdown</h3>
          <div className="h-80">
            <PieChart labels={categoryLabels} data={categoryRevenue} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10">
          <h3 className="text-lg font-bold mb-6 font-sans">Orders Volume Activity</h3>
          <div className="h-80">
            <SalesBarChart labels={dailyLabels} data={dailyVolume} />
          </div>
        </div>

        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 lg:col-span-2">
          <h3 className="text-lg font-bold mb-6 font-sans">Marketplace Traffic HeatMap</h3>
          <div className="h-80">
            <HeatMap />
          </div>
        </div>
      </div>

      {/* Admin Approvals & Vendor Management Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 xl:col-span-2 overflow-x-auto">
          <h3 className="text-lg font-bold mb-6 font-sans flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" />
            Pending Vendor Applications
          </h3>

          {vendorsList.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm font-medium">
              No pending vendor registration applications at this time.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-300 dark:border-slate-800 text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Business / Trade Name</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendorsList.map((v) => (
                  <tr key={v._id} className="border-b border-slate-200 dark:border-slate-800/40 hover:bg-white/5 transition">
                    <td className="py-4 px-4 font-semibold">{v.name}</td>
                    <td className="py-4 px-4 text-slate-400">{v.businessName}</td>
                    <td className="py-4 px-4 text-slate-400">{v.phone}</td>
                    <td className="py-4 px-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handleApproveVendor(v._id)}
                        className="px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-white font-bold text-[10px] uppercase transition shadow"
                      >
                        Approve
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Audit / Orders logs */}
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10">
          <h3 className="text-lg font-bold mb-6 font-sans">Recent Transactions</h3>
          <div className="space-y-4">
            {(recentOrders || []).slice(0, 4).map((order) => (
              <div key={order._id} className="flex justify-between items-center text-xs p-3 rounded-xl hover:bg-white/5 border border-white/5">
                <div>
                  <p className="font-bold">{order.orderNumber}</p>
                  <p className="text-slate-400 mt-1">{order.customer?.name || 'Guest'}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-teal-500">${order.total.toFixed(2)}</p>
                  <span className="text-[10px] uppercase font-bold text-emerald-400 mt-0.5 block">{order.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
