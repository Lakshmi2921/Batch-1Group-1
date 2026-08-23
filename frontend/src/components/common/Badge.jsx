import React from 'react';

const segmentColorMap = {
  premium:        'bg-emerald-500/10 text-emerald-400',
  frequent_buyer: 'bg-teal-500/10 text-teal-400',
  high_value:     'bg-indigo-500/10 text-indigo-400',
  regular:        'bg-blue-500/10 text-blue-400',
  new:            'bg-sky-500/10 text-sky-400',
  seasonal:       'bg-amber-500/10 text-amber-400',
  dormant:        'bg-slate-500/10 text-slate-400',
  churn_risk:     'bg-rose-500/10 text-rose-400',
  active:         'bg-emerald-500/10 text-emerald-400',
  pending:        'bg-amber-500/10 text-amber-400',
  suspended:      'bg-rose-500/10 text-rose-400',
  rejected:       'bg-red-500/10 text-red-400',
  delivered:      'bg-emerald-500/10 text-emerald-400',
  processing:     'bg-blue-500/10 text-blue-400',
  shipped:        'bg-indigo-500/10 text-indigo-400',
  cancelled:      'bg-rose-500/10 text-rose-400',
  refunded:       'bg-purple-500/10 text-purple-400',
  low:            'bg-rose-500/10 text-rose-400',
  medium:         'bg-amber-500/10 text-amber-400',
  high:           'bg-emerald-500/10 text-emerald-400',
};

const Badge = ({ value, custom }) => {
  const key = (value || '').toLowerCase().replace(/\s/g, '_');
  const cls = segmentColorMap[key] || 'bg-slate-500/10 text-slate-400';
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${custom || cls}`}>
      {(value || '').replace(/_/g, ' ')}
    </span>
  );
};

export default Badge;
