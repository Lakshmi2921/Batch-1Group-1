import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStart, fetchDashboardSuccess, actionFailure } from '../../store/slices/analyticsSlice';
import api from '../../api/axios';
import KPICard from '../../components/common/KPICard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import RevenueLineChart from '../../components/charts/RevenueLineChart';
import SalesBarChart from '../../components/charts/SalesBarChart';
import { ShoppingBag, TrendingUp, DollarSign, Package, CreditCard, RefreshCw } from 'lucide-react';

const VendorDashboard = () => {
  const dispatch = useDispatch();
  const { kpis, recentOrders, loading } = useSelector((state) => state.analytics);
  const { user } = useSelector((state) => state.auth);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async () => {
    dispatch(fetchStart());
    try {
      const response = await api.get('/dashboard');
      dispatch(fetchDashboardSuccess(response.data.data));
    } catch (err) {
      dispatch(actionFailure(err.response?.data?.message || 'Error loading dashboard.'));
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      fetchDashboardData();
    } catch (err) {
      alert('Failed to update order status');
    }
  };

  if (loading && !kpis) {
    return (
      <div className="space-y-8 p-6">
        <LoadingSkeleton count={4} type="card" />
        <LoadingSkeleton count={2} type="chart" />
      </div>
    );
  }

  // Daily Chart mock lists
  const dailyLabels = ['Jul 11', 'Jul 12', 'Jul 13', 'Jul 14', 'Jul 15', 'Jul 16', 'Jul 17'];
  const dailyRev = [1200, 1500, 900, 2100, 2400, 1800, 2200];
  const dailyVol = [6, 9, 4, 11, 13, 10, 12];

  return (
    <div className="space-y-8 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight font-sans">
            Storefront Manager: {user?.businessName || 'My Store'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Track store sales performance and customer order fulfillments.</p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/20 hover:bg-white/10 text-xs font-semibold tracking-wide transition active:scale-95 shadow"
        >
          <RefreshCw size={14} />
          Refresh Dashboard
        </button>
      </div>

      {/* KPIs grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Store Sales Revenue"
          value={kpis?.revenue || 12100}
          change={14.8}
          icon={<DollarSign size={20} />}
        />
        <KPICard
          title="Fulfillment Orders"
          value={kpis?.orders || 65}
          suffix=""
          change={10.2}
          icon={<ShoppingBag size={20} />}
        />
        <KPICard
          title="Total Store Products"
          value={kpis?.products || 18}
          suffix=""
          change={2.0}
          icon={<Package size={20} />}
        />
        <KPICard
          title="Low Stock Items Alerts"
          value={kpis?.lowStock || 2}
          suffix=""
          change={-25.0}
          icon={<TrendingUp size={20} />}
        />
      </div>

      {/* Analytics Visuals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 lg:col-span-2">
          <h3 className="text-lg font-bold mb-6 font-sans">Store Revenue Charts</h3>
          <div className="h-80">
            <RevenueLineChart labels={dailyLabels} data={dailyRev} />
          </div>
        </div>

        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10">
          <h3 className="text-lg font-bold mb-6 font-sans">Daily Orders Distribution</h3>
          <div className="h-80">
            <SalesBarChart labels={dailyLabels} data={dailyVol} />
          </div>
        </div>
      </div>

      {/* Fulfillments order processing list */}
      <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 overflow-x-auto">
        <h3 className="text-lg font-bold mb-6 font-sans flex items-center gap-2">
          <CreditCard size={18} className="text-teal-500" />
          Fulfillment Orders Queue
        </h3>

        {(recentOrders || []).length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm font-medium">
            No incoming order checkout transactions recorded yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-300 dark:border-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Order Number</th>
                <th className="py-3 px-4">Customer Details</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Fulfillment Status</th>
                <th className="py-3 px-4 text-right">Operational Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order._id} className="border-b border-slate-200 dark:border-slate-800/40 hover:bg-white/5 transition">
                  <td className="py-4 px-4 font-bold">{order.orderNumber}</td>
                  <td className="py-4 px-4">
                    <p className="font-semibold">{order.customer?.name}</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">{order.customer?.email}</p>
                  </td>
                  <td className="py-4 px-4 font-bold text-teal-500">${order.total.toFixed(2)}</td>
                  <td className="py-4 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wide ${
                      order.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-400' :
                      order.status === 'cancelled' ? 'bg-rose-500/10 text-rose-400' :
                      'bg-amber-500/10 text-amber-400'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    {order.status === 'pending' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, 'processing')}
                        className="px-2.5 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-white font-bold text-[10px] transition shadow uppercase"
                      >
                        Fulfill
                      </button>
                    )}
                    {order.status === 'processing' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, 'shipped')}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-[10px] transition shadow uppercase"
                      >
                        Ship
                      </button>
                    )}
                    {order.status === 'shipped' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, 'delivered')}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] transition shadow uppercase"
                      >
                        Deliver
                      </button>
                    )}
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

export default VendorDashboard;
