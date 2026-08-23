import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  LayoutDashboard, ShoppingBag, Database, TrendingUp, BarChart3,
  Users, Settings, FileText, Sparkles, Package, Bell, HelpCircle,
  User, Brain, Activity, PieChart, ShoppingCart, Store, MessageSquare
} from 'lucide-react';

const adminLinks = [
  { path: '/',              label: 'Control Tower',       icon: <LayoutDashboard size={17} />,  section: 'main' },
  { path: '/vendors',       label: 'Vendor Management',   icon: <Store size={17} />,            section: 'main' },
  { path: '/products',      label: 'Product Catalogue',   icon: <ShoppingBag size={17} />,      section: 'main' },
  { path: '/orders',        label: 'All Orders',          icon: <ShoppingCart size={17} />,     section: 'main' },
  { path: '/customers',     label: 'Customer Analytics',  icon: <Users size={17} />,            section: 'analytics' },
  { path: '/inventory',     label: 'Inventory & Stock',   icon: <Database size={17} />,         section: 'analytics' },
  { path: '/forecast',      label: 'AI Forecasting',      icon: <Brain size={17} />,            section: 'analytics' },
  { path: '/analytics',     label: 'Sales Analytics',     icon: <BarChart3 size={17} />,        section: 'analytics' },
  { path: '/bi',            label: 'Business Intelligence', icon: <Activity size={17} />,       section: 'analytics' },
  { path: '/segmentation',  label: 'Segmentation',        icon: <PieChart size={17} />,         section: 'analytics' },
  { path: '/recommendations', label: 'AI Recommendations', icon: <Sparkles size={17} />,       section: 'analytics' },
  { path: '/reports',       label: 'Reports & Export',    icon: <FileText size={17} />,         section: 'settings' },
  { path: '/notifications', label: 'Notifications',       icon: <Bell size={17} />,             section: 'settings' },
  { path: '/settings',      label: 'Settings',            icon: <Settings size={17} />,         section: 'settings' },
  { path: '/help',          label: 'Help & Support',      icon: <HelpCircle size={17} />,       section: 'settings' },
];

const vendorLinks = [
  { path: '/',              label: 'Store Dashboard',     icon: <LayoutDashboard size={17} />,  section: 'main' },
  { path: '/products',      label: 'My Products',         icon: <Package size={17} />,          section: 'main' },
  { path: '/orders',        label: 'Customer Orders',     icon: <ShoppingCart size={17} />,     section: 'main' },
  { path: '/inventory',     label: 'Inventory Control',   icon: <Database size={17} />,         section: 'analytics' },
  { path: '/forecast',      label: 'Demand Forecast',     icon: <Brain size={17} />,            section: 'analytics' },
  { path: '/analytics',     label: 'Sales Reports',       icon: <BarChart3 size={17} />,        section: 'analytics' },
  { path: '/reports',       label: 'Export Reports',      icon: <FileText size={17} />,         section: 'settings' },
  { path: '/notifications', label: 'Notifications',       icon: <Bell size={17} />,             section: 'settings' },
  { path: '/settings',      label: 'Store Profile',       icon: <Settings size={17} />,         section: 'settings' },
  { path: '/help',          label: 'Help & Support',      icon: <HelpCircle size={17} />,       section: 'settings' },
];

const customerLinks = [
  { path: '/',              label: 'Marketplace',         icon: <ShoppingBag size={17} />,      section: 'main' },
  { path: '/recommendations', label: 'For You',           icon: <Sparkles size={17} />,         section: 'main' },
  { path: '/orders',        label: 'My Orders',           icon: <ShoppingCart size={17} />,     section: 'main' },
  { path: '/notifications', label: 'Notifications',       icon: <Bell size={17} />,             section: 'settings' },
  { path: '/profile',       label: 'My Profile',          icon: <User size={17} />,             section: 'settings' },
  { path: '/settings',      label: 'Settings',            icon: <Settings size={17} />,         section: 'settings' },
  { path: '/help',          label: 'Help & Support',      icon: <HelpCircle size={17} />,       section: 'settings' },
];

const SectionLabel = ({ label }) => (
  <p className="px-4 mt-5 mb-2 text-[9px] font-extrabold uppercase tracking-widest text-slate-400">{label}</p>
);

const Sidebar = ({ isOpen }) => {
  const { userType } = useSelector((state) => state.auth);

  const links = userType === 'admin' ? adminLinks : userType === 'vendor' ? vendorLinks : customerLinks;
  const sections = [...new Set(links.map(l => l.section))];

  const sectionLabels = { main: 'Main', analytics: 'Analytics & AI', settings: 'Account' };

  return (
    <aside
      className={`glass fixed lg:sticky top-[65px] left-0 z-30 h-[calc(100vh-65px)] w-64 border-r border-white/20 dark:border-white/10 shadow-lg transform transition-transform duration-300 flex flex-col ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <div className="flex-1 overflow-y-auto no-scrollbar p-4">
        {sections.map(section => (
          <div key={section}>
            <SectionLabel label={sectionLabels[section] || section} />
            <ul className="space-y-1">
              {links.filter(l => l.section === section).map((link) => (
                <li key={link.path + link.label}>
                  <NavLink
                    to={link.path}
                    end={link.path === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-md shadow-teal-500/20'
                          : 'hover:bg-white/20 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-400'
                      }`
                    }
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="text-[10px] text-slate-400 text-center font-medium">
          © 2026 ShopSense Analytics
          <br />
          <span className="text-teal-500">v2.0 Milestone 2</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
