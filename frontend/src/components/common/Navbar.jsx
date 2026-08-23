import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { toggleDarkMode } from '../../store/slices/uiSlice';
import { Bell, LogOut, User, Menu, Shield, Sun, Moon, Wifi, WifiOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { initSocket } from '../../api/socket';

const Navbar = ({ onToggleSidebar }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, userType } = useSelector((state) => state.auth);
  const { darkMode } = useSelector((state) => state.ui);
  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
    if (user) {
      const socket = initSocket(user, userType);
      setSocketConnected(socket.connected);

      const onConnect = () => setSocketConnected(true);
      const onDisconnect = () => setSocketConnected(false);

      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);

      return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
      };
    }
  }, [user, userType]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleDark = () => dispatch(toggleDarkMode());

  const roleColors = {
    admin:    'bg-indigo-500',
    vendor:   'bg-teal-500',
    customer: 'bg-blue-500',
  };

  return (
    <nav className="glass sticky top-0 z-40 w-full px-6 py-3.5 flex items-center justify-between border-b border-white/20 dark:border-white/10 shadow-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-white/20 dark:hover:bg-slate-800 rounded-xl transition"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 flex items-center justify-center">
            <span className="text-white font-black text-xs">SS</span>
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-teal-500 to-indigo-600 bg-clip-text text-transparent">
            ShopSense
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Real Socket Connection Indicator */}
        <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
          socketConnected ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
        }`}>
          {socketConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
          <span>{socketConnected ? 'Live Socket' : 'Disconnected'}</span>
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={handleDark}
          className="p-2 rounded-xl hover:bg-white/20 dark:hover:bg-slate-800 transition text-slate-600 dark:text-slate-300"
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 text-slate-600 dark:text-slate-300 hover:bg-white/20 dark:hover:bg-slate-800 rounded-xl transition"
        >
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
        </button>

        <div className="h-5 w-px bg-slate-300 dark:bg-slate-700" />

        {/* User */}
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl ${roleColors[userType] || 'bg-slate-500'} text-white flex items-center justify-center font-bold text-sm`}>
            {user?.name ? user.name[0].toUpperCase() : <User size={16} />}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-sm font-semibold leading-tight line-clamp-1 max-w-[140px]">
              {user?.name || user?.businessName || 'User'}
            </p>
            <span className="text-[10px] uppercase font-bold tracking-wider text-teal-600 dark:text-teal-400 flex items-center gap-1">
              {userType === 'admin' && <Shield size={10} />}
              {userType}
            </span>
          </div>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
