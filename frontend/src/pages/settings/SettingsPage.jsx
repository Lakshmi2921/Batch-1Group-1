import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import api from '../../api/axios';
import { authSuccess } from '../../store/slices/authSlice';
import { Settings, Shield, Bell, Save, Key } from 'lucide-react';

const SettingsPage = () => {
  const dispatch = useDispatch();
  const { user, userType } = useSelector((state) => state.auth);

  // Profile Fields
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [businessName, setBusinessName] = useState(user?.businessName || '');
  const [businessType, setBusinessType] = useState(user?.businessType || 'individual');

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Notification toggles
  const [emailNotifs, setEmailNotifs] = useState(user?.notifications?.email ?? true);
  const [pushNotifs, setPushNotifs] = useState(user?.notifications?.push ?? true);
  const [smsNotifs, setSmsNotifs] = useState(user?.notifications?.sms ?? false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const updateData = userType === 'vendor' 
        ? { name, phone, businessName, businessType }
        : { name, phone };
      
      let res;
      if (userType === 'vendor') {
        res = await api.put(`/vendors/${user.id || user._id}`, updateData);
      } else {
        res = await api.put(`/customers/${user.id || user._id}`, updateData);
      }

      const updatedUser = res.data.data.vendor || res.data.data.customer || res.data.data;
      dispatch(authSuccess({ user: updatedUser, userType, token: localStorage.getItem('token') }));
      alert('Profile updated successfully');
    } catch (err) {
      alert('Update failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return alert('New passwords do not match');

    try {
      await api.put('/auth/update-password', { currentPassword, newPassword });
      alert('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      alert('Password update failed: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="p-6 space-y-8 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="glass rounded-3xl p-8 border border-white/20 dark:border-white/10 flex items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl text-teal-500"></div>
        <div className="p-3 bg-teal-500/20 text-teal-400 rounded-2xl">
          <Settings size={28} />
        </div>
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight font-sans">Account Profile & Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Configure contact details, notifications preferences, and security passwords.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card Info */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10">
            <h3 className="text-base font-bold mb-4 font-sans flex items-center gap-2">
              <Shield size={18} className="text-teal-400" />
              General Attributes
            </h3>

            <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="text-slate-400">Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-field" required />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400">Contact Phone</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
              </div>

              {userType === 'vendor' && (
                <>
                  <div className="space-y-1">
                    <label className="text-slate-400">Business / Store Trade Name</label>
                    <input type="text" value={businessName} onChange={(e) => setVendorBusinessName(e.target.value)} className="input-field" required />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400">Business Registration Entity Type</label>
                    <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className="input-field text-slate-400">
                      <option value="individual">Individual</option>
                      <option value="company">Company</option>
                      <option value="llc">LLC Entity</option>
                    </select>
                  </div>
                </>
              )}

              <button type="submit" className="btn-primary flex items-center gap-2">
                <Save size={14} />
                Save Profile
              </button>
            </form>
          </div>

          {/* Password update */}
          <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10">
            <h3 className="text-base font-bold mb-4 font-sans flex items-center gap-2">
              <Key size={18} className="text-indigo-400" />
              Update Security Password
            </h3>

            <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="text-slate-400">Current Password</label>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="input-field" required />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400">New Password</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field" required />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400">Confirm New Password</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="input-field" required />
              </div>

              <button type="submit" className="btn-primary flex items-center gap-2">
                <Key size={14} />
                Change Password
              </button>
            </form>
          </div>
        </div>

        {/* Notifications Preferences side card */}
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 h-fit space-y-6">
          <h3 className="text-base font-bold font-sans flex items-center gap-2">
            <Bell size={18} className="text-blue-400" />
            Alert Preferences
          </h3>

          <div className="space-y-4 text-xs font-semibold text-slate-300">
            <div className="flex items-center justify-between">
              <span>Email Notifications</span>
              <input type="checkbox" checked={emailNotifs} onChange={(e) => setEmailNotifs(e.target.checked)} className="w-4 h-4 text-teal-600 focus:ring-teal-500 rounded" />
            </div>

            <div className="flex items-center justify-between">
              <span>Push Browser Notifications</span>
              <input type="checkbox" checked={pushNotifs} onChange={(e) => setPushNotifs(e.target.checked)} className="w-4 h-4 text-teal-600 focus:ring-teal-500 rounded" />
            </div>

            <div className="flex items-center justify-between">
              <span>SMS Alert Texts</span>
              <input type="checkbox" checked={smsNotifs} onChange={(e) => setSmsNotifs(e.target.checked)} className="w-4 h-4 text-teal-600 focus:ring-teal-500 rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
