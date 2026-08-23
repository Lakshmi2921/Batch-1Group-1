import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authStart, authSuccess, authFailure } from '../../store/slices/authSlice';
import api from '../../api/axios';
import { Mail, Lock, User, AlertCircle, Phone, Briefcase } from 'lucide-react';

const Register = () => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  
  // Vendor specific
  const [role, setRole] = useState('customer'); // customer, vendor
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('individual');

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(authStart());
    try {
      const endpoint = role === 'vendor' ? '/auth/vendor/register' : '/auth/customer/register';
      const body = {
        name,
        email,
        password,
        phone,
        ...(role === 'vendor' && { businessName, businessType }),
      };

      const response = await api.post(endpoint, body);
      const { token, vendor, customer } = response.data.data;
      const registeredUser = vendor || customer;

      dispatch(authSuccess({ user: registeredUser, userType: role, token }));
      window.location.href = '/';
    } catch (err) {
      dispatch(authFailure(err.response?.data?.message || 'Registration failed. Check details.'));
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center premium-gradient px-6 py-12 relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse"></div>

      <div className="glass w-full max-w-lg p-8 rounded-3xl border border-white/20 shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight font-sans bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">
            Join ShopSense
          </h1>
          <p className="text-sm text-slate-400 mt-2 font-medium">Create your multi-vendor analytics account</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Register Type Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-800/40 rounded-xl mb-8 border border-white/5">
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={`py-2.5 rounded-lg text-xs font-semibold transition duration-300 ${
              role === 'customer'
                ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Register as Customer
          </button>
          <button
            type="button"
            onClick={() => setRole('vendor')}
            className={`py-2.5 rounded-lg text-xs font-semibold transition duration-300 ${
              role === 'vendor'
                ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Register as Vendor Partner
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-3.5 text-slate-500" size={18} />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-sm text-white placeholder-slate-500 transition duration-300"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 text-slate-500" size={18} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-sm text-white placeholder-slate-500 transition duration-300"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 text-slate-500" size={18} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-sm text-white placeholder-slate-500 transition duration-300"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-3.5 text-slate-500" size={18} />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-sm text-white placeholder-slate-500 transition duration-300"
                />
              </div>
            </div>
          </div>

          {/* Conditional Vendor Partner details block */}
          {role === 'vendor' && (
            <div className="p-5 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 space-y-4">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Vendor Business Profile</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">Registered Business Name</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-3 text-slate-500" size={16} />
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Acme Electronics Ltd."
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-900/50 border border-white/10 rounded-lg text-xs text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">Entity Type</label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-900/50 border border-white/10 rounded-lg text-xs text-slate-300 outline-none"
                  >
                    <option value="individual">Individual / Proprietorship</option>
                    <option value="company">Private / Public Company</option>
                    <option value="partnership">Partnership Firm</option>
                    <option value="llc">LLC (Limited Liability Corp)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-sm tracking-wide shadow-lg hover:shadow-teal-500/20 transition-all duration-300"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-8 font-medium">
          Already have an account?{' '}
          <a href="/login" className="text-teal-400 font-bold hover:underline">
            Login here
          </a>
        </p>
      </div>
    </div>
  );
};

export default Register;
