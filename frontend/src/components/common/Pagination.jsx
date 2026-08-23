import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ page, pages, onPageChange }) => {
  if (!pages || pages <= 1) return null;

  const getPageNumbers = () => {
    const nums = [];
    const delta = 2;
    const left = page - delta;
    const right = page + delta;

    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || (i >= left && i <= right)) {
        nums.push(i);
      } else if (i === left - 1 || i === right + 1) {
        nums.push('...');
      }
    }
    return [...new Set(nums)];
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-30 hover:bg-white/10 transition"
      >
        <ChevronLeft size={16} />
      </button>

      {getPageNumbers().map((num, idx) =>
        num === '...' ? (
          <span key={`dots-${idx}`} className="px-2 text-slate-400 text-sm">...</span>
        ) : (
          <button
            key={num}
            onClick={() => onPageChange(num)}
            className={`w-9 h-9 rounded-xl text-sm font-bold transition ${
              page === num
                ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow'
                : 'border border-slate-200 dark:border-slate-800 hover:bg-white/10'
            }`}
          >
            {num}
          </button>
        )
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pages}
        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-30 hover:bg-white/10 transition"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

export default Pagination;
