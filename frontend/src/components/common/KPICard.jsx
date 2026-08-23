import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { motion } from 'framer-motion';

const KPICard = ({ title, value, suffix = '', prefix = '$', change, icon, color = 'teal', index = 0 }) => {
  const isPositive = change > 0;
  const isNeutral = change === 0 || change == null;

  const colorMap = {
    teal:   'from-teal-500/20 to-teal-600/10 border-teal-500/20',
    indigo: 'from-indigo-500/20 to-indigo-600/10 border-indigo-500/20',
    rose:   'from-rose-500/20 to-rose-600/10 border-rose-500/20',
    amber:  'from-amber-500/20 to-amber-600/10 border-amber-500/20',
    blue:   'from-blue-500/20 to-blue-600/10 border-blue-500/20',
    purple: 'from-purple-500/20 to-purple-600/10 border-purple-500/20',
  };

  const iconBg = {
    teal:   'bg-teal-500/20 text-teal-400',
    indigo: 'bg-indigo-500/20 text-indigo-400',
    rose:   'bg-rose-500/20 text-rose-400',
    amber:  'bg-amber-500/20 text-amber-400',
    blue:   'bg-blue-500/20 text-blue-400',
    purple: 'bg-purple-500/20 text-purple-400',
  };

  const formatValue = (val) => {
    if (typeof val !== 'number') return val;
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
    return val.toLocaleString(undefined, { maximumFractionDigits: 2 });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className={`glass rounded-3xl p-6 border bg-gradient-to-br card-hover ${colorMap[color] || colorMap.teal}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-2xl ${iconBg[color] || iconBg.teal}`}>
          {icon}
        </div>
        {!isNeutral && (
          <span className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
            isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
          }`}>
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {isPositive ? '+' : ''}{change?.toFixed(1)}%
          </span>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">{title}</p>
        <p className="text-3xl font-extrabold tracking-tight">
          {typeof value === 'number' && !suffix ? prefix : ''}
          {formatValue(value)}
          {suffix && <span className="text-lg ml-1 font-semibold text-slate-500">{suffix}</span>}
        </p>
      </div>
    </motion.div>
  );
};

export default KPICard;
