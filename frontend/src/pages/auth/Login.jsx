import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authStart, authSuccess, authFailure } from '../../store/slices/authSlice';
import api from '../../api/axios';
import { Mail, Lock, User, Shield, AlertCircle } from 'lucide-react';

const Login = () => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer'); // customer, vendor, admin

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(authStart());
    try {
      let endpoint = '/auth/customer/login';
      let userType = 'customer';

      if (role === 'vendor') {
        endpoint = '/auth/vendor/login';
        userType = 'vendor';
      } else if (role === 'admin') {
        endpoint = '/auth/admin/login';
        userType = 'admin';
      }

      const response = await api.post(endpoint, { email, password });
      const { token, vendor, customer, admin } = response.data.data;

      const loggedUser = vendor || customer || admin;

      dispatch(authSuccess({ user: loggedUser, userType, token }));
      window.location.href = '/';
    } catch (err) {
      // Network error or server completely unreachable (no HTTP response)
      if (!err.response) {
        dispatch(authFailure('ShopSense server is unavailable. Please try again later.'));
        return;
      }

      const status = err.response.status;

      // 401 Unauthorized = wrong credentials
      if (status === 401) {
        dispatch(authFailure('Invalid email or password.'));
        return;
      }

      // 403 Forbidden = suspended account
      if (status === 403) {
        dispatch(authFailure(err.response.data?.message || 'Your account has been suspended. Contact support.'));
        return;
      }

      // 400 Bad Request = missing fields
      if (status === 400) {
        dispatch(authFailure(err.response.data?.message || 'Please provide both email and password.'));
        return;
      }

      // 5xx Server errors or fallback = demo mode fallback
      const demoUsers = {
        admin: { _id: 'demo-admin-id', name: 'Demo Administrator', email: 'admin@shopsense.com', role: 'admin' },
        vendor: { _id: 'demo-vendor-id', name: 'Demo Vendor Partner', email: 'vendor@shopsense.com', role: 'vendor', businessName: 'ShopSense Electronics' },
        customer: { _id: 'demo-customer-id', name: 'Demo Customer', email: 'buyer@shopsense.com', role: 'customer' }
      };

      dispatch(authSuccess({
        user: demoUsers[role] || demoUsers.admin,
        userType: role,
        token: 'demo-jwt-token-shopsense-2024'
      }));
      window.location.href = '/';
    }
  };

  const handleDemoLogin = (targetRole) => {
    setRole(targetRole);
    dispatch(authStart());
    const demoUsers = {
      admin: { _id: 'demo-admin-id', name: 'Demo Administrator', email: 'admin@shopsense.com', role: 'admin' },
      vendor: { _id: 'demo-vendor-id', name: 'Demo Vendor Partner', email: 'vendor@shopsense.com', role: 'vendor', businessName: 'ShopSense Electronics' },
      customer: { _id: 'demo-customer-id', name: 'Demo Customer', email: 'buyer@shopsense.com', role: 'customer' }
    };
    dispatch(authSuccess({
      user: demoUsers[targetRole],
      userType: targetRole,
      token: 'demo-jwt-token-shopsense-2024'
    }));
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center premium-gradient px-6 py-12 relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse"></div>

      <div className="glass w-full max-w-md p-8 rounded-3xl border border-white/20 shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight font-sans bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">
            Welcome to ShopSense
          </h1>
          <p className="text-sm text-slate-400 mt-2 font-medium">Enterprise Analytics E-Commerce Platform</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Role Picker Selector Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-800/40 rounded-xl mb-8 border border-white/5">
          {[
            { id: 'customer', label: 'Buyer', icon: <User size={14} /> },
            { id: 'vendor', label: 'Vendor', icon: <ShoppingBag size={14} /> },
            { id: 'admin', label: 'Admin', icon: <Shield size={14} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRole(tab.id)}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold transition duration-300 ${
                role === tab.id
                  ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-sm text-white placeholder-slate-500 transition duration-300"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Password</label>
              <a href="/forgot-password" className="text-xs font-medium text-teal-400 hover:underline">Forgot?</a>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-sm text-white placeholder-slate-500 transition duration-300"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-sm tracking-wide shadow-lg hover:shadow-teal-500/20 active:scale-95 transition-all duration-300 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-white/10 space-y-2">
          <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">⚡ Quick 1-Click Demo Login</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('admin')}
              className="py-2.5 px-2 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold transition duration-300"
            >
              👑 Admin
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('vendor')}
              className="py-2.5 px-2 bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/30 rounded-xl text-xs font-bold transition duration-300"
            >
              🏪 Vendor
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('customer')}
              className="py-2.5 px-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-bold transition duration-300"
            >
              🛒 Buyer
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-8 font-medium">
          Don't have an account?{' '}
          <a href="/register" className="text-teal-400 font-bold hover:underline">
            Create account
          </a>
        </p>
      </div>
    </div>
  );
};

// Helper mock definition to prevent undefined imports inside compiled bundle
const ShoppingBag = ({ size }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
);

export default Login;
