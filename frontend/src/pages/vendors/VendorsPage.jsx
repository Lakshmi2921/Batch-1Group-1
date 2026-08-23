import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import { Search, RefreshCw, CheckCircle, Ban, ArrowRight, UserCheck, AlertTriangle } from 'lucide-react';

const VendorsPage = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  // Suspension Modal State
  const [suspendModalOpen, setSuspendModalOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [reason, setReason] = useState('');

  const fetchVendors = async () => {
    setLoading(true);
    try {
      let q = `/vendors?page=${page}`;
      if (search) q += `&search=${search}`;
      if (status) q += `&status=${status}`;

      const res = await api.get(q);
      setVendors(res.data.data.vendors || []);
      setPages(res.data.data.pagination?.pages || 1);
    } catch (err) {
      console.error('Failed to load vendors', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [page, status]);

  const handleApprove = async (id) => {
    if (!window.confirm('Approve this vendor to begin onboarding products?')) return;
    try {
      await api.put(`/vendors/${id}/approve`);
      fetchVendors();
    } catch (err) {
      alert('Approval failed');
    }
  };

  const handleOpenSuspend = (vendor) => {
    setSelectedVendor(vendor);
    setReason('');
    setSuspendModalOpen(true);
  };

  const handleSuspend = async (e) => {
    e.preventDefault();
    if (!reason.trim()) return alert('Please enter suspension reason');
    try {
      await api.put(`/vendors/${selectedVendor._id}/suspend`, { reason });
      setSuspendModalOpen(false);
      fetchVendors();
    } catch (err) {
      alert('Suspension failed');
    }
  };

  const handleReactivate = async (id) => {
    if (!window.confirm('Reactivate this vendor store?')) return;
    try {
      await api.put(`/vendors/${id}/reactivate`);
      fetchVendors();
    } catch (err) {
      alert('Reactivation failed');
    }
  };

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="glass rounded-3xl p-8 border border-white/20 dark:border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight font-sans">Vendor Operations Control</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Approve new registrar requests, monitor suspend list logs, and verify vendor business tax attributes.
          </p>
        </div>

        <button onClick={fetchVendors} className="btn-secondary flex items-center gap-2">
          <RefreshCw size={14} />
          Sync Registry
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
            onKeyDown={(e) => e.key === 'Enter' && fetchVendors()}
            placeholder="Search stores by merchant name, business email..."
            className="w-full pl-11 pr-4 py-3 bg-slate-900/5 dark:bg-slate-900/50 border border-slate-300 dark:border-white/10 rounded-xl focus:border-teal-500 outline-none text-sm transition"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-3 bg-slate-900/5 dark:bg-slate-900/50 border border-slate-300 dark:border-white/10 rounded-xl text-xs font-semibold focus:border-teal-500 outline-none"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending Review</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Table grid listing */}
      {loading ? (
        <div className="glass rounded-3xl p-6 border border-white/20 animate-pulse space-y-4">
          <div className="h-6 w-1/4 bg-slate-300 dark:bg-slate-800 rounded"></div>
          <div className="h-40 bg-slate-300 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      ) : vendors.length === 0 ? (
        <div className="text-center py-20 glass rounded-3xl border border-white/20 text-slate-500 text-sm font-medium">
          No merchant stores found in database registry.
        </div>
      ) : (
        <div className="glass rounded-3xl border border-white/20 dark:border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-300 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider bg-white/5">
                  <th className="py-4 px-6">Merchant Store</th>
                  <th className="py-4 px-6">Contact Owner</th>
                  <th className="py-4 px-6">Business Address</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Operations Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((v) => (
                  <tr key={v._id} className="border-b border-slate-200 dark:border-slate-800/40 hover:bg-white/5 transition">
                    <td className="py-4 px-6">
                      <p className="font-extrabold text-sm text-slate-300">{v.businessName}</p>
                      <p className="text-slate-500 text-[10px]">{v.businessType} store</p>
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-semibold text-slate-300">{v.name}</p>
                      <p className="text-slate-500 text-[10px]">{v.email}</p>
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      {v.businessAddress?.city || 'N/A'}, {v.businessAddress?.state || 'US'}
                    </td>
                    <td className="py-4 px-6">
                      <Badge value={v.status} />
                    </td>
                    <td className="py-4 px-6 text-right flex justify-end gap-2">
                      {v.status === 'pending' && (
                        <button
                          onClick={() => handleApprove(v._id)}
                          className="px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-white font-bold text-[10px] uppercase transition shadow flex items-center gap-1"
                        >
                          <UserCheck size={12} />
                          Approve
                        </button>
                      )}
                      
                      {v.status === 'active' && (
                        <button
                          onClick={() => handleOpenSuspend(v)}
                          className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white font-bold text-[10px] uppercase transition flex items-center gap-1"
                        >
                          <Ban size={12} />
                          Suspend
                        </button>
                      )}

                      {v.status === 'suspended' && (
                        <button
                          onClick={() => handleReactivate(v._id)}
                          className="px-3 py-1.5 rounded-lg bg-teal-500/20 text-teal-400 hover:bg-teal-500 hover:text-white font-bold text-[10px] uppercase transition flex items-center gap-1"
                        >
                          Reactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination page={page} pages={pages} onPageChange={setPage} />

      {/* Suspend Reason Modal */}
      <Modal isOpen={suspendModalOpen} onClose={() => setSuspendModalOpen(false)} title={`Suspend Merchant: ${selectedVendor?.businessName}`}>
        <form onSubmit={handleSuspend} className="space-y-4 text-xs font-semibold">
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3 text-rose-400">
            <AlertTriangle size={20} className="flex-shrink-0" />
            <p className="leading-relaxed">
              Suspending this vendor will immediately block their listings from the storefront catalog and reject their dashboard login credentials.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-slate-400 uppercase tracking-wider">Reason for Suspension</label>
            <textarea
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="input-field h-24 resize-none"
              placeholder="e.g. Failure to comply with marketplace seller policy standards..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={() => setSuspendModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-danger">Confirm Suspension</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VendorsPage;
