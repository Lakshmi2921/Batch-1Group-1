import React from 'react';

const LoadingSkeleton = ({ count = 3, type = 'card' }) => {
  const renderCardSkeleton = () => (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 animate-pulse space-y-4">
      <div className="h-4 w-2/3 bg-slate-300 dark:bg-slate-700 rounded"></div>
      <div className="h-8 w-1/2 bg-slate-300 dark:bg-slate-700 rounded"></div>
      <div className="h-3 w-1/3 bg-slate-300 dark:bg-slate-700 rounded"></div>
    </div>
  );

  const renderTableSkeleton = () => (
    <div className="w-full glass rounded-2xl p-6 border border-white/20 dark:border-white/10 animate-pulse space-y-4">
      <div className="h-6 w-1/4 bg-slate-300 dark:bg-slate-700 rounded mb-6"></div>
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex gap-4 items-center">
          <div className="h-10 w-10 bg-slate-300 dark:bg-slate-700 rounded-full"></div>
          <div className="h-4 flex-1 bg-slate-300 dark:bg-slate-700 rounded"></div>
          <div className="h-4 w-20 bg-slate-300 dark:bg-slate-700 rounded"></div>
        </div>
      ))}
    </div>
  );

  const renderChartSkeleton = () => (
    <div className="glass rounded-2xl p-6 border border-white/20 dark:border-white/10 animate-pulse space-y-6 h-80 flex flex-col justify-end">
      <div className="h-4 w-1/3 bg-slate-300 dark:bg-slate-700 rounded self-start"></div>
      <div className="flex gap-4 items-end h-48">
        {[10, 30, 20, 50, 40, 80, 60, 90, 70, 100].map((h, i) => (
          <div
            key={i}
            style={{ height: `${h}%` }}
            className="flex-1 bg-slate-300 dark:bg-slate-700 rounded-t"
          ></div>
        ))}
      </div>
    </div>
  );

  return (
    <div className={type === 'card' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'w-full'}>
      {Array.from({ length: count }).map((_, idx) => (
        <React.Fragment key={idx}>
          {type === 'card' && renderCardSkeleton()}
          {type === 'table' && renderTableSkeleton()}
          {type === 'chart' && renderChartSkeleton()}
        </React.Fragment>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
