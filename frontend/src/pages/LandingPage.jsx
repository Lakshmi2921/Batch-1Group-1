import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp, Shield, Zap, BarChart3, Users, Brain, ArrowRight,
  CheckCircle, ShoppingBag, Star, Globe, Database, Sparkles
} from 'lucide-react';

const features = [
  { icon: <BarChart3 size={24} />,  title: 'Sales Analytics',       desc: 'Real-time GMV, revenue, and profit metrics with beautiful visualizations and drill-down.', color: 'teal' },
  { icon: <Brain size={24} />,      title: 'AI Forecasting',        desc: 'Prophet + Random Forest demand prediction with 86%+ accuracy for smarter inventory decisions.', color: 'indigo' },
  { icon: <Users size={24} />,      title: 'Customer Segmentation', desc: 'K-Means + DBSCAN clustering identifies premium, at-risk, and high-value customer segments.', color: 'purple' },
  { icon: <Sparkles size={24} />,   title: 'Recommendation Engine', desc: 'Collaborative + Content-Based filtering personalizes product suggestions with 78%+ relevance.', color: 'blue' },
  { icon: <Shield size={24} />,     title: 'Enterprise Security',   desc: 'JWT auth, RBAC, rate limiting, Helmet, XSS protection, and MongoDB injection guard.', color: 'rose' },
  { icon: <Database size={24} />,   title: 'Inventory Intelligence', desc: 'Safety stock prediction, reorder point automation, and risk-scored stock movement tracking.', color: 'amber' },
];

const stats = [
  { value: '86.4%', label: 'Forecast Accuracy', icon: <TrendingUp size={20} /> },
  { value: '88%',   label: 'Clustering Quality', icon: <Users size={20} /> },
  { value: '78.5%', label: 'Recommendation Relevance', icon: <Sparkles size={20} /> },
  { value: '3+',    label: 'AI Model Algorithms', icon: <Brain size={20} /> },
];

const colorMap = {
  teal:   'from-teal-500/20 to-teal-600/5 border-teal-500/20 text-teal-400',
  indigo: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/20 text-indigo-400',
  purple: 'from-purple-500/20 to-purple-600/5 border-purple-500/20 text-purple-400',
  blue:   'from-blue-500/20 to-blue-600/5 border-blue-500/20 text-blue-400',
  rose:   'from-rose-500/20 to-rose-600/5 border-rose-500/20 text-rose-400',
  amber:  'from-amber-500/20 to-amber-600/5 border-amber-500/20 text-amber-400',
};

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-x-hidden">
      {/* Background blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/8 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 flex items-center justify-center">
            <span className="font-black text-sm">SS</span>
          </div>
          <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">
            ShopSense
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/login')}
            className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 font-semibold text-sm transition"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/register')}
            className="btn-primary"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 text-center px-6 pt-24 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl mx-auto space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-teal-500/30 bg-teal-500/10 text-teal-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={12} className="animate-pulse" />
            Milestone 1 & 2 — Production Ready
          </div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-tight">
            Multi-Vendor{' '}
            <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
              E-Commerce
            </span>{' '}
            Analytics Platform
          </h1>

          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Enterprise-grade marketplace intelligence with AI-powered forecasting, customer segmentation,
            personalized recommendations, and real-time analytics dashboards.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button
              onClick={() => navigate('/register')}
              className="group flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-indigo-600 font-extrabold text-base hover:shadow-2xl hover:shadow-teal-500/20 active:scale-95 transition-all duration-300"
            >
              Launch Platform
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border border-white/10 hover:bg-white/5 font-bold text-base transition"
            >
              Sign In
            </button>
          </div>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto"
        >
          {stats.map((s, i) => (
            <div key={i} className="glass rounded-2xl p-5 border border-white/10 text-center">
              <div className="flex justify-center mb-2 text-teal-400">{s.icon}</div>
              <p className="text-3xl font-black text-white">{s.value}</p>
              <p className="text-xs text-slate-400 mt-1 font-medium">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 px-6 md:px-12 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black tracking-tight mb-4">Everything You Need</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Built with enterprise standards — clean architecture, SOLID principles, full test coverage, and production-ready security.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`glass rounded-3xl p-6 border bg-gradient-to-br card-hover ${colorMap[f.color]}`}
              >
                <div className="mb-4">{f.icon}</div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestone Badges */}
      <section className="relative z-10 px-6 md:px-12 py-20 bg-gradient-to-r from-teal-500/5 to-indigo-500/5">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                badge: 'Milestone 1',
                title: 'Marketplace Foundation',
                items: ['Vendor Registration & JWT Auth', 'Product Catalogue with SKU & Variants', 'Inventory Management & Alerts', 'Sales Analytics & Revenue Tracking', 'Admin & Vendor Dashboards', 'PDF / CSV Report Export'],
                color: 'from-teal-500 to-cyan-600',
              },
              {
                badge: 'Milestone 2',
                title: 'AI & Intelligence Layer',
                items: ['AI Demand Forecasting (≥80% accuracy)', 'K-Means + DBSCAN Segmentation (≥85%)', 'Hybrid Recommendation Engine (≥75%)', 'Customer CLV & Churn Prediction', 'Validation Reports with Metrics', 'Shopping Consultation Chatbot'],
                color: 'from-indigo-500 to-purple-600',
              },
            ].map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="glass rounded-3xl p-8 border border-white/10"
              >
                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${m.color} text-white mb-4`}>
                  {m.badge}
                </span>
                <h3 className="text-xl font-bold mb-5">{m.title}</h3>
                <ul className="space-y-3">
                  {m.items.map((item, j) => (
                    <li key={j} className="flex items-start gap-3 text-sm text-slate-300">
                      <CheckCircle size={16} className="text-teal-400 flex-shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 text-center px-6 py-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto space-y-6"
        >
          <h2 className="text-4xl font-black">Ready to Get Started?</h2>
          <p className="text-slate-400">
            Register as a vendor to sell, or sign in as admin for full platform access.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="group flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-indigo-600 font-extrabold hover:shadow-xl hover:shadow-teal-500/20 active:scale-95 transition-all"
            >
              Create Account <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-4 rounded-2xl border border-white/10 hover:bg-white/5 font-bold transition"
            >
              Sign In
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Demo: admin@shopsense.com / vendor1@shopsense.com / customer1@gmail.com — all use password <strong>password123</strong>
          </p>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-6 py-8 text-center text-xs text-slate-500">
        © 2026 ShopSense Analytics Platform · Infosys Milestone Project · Built with React + Node.js + Flask AI
      </footer>
    </div>
  );
};

export default LandingPage;
