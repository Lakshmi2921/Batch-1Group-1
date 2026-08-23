import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import { Search, ShoppingCart, RefreshCw, Eye, XOctagon, CreditCard } from 'lucide-react';

const OrdersPage = () => {
  const { userType } = useSelector((state) => state.auth);
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      let q = `/orders?page=${page}`;
      if (search) q += `&search=${search}`;
      if (status) q += `&status=${status}`;

      const res = await api.get(q);
      setOrders(res.data.data.orders || []);
      setPages(res.data.data.pagination?.pages || 1);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, status]);

  const handleOpenDetail = (order) => {
    setSelectedOrder(order);
    setDetailModalOpen(true);
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.put(`/orders/${id}/status`, { status: newStatus });
      fetchOrders();
      setDetailModalOpen(false);
    } catch (err) {
      alert('Failed to update order status');
    }
  };

  const handleCancelOrder = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await api.put(`/orders/${id}/status`, { status: 'cancelled' });
      fetchOrders();
      setDetailModalOpen(false);
    } catch (err) {
      alert('Cancellation failed');
    }
  };

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="glass rounded-3xl p-8 border border-white/20 dark:border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight font-sans">
            {userType === 'customer' ? 'My Order History' : 'Platform Transactions Queue'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Configure order fulfillment schedules, shipping details, and track transaction ledgers.
          </p>
        </div>

        <button onClick={fetchOrders} className="btn-secondary flex items-center gap-2">
          <RefreshCw size={14} />
          Refresh Orders
        </button>
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4 border border-white/20 dark:border-white/10 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchOrders()}
            placeholder="Search orders by number, buyer name..."
            className="w-full pl-11 pr-4 py-3 bg-slate-900/5 dark:bg-slate-900/50 border border-slate-300 dark:border-white/10 rounded-xl focus:border-teal-500 outline-none text-sm transition"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-3 bg-slate-900/5 dark:bg-slate-900/50 border border-slate-300 dark:border-white/10 rounded-xl text-xs font-semibold focus:border-teal-500 outline-none"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table list */}
      {loading ? (
        <div className="glass rounded-3xl p-6 border border-white/20 animate-pulse space-y-4">
          <div className="h-6 w-1/4 bg-slate-300 dark:bg-slate-800 rounded"></div>
          <div className="h-40 bg-slate-300 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 glass rounded-3xl border border-white/20 text-slate-500 text-sm font-medium">
          No order transaction logs found.
        </div>
      ) : (
        <div className="glass rounded-3xl border border-white/20 dark:border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-300 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider bg-white/5">
                  <th className="py-4 px-6">Order ID</th>
                  <th className="py-4 px-6">Customer / Vendor</th>
                  <th className="py-4 px-6">Purchase Items</th>
                  <th className="py-4 px-6">Total Amount</th>
                  <th className="py-4 px-6">Status Badge</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id} className="border-b border-slate-200 dark:border-slate-800/40 hover:bg-white/5 transition">
                    <td className="py-4 px-6 font-bold">{o.orderNumber}</td>
                    <td className="py-4 px-6">
                      <p className="font-semibold text-slate-300">{o.customer?.name || 'Customer'}</p>
                      <p className="text-slate-500 text-[10px]">{o.customer?.email}</p>
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      {o.items?.length || 0} items
                    </td>
                    <td className="py-4 px-6 font-extrabold text-teal-500">${o.total?.toFixed(2)}</td>
                    <td className="py-4 px-6">
                      <Badge value={o.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleOpenDetail(o)}
                        className="p-2 rounded-lg bg-teal-500/20 text-teal-400 hover:bg-teal-500 hover:text-white transition"
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination page={page} pages={pages} onPageChange={setPage} />

      {/* Order Details Modal */}
      <Modal isOpen={detailModalOpen} onClose={() => setDetailModalOpen(false)} title={`Fulfillment Details: ${selectedOrder?.orderNumber}`}>
        {selectedOrder && (
          <div className="space-y-6 text-xs font-semibold">
            {/* Products grid list inside order */}
            <div className="space-y-3">
              <span className="text-slate-400 uppercase tracking-wider text-[10px]">Ordered Items</span>
              <div className="space-y-2">
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                    <div>
                      <p className="font-bold text-sm">{item.product?.name || 'Product catalog'}</p>
                      <p className="text-slate-400 text-[10px] mt-0.5">Quantity: {item.quantity} x ${item.price?.toFixed(2)}</p>
                    </div>
                    <span className="font-bold text-teal-500">${(item.quantity * item.price)?.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <span className="text-slate-400 uppercase tracking-wider text-[10px]">Shipping Details</span>
              <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-slate-300 leading-relaxed font-medium">
                <p className="font-bold">{selectedOrder.shippingAddress?.name}</p>
                <p>{selectedOrder.shippingAddress?.street}</p>
                <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.zipCode}</p>
                <p className="mt-2 text-slate-500 text-[10px]">Contact Phone: {selectedOrder.shippingAddress?.phone}</p>
              </div>
            </div>

            {/* Total summary */}
            <div className="flex justify-between items-center py-3 border-y border-white/10">
              <span className="text-slate-400 uppercase tracking-wider">Payment Method</span>
              <span className="font-mono text-slate-300 uppercase flex items-center gap-1.5">
                <CreditCard size={14} className="text-indigo-400" />
                {selectedOrder.paymentMethod?.replace('_', ' ')}
              </span>
            </div>

            <div className="flex justify-between items-center py-1">
              <span className="text-base font-extrabold text-slate-400">Total Purchase</span>
              <span className="text-xl font-black text-teal-400">${selectedOrder.total?.toFixed(2)}</span>
            </div>

            {/* Actions for Vendor/Admin */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              {selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
                <button
                  type="button"
                  onClick={() => handleCancelOrder(selectedOrder._id)}
                  className="btn-danger flex items-center gap-2 text-xs"
                >
                  <XOctagon size={14} />
                  Cancel Order
                </button>
              )}

              {userType !== 'customer' && selectedOrder.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedOrder._id, 'processing')}
                  className="btn-primary"
                >
                  Fulfill Items
                </button>
              )}

              {userType !== 'customer' && selectedOrder.status === 'processing' && (
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedOrder._id, 'shipped')}
                  className="btn-primary"
                >
                  Ship Items
                </button>
              )}

              {userType !== 'customer' && selectedOrder.status === 'shipped' && (
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedOrder._id, 'delivered')}
                  className="btn-primary"
                >
                  Mark Delivered
                </button>
              )}

              <button type="button" onClick={() => setDetailModalOpen(false)} className="btn-secondary">Close</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OrdersPage;
