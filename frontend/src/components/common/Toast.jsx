import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { removeToast } from '../../store/slices/uiSlice';
import { CheckCircle, AlertCircle, Info, XCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const icons = {
  success: <CheckCircle size={18} className="text-emerald-400" />,
  error:   <XCircle    size={18} className="text-rose-400" />,
  warning: <AlertCircle size={18} className="text-amber-400" />,
  info:    <Info       size={18} className="text-blue-400" />,
};

const colors = {
  success: 'border-emerald-500/30 bg-emerald-500/10',
  error:   'border-rose-500/30 bg-rose-500/10',
  warning: 'border-amber-500/30 bg-amber-500/10',
  info:    'border-blue-500/30 bg-blue-500/10',
};

const ToastItem = ({ toast }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => dispatch(removeToast(toast.id)), toast.duration || 4000);
    return () => clearTimeout(timer);
  }, [toast.id, dispatch]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      className={`flex items-start gap-3 p-4 rounded-2xl border glass shadow-xl max-w-sm w-full ${colors[toast.type || 'info']}`}
    >
      <span className="mt-0.5 flex-shrink-0">{icons[toast.type || 'info']}</span>
      <div className="flex-1 min-w-0">
        {toast.title && <p className="font-bold text-sm">{toast.title}</p>}
        {toast.message && <p className="text-xs text-slate-400 mt-0.5">{toast.message}</p>}
      </div>
      <button
        onClick={() => dispatch(removeToast(toast.id))}
        className="text-slate-400 hover:text-slate-200 transition flex-shrink-0"
      >
        <X size={14} />
      </button>
    </motion.div>
  );
};

const ToastContainer = () => {
  const toasts = useSelector((s) => s.ui.toasts);

  return (
    <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map((t) => <ToastItem key={t.id} toast={t} />)}
      </AnimatePresence>
    </div>
  );
};

export default ToastContainer;
