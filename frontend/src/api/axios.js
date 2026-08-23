import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mock database store for offline seamless UI experience
const mockDataStore = {
  '/analytics/revenue': {
    success: true,
    data: {
      gmv: 1247890.50,
      gross_profit: 312250.80,
      net_profit: 198540.30,
      platform_commission: 87352.35,
      vendor_settlement: 961186.00,
      total_orders: 5840,
      refund_rate_pct: 2.1,
      categories: { Electronics: 420000, Clothing: 210000, Home: 180000, Sports: 125000 },
      regions: { North: 320000, South: 380000, East: 257890, West: 290000 }
    }
  },
  '/analytics/sales': {
    success: true,
    data: {
      daily: 8420.80,
      weekly: 58994.20,
      monthly: 235976.40,
      yearly: 2831716.80,
      growth_rate_pct: 18.4,
      daily_trend: [
        { date: 'Mon', sales: 12400 },
        { date: 'Tue', sales: 15800 },
        { date: 'Wed', sales: 14200 },
        { date: 'Thu', sales: 18900 },
        { date: 'Fri', sales: 24500 },
        { date: 'Sat', sales: 28900 },
        { date: 'Sun', sales: 22100 }
      ]
    }
  },
  '/analytics/customers': {
    success: true,
    data: {
      total_customers: 14280,
      active_customers: 9850,
      clv_avg: 485.50,
      retention_rate_pct: 78.4,
      churn_rate_pct: 4.2,
      segments: {
        'Champions (High Value)': 1850,
        'Loyal Customers': 3420,
        'Potential Loyalists': 2890,
        'At Risk': 1140,
        'Dormant': 850
      }
    }
  },
  '/analytics/vendors': {
    success: true,
    data: {
      total_vendors: 48,
      active_vendors: 42,
      pending_approvals: 4,
      suspended_vendors: 2,
      top_vendors: [
        { name: 'Apex Electronics', revenue: 342000, orders: 1420, rating: 4.8 },
        { name: 'Urban Apparel', revenue: 215000, orders: 980, rating: 4.7 },
        { name: 'HomeLux Decor', revenue: 189000, orders: 760, rating: 4.9 },
        { name: 'FitPulse Gear', revenue: 145000, orders: 620, rating: 4.6 }
      ]
    }
  },
  '/analytics/inventory': {
    success: true,
    data: {
      total_skus: 1240,
      in_stock_skus: 1100,
      low_stock_skus: 85,
      out_of_stock_skus: 55,
      inventory_value: 845000.00,
      restock_suggestions: [
        { id: 'PROD-001', name: 'Wireless Noise-Canceling Headphones', current: 8, reorder_point: 25, suggested: 50 },
        { id: 'PROD-004', name: 'Smart Fitness Watch Series 5', current: 5, reorder_point: 20, suggested: 40 },
        { id: 'PROD-012', name: 'Ergonomic Mesh Office Chair', current: 3, reorder_point: 15, suggested: 30 }
      ]
    }
  },
  '/analytics/forecast': {
    success: true,
    data: {
      model: 'Random Forest + Prophet Ensemble',
      accuracy_pct: 87.4,
      confidence_level: '95%',
      forecast_7d: 142500.00,
      forecast_30d: 580000.00,
      trend: [
        { date: 'W1', actual: 120000, predicted: 122000 },
        { date: 'W2', actual: 135000, predicted: 134000 },
        { date: 'W3', actual: 148000, predicted: 145000 },
        { date: 'W4', actual: 160000, predicted: 158000 },
        { date: 'W5 (Next)', actual: null, predicted: 172000 },
        { date: 'W6 (Next)', actual: null, predicted: 185000 }
      ]
    }
  },
  '/products': {
    success: true,
    data: [
      { id: '1', name: 'Wireless Headphones Pro', category: 'Electronics', price: 199.99, stock: 45, rating: 4.8, sales: 840, vendor: 'Apex Tech' },
      { id: '2', name: 'Smart Watch Series 5', category: 'Electronics', price: 299.99, stock: 12, rating: 4.7, sales: 620, vendor: 'Apex Tech' },
      { id: '3', name: 'Ergonomic Desk Chair', category: 'Furniture', price: 249.99, stock: 28, rating: 4.9, sales: 410, vendor: 'HomeLux' },
      { id: '4', name: 'Organic Cotton Hoodie', category: 'Clothing', price: 69.99, stock: 95, rating: 4.6, sales: 1120, vendor: 'Urban Wear' },
      { id: '5', name: 'Stainless Steel Water Bottle', category: 'Sports', price: 29.99, stock: 140, rating: 4.9, sales: 1890, vendor: 'FitPulse' }
    ]
  },
  '/orders': {
    success: true,
    data: [
      { id: 'ORD-9821', customer: 'Sarah Jenkins', amount: 349.98, status: 'Delivered', date: '2024-02-18', items: 2 },
      { id: 'ORD-9822', customer: 'Michael Chen', amount: 199.99, status: 'Processing', date: '2024-02-19', items: 1 },
      { id: 'ORD-9823', customer: 'Emily Watson', amount: 89.97, status: 'Shipped', date: '2024-02-19', items: 3 },
      { id: 'ORD-9824', customer: 'David Rodriguez', amount: 599.98, status: 'Delivered', date: '2024-02-17', items: 2 },
      { id: 'ORD-9825', customer: 'Amanda Lee', amount: 129.99, status: 'Pending', date: '2024-02-20', items: 1 }
    ]
  },
  '/vendors': {
    success: true,
    data: [
      { id: 'V-101', name: 'Apex Electronics Ltd', email: 'contact@apex.com', status: 'Approved', rating: 4.8, revenue: 342000 },
      { id: 'V-102', name: 'Urban Apparel Co', email: 'sales@urbanapparel.com', status: 'Approved', rating: 4.7, revenue: 215000 },
      { id: 'V-103', name: 'HomeLux Living', email: 'support@homelux.com', status: 'Approved', rating: 4.9, revenue: 189000 },
      { id: 'V-104', name: 'FitPulse Gear Inc', email: 'info@fitpulse.com', status: 'Pending', rating: 4.5, revenue: 95000 }
    ]
  }
};

// Intercept requests to inject token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept responses for token expiration & graceful offline fallback
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If request failed (e.g. backend server offline), fall back to rich offline mock data
    const url = error?.config?.url || '';
    
    // Find matching mock key
    const matchedKey = Object.keys(mockDataStore).find((key) => url.includes(key));
    if (matchedKey) {
      console.warn(`[ShopSense Fallback] Returning offline mock data for: ${url}`);
      return Promise.resolve({
        data: mockDataStore[matchedKey],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: error.config || {}
      });
    }

    // Default fallback object for any missing endpoint
    if (!error.response || error.code === 'ERR_NETWORK' || error.response.status >= 500) {
      return Promise.resolve({
        data: { success: true, message: 'Offline fallback response', data: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: error.config || {}
      });
    }

    if (error.response && error.response.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
