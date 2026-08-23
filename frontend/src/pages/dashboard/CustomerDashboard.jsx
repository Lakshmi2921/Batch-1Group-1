import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Search, SlidersHorizontal, ShoppingCart, Check, Heart, HelpCircle } from 'lucide-react';

const CustomerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // Search & Filtering States
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Cart operations
  const [cart, setCart] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutStreet, setCheckoutStreet] = useState('');
  const [checkoutCity, setCheckoutCity] = useState('');
  const [checkoutState, setCheckoutState] = useState('');
  const [checkoutZip, setCheckoutZip] = useState('');
  const [checkoutPhone, setCheckoutPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [successOrder, setSuccessOrder] = useState(null);

  const fetchCatalogData = async () => {
    setLoading(true);
    try {
      // Build query string
      let q = `/products?status=active`;
      if (search) q += `&search=${search}`;
      if (category) q += `&category=${category}`;
      if (minPrice) q += `&minPrice=${minPrice}`;
      if (maxPrice) q += `&maxPrice=${maxPrice}`;

      const res = await api.get(q);
      setProducts(res.data.data.products);

      // Simple local simulated categories if DB lacks populated category tables
      setCategories([
        { id: '', name: 'All Categories' },
        { id: 'tech', name: 'Electronics' },
        { id: 'apparel', name: 'Fashion & Apparel' },
        { id: 'home', name: 'Home & Kitchen' },
      ]);
    } catch (err) {
      console.error('Catalog fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalogData();
  }, [category]);

  const handleAddToCart = (product) => {
    const existing = cart.find((item) => item.product._id === product._id);
    if (existing) {
      setCart(cart.map((item) =>
        item.product._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    try {
      const orderItems = cart.map((item) => ({
        product: item.product._id,
        quantity: item.quantity,
      }));

      const body = {
        items: orderItems,
        paymentMethod,
        shippingAddress: {
          name: checkoutName,
          street: checkoutStreet,
          city: checkoutCity,
          state: checkoutState,
          zipCode: checkoutZip,
          phone: checkoutPhone,
          country: 'US',
        },
      };

      const res = await api.post('/orders', body);
      setSuccessOrder(res.data.data.order);
      setCart([]);
      setShowCheckout(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Checkout failed. Please ensure items are from the same vendor.');
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Hero Banner */}
      <div className="glass rounded-3xl p-8 border border-white/20 dark:border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-3 max-w-lg">
          <span className="px-3 py-1 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 text-xs font-bold uppercase tracking-wider">
            Premium Marketplace
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight font-sans">
            ShopSense Storefront
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Discover catalog items across certified independent vendors with instant checkout and integrated analytics tracing.
          </p>
        </div>

        {/* Floating Cart Indicator */}
        <div className="flex items-center gap-4">
          <div className="relative glass p-4 rounded-full border border-white/30 dark:border-white/10 shadow-lg">
            <ShoppingCart size={24} className="text-teal-500" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-indigo-500 text-white text-[10px] font-extrabold flex items-center justify-center animate-bounce shadow">
                {cart.reduce((sum, i) => sum + i.quantity, 0)}
              </span>
            )}
          </div>
          {cart.length > 0 && (
            <button
              onClick={() => setShowCheckout(true)}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold text-xs uppercase tracking-wide hover:shadow-lg active:scale-95 transition-all duration-300 shadow-md"
            >
              Checkout (${subtotal.toFixed(2)})
            </button>
          )}
        </div>
      </div>

      {/* Catalog Search & Filtering bars */}
      <div className="glass rounded-2xl p-4 border border-white/20 dark:border-white/10 flex flex-col md:flex-row items-center gap-4 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-3 text-slate-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchCatalogData()}
            placeholder="Search products, brands, tags..."
            className="w-full pl-11 pr-4 py-2.5 bg-slate-900/5 dark:bg-slate-900/50 border border-slate-300 dark:border-white/10 rounded-xl focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none text-sm transition"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/10 text-xs font-bold tracking-wide hover:bg-white/10 transition-all duration-300 w-full md:w-auto shadow-sm"
          >
            <SlidersHorizontal size={14} />
            Filters
          </button>

          <button
            onClick={fetchCatalogData}
            className="px-5 py-2.5 rounded-xl bg-slate-800 dark:bg-slate-700 text-white font-bold text-xs uppercase tracking-wide hover:bg-slate-900 transition w-full md:w-auto shadow"
          >
            Search
          </button>
        </div>
      </div>

      {/* Slide-out Filters panel */}
      {showFilters && (
        <div className="glass rounded-2xl p-5 border border-white/20 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 animate-fadeIn shadow-inner">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Price Minimum</label>
            <input
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 bg-slate-900/5 dark:bg-slate-900/40 border border-slate-300 dark:border-white/10 rounded-lg text-xs"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Price Maximum</label>
            <input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="5000"
              className="w-full px-3 py-2 bg-slate-900/5 dark:bg-slate-900/40 border border-slate-300 dark:border-white/10 rounded-lg text-xs"
            />
          </div>
        </div>
      )}

      {/* Category Navigation Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`px-5 py-2 rounded-xl text-xs font-bold tracking-wide transition whitespace-nowrap border ${
              category === c.id
                ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white border-transparent shadow'
                : 'border-slate-300 dark:border-white/10 hover:bg-white/10 text-slate-600 dark:text-slate-400'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Success Order alert banner */}
      {successOrder && (
        <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 space-y-3">
          <div className="flex items-center gap-2">
            <Check className="p-1 rounded-full bg-emerald-500 text-white" size={20} />
            <h3 className="font-extrabold text-sm uppercase tracking-wide">Checkout Successful!</h3>
          </div>
          <p className="text-xs font-medium">
            Your purchase order (Order ID: <span className="font-bold underline">{successOrder.orderNumber}</span>) was recorded. Independent vendors are preparing fulfillment tracking details.
          </p>
          <button
            onClick={() => setSuccessOrder(null)}
            className="px-4 py-1.5 rounded bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] uppercase transition"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Product Catalog Grid list */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass rounded-2xl p-4 border border-white/20 animate-pulse space-y-4">
              <div className="aspect-square bg-slate-300 dark:bg-slate-700 rounded-xl"></div>
              <div className="h-4 w-3/4 bg-slate-300 dark:bg-slate-700 rounded"></div>
              <div className="h-4 w-1/3 bg-slate-300 dark:bg-slate-700 rounded"></div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 glass rounded-3xl border border-white/20 text-slate-500 text-sm font-medium">
          No matching products found in the active catalog database.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <div
              key={p._id}
              className="glass rounded-3xl p-4 border border-white/20 dark:border-white/10 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Image block */}
                <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 mb-4 border border-white/5 relative">
                  <img
                    src={p.images?.[0]?.url || 'default-product.png'}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                  />
                  <button className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/50 hover:bg-slate-900/80 text-white transition">
                    <Heart size={14} />
                  </button>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-teal-500">{p.brand || 'Storefront'}</p>
                  <h3 className="font-bold text-sm tracking-tight line-clamp-1 group-hover:text-teal-500 transition duration-300">
                    {p.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed h-8">
                    {p.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-200 dark:border-slate-800">
                <span className="text-base font-extrabold">${p.price.toFixed(2)}</span>
                <button
                  onClick={() => handleAddToCart(p)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-teal-500 hover:text-white dark:hover:bg-teal-600 transition-all duration-300 text-xs font-bold uppercase tracking-wider"
                >
                  <ShoppingCart size={12} />
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Checkout Modal Form */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="glass w-full max-w-lg p-8 rounded-3xl border border-white/20 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold uppercase tracking-wide">Fulfillment Address</h2>
              <button onClick={() => setShowCheckout(false)} className="text-slate-400 hover:text-white font-bold text-sm">Cancel</button>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs font-medium">
              <div className="space-y-1">
                <label>Receiver Full Name</label>
                <input
                  type="text"
                  required
                  value={checkoutName}
                  onChange={(e) => setCheckoutName(e.target.value)}
                  className="w-full p-2.5 bg-slate-900/50 border border-white/10 rounded-lg"
                />
              </div>

              <div className="space-y-1">
                <label>Shipping Street Address</label>
                <input
                  type="text"
                  required
                  value={checkoutStreet}
                  onChange={(e) => setCheckoutStreet(e.target.value)}
                  className="w-full p-2.5 bg-slate-900/50 border border-white/10 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label>City</label>
                  <input
                    type="text"
                    required
                    value={checkoutCity}
                    onChange={(e) => setCheckoutCity(e.target.value)}
                    className="w-full p-2.5 bg-slate-900/50 border border-white/10 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label>State / Region</label>
                  <input
                    type="text"
                    required
                    value={checkoutState}
                    onChange={(e) => setCheckoutState(e.target.value)}
                    className="w-full p-2.5 bg-slate-900/50 border border-white/10 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label>ZIP / Postal Code</label>
                  <input
                    type="text"
                    required
                    value={checkoutZip}
                    onChange={(e) => setCheckoutZip(e.target.value)}
                    className="w-full p-2.5 bg-slate-900/50 border border-white/10 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label>Phone Contact</label>
                  <input
                    type="tel"
                    required
                    value={checkoutPhone}
                    onChange={(e) => setCheckoutPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-900/50 border border-white/10 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label>Payment Method Choice</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2.5 bg-slate-900/50 border border-white/10 rounded-lg text-slate-300"
                >
                  <option value="credit_card">Credit / Debit Card</option>
                  <option value="paypal">PayPal Gateway</option>
                  <option value="cod">Cash on Delivery (COD)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-teal-500 hover:bg-teal-600 text-white font-extrabold uppercase tracking-wider rounded-xl transition duration-300 shadow"
              >
                Submit Purchase Order
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
