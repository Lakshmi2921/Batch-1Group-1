import React, { useState } from 'react';
import api from '../../api/axios';
import { FileText, Download, ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';

const ReportsPage = () => {
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [downloadingCSV, setDownloadingCSV] = useState(false);
  const [success, setSuccess] = useState('');

  const handleDownloadPDF = async () => {
    setDownloadingPDF(true);
    try {
      const response = await api.get('/reports/pdf', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'shopsense-sales-report.pdf');
      document.body.appendChild(link);
      link.click();
      setSuccess('PDF Executive report downloaded successfully');
    } catch (err) {
      console.error(err);
      alert('Report download failed. Check rate limits.');
    } finally {
      setDownloadingPDF(false);
    }
  };

  const handleDownloadCSV = async () => {
    setDownloadingCSV(true);
    try {
      const response = await api.get('/reports/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'shopsense-sales-report.csv');
      document.body.appendChild(link);
      link.click();
      setSuccess('CSV Ledger report downloaded successfully');
    } catch (err) {
      console.error(err);
      alert('Report download failed. Check rate limits.');
    } finally {
      setDownloadingCSV(false);
    }
  };

  return (
    <div className="p-6 space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight font-sans">Operational Reports & Ledgers</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Export transactional invoices, inventory logs, and performance reports.</p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PDF Executive report */}
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 space-y-4 hover:shadow-lg transition">
          <FileText className="text-teal-500" size={32} />
          <h3 className="text-lg font-bold font-sans">Executive Sales Report (PDF)</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Consolidated PDF covering total gross revenue, profit breakdowns, transactional invoices highlights, and active seller ratios.
          </p>
          <button
            onClick={handleDownloadPDF}
            disabled={downloadingPDF}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-teal-500 hover:text-white transition font-bold text-xs uppercase tracking-wide disabled:opacity-50"
          >
            {downloadingPDF ? <RefreshCw className="animate-spin" size={14} /> : <Download size={14} />}
            Download PDF Report
          </button>
        </div>

        {/* CSV Ledger report */}
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 space-y-4 hover:shadow-lg transition">
          <FileText className="text-indigo-400" size={32} />
          <h3 className="text-lg font-bold font-sans">Raw Sales Ledger (CSV)</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Granular comma-separated values file containing SKU names, unit sale price, date logs, shipping state regions, and vendor IDs.
          </p>
          <button
            onClick={handleDownloadCSV}
            disabled={downloadingCSV}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-teal-500 hover:text-white transition font-bold text-xs uppercase tracking-wide disabled:opacity-50"
          >
            {downloadingCSV ? <RefreshCw className="animate-spin" size={14} /> : <Download size={14} />}
            Download CSV Ledger
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
