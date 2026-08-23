import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { Sparkles, Layers, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react';

const RecommendationPage = () => {
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/recommendations');
      setRecommendations(res.data.data);
    } catch (err) {
      if (!err.response) {
        setError('ShopSense recommendation service is unavailable.');
      } else {
        setError(err.response.data?.message || 'Failed to load personalized recommendations.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton count={4} type="card" />
      </div>
    );
  }

  const recProducts = recommendations?.recommendations || recommendations?.products || [];

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header banner */}
      <div className="glass rounded-3xl p-8 border border-white/20 dark:border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-3 max-w-xl">
          <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 w-fit">
            <Sparkles size={12} className="animate-spin" />
            AI Hybrid Recommendation Engine
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight">
            Personalized Top Picks For You
          </h1>
          <p className="text-slate-400 text-sm">
            Content-Based and Collaborative Filtering models matching items based on your purchase history and interaction patterns.
          </p>
        </div>

        <button
          onClick={fetchRecommendations}
          className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 transition"
          title="Refresh Recommendations"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Grid of recommendations */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Layers size={18} className="text-indigo-400" />
          Recommended Products
        </h3>

        {recProducts.length === 0 ? (
          <div className="text-center py-20 glass rounded-3xl border border-white/20 text-slate-400 text-sm font-medium">
            No personalization matches yet. Browse catalog items and make purchases to build interaction history.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recProducts.map((item) => {
              const product = item.product || item;
              if (!product || !product.name) return null;
              const score = item.score || item.recommendationScore;
              const reason = item.reason || 'Suggested based on your activity and popular items.';

              return (
                <div
                  key={product._id || product.id}
                  className="glass rounded-3xl p-5 border border-white/20 dark:border-white/10 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-white/5 relative">
                      <img
                        src={product.images?.[0]?.url || 'default-product.png'}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'; }}
                      />
                      {score != null && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-extrabold shadow uppercase tracking-wider">
                          {Math.round(score > 1 ? score : score * 100)}% Match
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] uppercase font-bold tracking-wider text-indigo-400">{product.brand || 'ShopSense'}</p>
                      <h3 className="font-bold text-sm tracking-tight line-clamp-1">{product.name}</h3>
                      <p className="text-[11px] text-slate-400 line-clamp-2 h-8 leading-relaxed">
                        {reason}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-800">
                    <span className="text-base font-extrabold text-teal-400">${product.price?.toFixed(2) || '0.00'}</span>
                    <button className="flex items-center gap-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition text-xs font-bold uppercase tracking-wider">
                      View Item
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendationPage;
