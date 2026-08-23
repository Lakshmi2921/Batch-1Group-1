import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { Package, Plus, AlertCircle, ShoppingBag, Database, ArrowUpDown } from 'lucide-react';

const InventoryDashboard = () => {
  const [inventory, setInventory] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Restock state overrides
  const [selectedItem, setSelectedItem] = useState(null);
  const [restockQty, setRestockQty] = useState('');
  const [restockNote, setRestockNote] = useState('');

  const fetchInventoryData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/inventory');
      setInventory(res.data.data.inventory);

      const suggestionsRes = await api.get('/inventory/suggestions');
      setSuggestions(suggestionsRes.data.data.suggestions);
    } catch (err) {
      console.error('Inventory load error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, []);

  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem || !restockQty) return;
    try {
      await api.put(`/inventory/${selectedItem._id}`, {
        type: 'inbound',
        quantity: parseInt(restockQty),
        notes: restockNote || 'Manual reorder restock',
      });
      setSelectedItem(null);
      setRestockQty('');
      setRestockNote('');
      fetchInventoryData();
    } catch (err) {
      alert('Restock request execution failed.');
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton count={3} type="table" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight font-sans">Warehouse Inventory & Log</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Real-time shelf tracking, restock suggestion thresholds, and status alerts.</p>
      </div>

      {/* Low Stock Alerts Banner Grid */}
      {suggestions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suggestions.map((item) => (
            <div key={item.id} className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex justify-between items-center text-xs font-semibold">
              <div className="space-y-1">
                <p className="font-bold uppercase tracking-wider text-[10px]">Restock Alert</p>
                <p className="text-slate-200 line-clamp-1">{item.product?.name || item.sku}</p>
                <p className="text-slate-400 font-medium">Stock Level: <span className="text-amber-500 font-bold">{item.currentStock}</span> units</p>
              </div>
              <button
                onClick={() => setSelectedItem({ _id: item.id, sku: item.sku, name: item.product?.name || item.sku })}
                className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold transition shadow uppercase text-[10px]"
              >
                Restock
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Stock Table */}
      <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 overflow-x-auto shadow">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold font-sans">Stock Levels Overview</h3>
        </div>

        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-300 dark:border-slate-800 text-slate-400 uppercase tracking-wider">
              <th className="py-3 px-4">Catalog Item</th>
              <th className="py-3 px-4">SKU Code</th>
              <th className="py-3 px-4">Total Stock</th>
              <th className="py-3 px-4">Reserved</th>
              <th className="py-3 px-4">Safety Limit</th>
              <th className="py-3 px-4">Warehouse Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => (
              <tr key={item._id} className="border-b border-slate-200 dark:border-slate-800/40 hover:bg-white/5 transition">
                <td className="py-4 px-4 font-bold flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-teal-500/10 text-teal-500 flex items-center justify-center font-extrabold uppercase">
                    {item.product?.name?.[0] || 'P'}
                  </div>
                  <div>
                    <p className="line-clamp-1">{item.product?.name || 'N/A'}</p>
                    <p className="text-[10px] text-slate-400 font-medium">Brand: {item.product?.brand || 'Generic'}</p>
                  </div>
                </td>
                <td className="py-4 px-4 text-slate-400 font-mono font-bold">{item.sku}</td>
                <td className="py-4 px-4 font-bold">{item.currentStock} units</td>
                <td className="py-4 px-4 text-slate-400">{item.reservedStock} units</td>
                <td className="py-4 px-4 text-slate-400">{item.lowStockThreshold} units</td>
                <td className="py-4 px-4">
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide ${
                    item.status === 'in_stock' ? 'bg-emerald-500/10 text-emerald-400' :
                    item.status === 'low_stock' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-rose-500/10 text-rose-400'
                  }`}>
                    {item.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <button
                    onClick={() => setSelectedItem({ _id: item._id, sku: item.sku, name: item.product?.name || item.sku })}
                    className="p-1.5 rounded bg-white/10 hover:bg-white/20 border border-white/10 hover:border-teal-500 hover:text-teal-500 transition shadow"
                    title="Manual Stock Payout adjustment"
                  >
                    <Plus size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Adjustment / Restock modal popup */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm">
          <div className="glass w-full max-w-md p-8 rounded-3xl border border-white/20 shadow-2xl space-y-6">
            <div>
              <h3 className="text-lg font-bold uppercase tracking-wide">Manual Stock Adjustment</h3>
              <p className="text-slate-400 text-xs mt-1">Item: {selectedItem.name} ({selectedItem.sku})</p>
            </div>

            <form onSubmit={handleRestockSubmit} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label>Adjust Stock Quantity (+/-)</label>
                <input
                  type="number"
                  required
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  placeholder="e.g. 50 or -10"
                  className="w-full p-2.5 bg-slate-900/50 border border-white/10 rounded-lg text-white"
                />
              </div>

              <div className="space-y-1">
                <label>Reference Logs Notes</label>
                <textarea
                  value={restockNote}
                  onChange={(e) => setRestockNote(e.target.value)}
                  placeholder="Reason for adjustment, restock supplier detail..."
                  className="w-full p-2.5 bg-slate-900/50 border border-white/10 rounded-lg h-24 text-slate-300"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="flex-1 py-3 border border-white/20 hover:bg-white/10 text-white font-bold rounded-xl uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl uppercase tracking-wider shadow"
                >
                  Confirm Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryDashboard;
