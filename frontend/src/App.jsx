import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';
import ToastContainer from './components/common/Toast';

// Public Pages
import LandingPage from './pages/LandingPage';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Dashboards
import AdminDashboard from './pages/dashboard/AdminDashboard';
import VendorDashboard from './pages/dashboard/VendorDashboard';
import CustomerDashboard from './pages/dashboard/CustomerDashboard';

// Other Modules
import InventoryDashboard from './pages/inventory/InventoryDashboard';
import ForecastDashboard from './pages/inventory/ForecastDashboard';
import SegmentationDashboard from './pages/analytics/SegmentationDashboard';
import CustomerAnalyticsPage from './pages/analytics/CustomerAnalyticsPage';
import RecommendationPage from './pages/recommendations/RecommendationPage';
import ReportsPage from './pages/reports/ReportsPage';
import ProductsPage from './pages/products/ProductsPage';
import OrdersPage from './pages/orders/OrdersPage';
import VendorsPage from './pages/vendors/VendorsPage';
import BusinessIntelligence from './pages/bi/BusinessIntelligence';
import SettingsPage from './pages/settings/SettingsPage';
import ProfilePage from './pages/profile/ProfilePage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import HelpPage from './pages/help/HelpPage';
import NotFound from './pages/errors/NotFound';

const App = () => {
  const { isAuthenticated, userType } = useSelector((state) => state.auth);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const getDashboard = () => {
    if (userType === 'admin') return <AdminDashboard />;
    if (userType === 'vendor') return <VendorDashboard />;
    return <CustomerDashboard />;
  };

  return (
    <Router>
      <div className="bg-lightBg dark:bg-darkBg text-slate-800 dark:text-slate-100 min-h-screen transition-colors duration-300">
        <ToastContainer />
        <Routes>
          {/* Public Landing Route */}
          <Route
            path="/welcome"
            element={!isAuthenticated ? <LandingPage /> : <Navigate to="/" />}
          />

          {/* Auth routes */}
          <Route
            path="/login"
            element={!isAuthenticated ? <Login /> : <Navigate to="/" />}
          />
          <Route
            path="/register"
            element={!isAuthenticated ? <Register /> : <Navigate to="/" />}
          />

          {/* Private wrapped shell routes */}
          <Route
            path="/*"
            element={
              isAuthenticated ? (
                <div className="min-h-screen flex flex-col">
                  <Navbar onToggleSidebar={toggleSidebar} />
                  <div className="flex flex-1 relative">
                    <Sidebar isOpen={sidebarOpen} />
                    <main className="flex-1 min-w-0 overflow-y-auto bg-slate-900/5 dark:bg-slate-950/20">
                      <Routes>
                        <Route path="/" element={getDashboard()} />
                        <Route path="/products" element={<ProductsPage />} />
                        <Route path="/orders" element={<OrdersPage />} />
                        <Route path="/vendors" element={<VendorsPage />} />
                        <Route path="/inventory" element={<InventoryDashboard />} />
                        <Route path="/forecast" element={<ForecastDashboard />} />
                        <Route path="/segmentation" element={<SegmentationDashboard />} />
                        <Route path="/customers" element={<CustomerAnalyticsPage />} />
                        <Route path="/recommendations" element={<RecommendationPage />} />
                        <Route path="/reports" element={<ReportsPage />} />
                        <Route path="/bi" element={<BusinessIntelligence />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/notifications" element={<NotificationsPage />} />
                        <Route path="/help" element={<HelpPage />} />
                        {/* Fallback */}
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </main>
                  </div>
                </div>
              ) : (
                <Navigate to="/welcome" />
              )
            }
          />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
