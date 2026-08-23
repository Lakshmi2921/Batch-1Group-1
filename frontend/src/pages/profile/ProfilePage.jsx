import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import { ShieldCheck, Mail, Calendar, Phone, CheckCircle2, Lock, AlertCircle, Check } from 'lucide-react';

const ProfilePage = () => {
  const { user, userType } = useSelector((state) => state.auth);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await api.put('/auth/update-password', {
        currentPassword,
        newPassword,
      });
      setSuccess('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      if (!err.response) {
        setError('ShopSense server is unavailable.');
      } else {
        setError(err.response.data?.message || 'Failed to update password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-8 max-w-3xl mx-auto">
      {/* Header Banner */}
      <div className="glass rounded-3xl p-8 border border-white/20 dark:border-white/10 relative overflow-hidden flex flex-col md:flex-row items-center gap-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-teal-500 to-indigo-600 flex items-center justify-center font-black text-white text-4xl shadow-xl shadow-teal-500/10">
          {user?.name ? user.name[0].toUpperCase() : 'U'}
        </div>
        <div className="space-y-2 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-100">{user?.name || 'Account Holder'}</h1>
            <Badge value={userType} />
          </div>
          <p className="text-slate-400 text-sm font-medium flex items-center justify-center md:justify-start gap-1">
            <Mail size={14} className="text-slate-500" />
            {user?.email}
          </p>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 space-y-6">
        <h3 className="text-base font-bold flex items-center gap-2 pb-3 border-b border-white/10">
          <ShieldCheck size={18} className="text-teal-400" />
          Account Security Credentials
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-semibold text-slate-300">
          <div className="space-y-1">
            <p className="text-slate-500 uppercase tracking-wider">Account ID Code</p>
            <p className="font-mono text-slate-400">{user?.id || user?._id || 'N/A'}</p>
          </div>

          <div className="space-y-1">
            <p className="text-slate-500 uppercase tracking-wider">Contact Phone</p>
            <p className="text-slate-400 flex items-center gap-1.5">
              <Phone size={14} className="text-slate-500" />
              {user?.phone || 'Not configured'}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-slate-500 uppercase tracking-wider">Registration Date</p>
            <p className="text-slate-400 flex items-center gap-1.5">
              <Calendar size={14} className="text-slate-500" />
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-slate-500 uppercase tracking-wider">Session Status</p>
            <p className="text-slate-400 flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-400" />
              Authenticated Session
            </p>
          </div>
        </div>
      </div>

      {/* Password Change Form */}
      <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 space-y-6">
        <h3 className="text-base font-bold flex items-center gap-2 pb-3 border-b border-white/10">
          <Lock size={18} className="text-indigo-400" />
          Change Password
        </h3>

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
            <Check size={16} />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition disabled:opacity-50"
          >
            {loading ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
