import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import { Search, Plus, Edit, Trash2, Star } from 'lucide-react';

const ProductsPage = () => {
  const { userType } = useSelector((state) => state.auth);
  
  // Catalog state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  // Form modals state
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  // Review modal state
  const [reviewsModalOpen, setReviewsModalOpen] = useState(false);
  const [reviewsProduct, setReviewsProduct] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [brand, setBrand] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [variants, setVariants] = useState([{ name: 'Color', value: 'Default' }]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `/products?page=${page}&sort=${sort}`;
      if (search) url += `&search=${search}`;
      if (category) url += `&category=${category}`;
      
      const res = await api.get(url);
      setProducts(res.data.data.products);
      setPages(res.data.data.pagination?.pages || 1);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/products/categories/list');
      setCategories(res.data.data.categories || []);
    } catch (err) {
      // Fallback
      setCategories([
        { _id: 'tech', name: 'Electronics' },
        { _id: 'apparel', name: 'Fashion & Apparel' },
        { _id: 'home', name: 'Home & Kitchen' }
      ]);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, category, sort]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setStock('');
    setBrand('');
    setSku('');
    setBarcode('');
    setCategoryId('');
    setImageUrl('');
    setVariants([{ name: 'Color', value: 'Default' }]);
    setSelectedProduct(null);
    setIsEditing(false);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsEditing(false);
    setModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setSelectedProduct(p);
    setName(p.name || '');
    setDescription(p.description || '');
    setPrice(p.price || '');
    setStock(p.stock || '');
    setBrand(p.brand || '');
    setSku(p.sku || '');
    setBarcode(p.barcode || '');
    setCategoryId(p.category?._id || p.category || '');
    setImageUrl(p.images?.[0]?.url || '');
    setVariants(p.variants && p.variants.length > 0 ? p.variants : [{ name: 'Color', value: 'Default' }]);
    setIsEditing(true);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const productData = {
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      brand,
      sku,
      barcode,
      category: categoryId,
      images: imageUrl ? [{ url: imageUrl, isDefault: true }] : [],
      variants
    };

    try {
      if (isEditing) {
        await api.put(`/products/${selectedProduct._id}`, productData);
      } else {
        await api.post('/products', productData);
      }
      setModalOpen(false);
      resetForm();
      fetchProducts();
    } catch (err) {
      alert('Save failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleAddVariant = () => {
    setVariants([...variants, { name: '', value: '' }]);
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const handleRemoveVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleShowReviews = (p) => {
    setReviewsProduct(p);
    setReviewsModalOpen(true);
  };

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="glass rounded-3xl p-8 border border-white/20 dark:border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight font-sans">Product Catalogue</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {userType === 'admin' ? 'Manage global system catalogue inventory listings' : 'Configure, update, and manage your storefront product inventory listings.'}
          </p>
        </div>

        {userType !== 'customer' && (
          <button onClick={handleOpenAdd} className="btn-primary flex items-center gap-2">
            <Plus size={16} />
            Create Product
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="glass rounded-2xl p-4 border border-white/20 dark:border-white/10 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchProducts()}
            placeholder="Search products by title, brand, SKU..."
            className="w-full pl-11 pr-4 py-3 bg-slate-900/5 dark:bg-slate-900/50 border border-slate-300 dark:border-white/10 rounded-xl focus:border-teal-500 outline-none text-sm transition"
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-3 bg-slate-900/5 dark:bg-slate-900/50 border border-slate-300 dark:border-white/10 rounded-xl text-xs font-semibold focus:border-teal-500 outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-3 bg-slate-900/5 dark:bg-slate-900/50 border border-slate-300 dark:border-white/10 rounded-xl text-xs font-semibold focus:border-teal-500 outline-none"
          >
            <option value="-createdAt">Newest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>
      </div>

      {/* Grid of Catalog Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass rounded-3xl p-4 border border-white/20 animate-pulse space-y-4">
              <div className="aspect-square bg-slate-300 dark:bg-slate-800 rounded-2xl"></div>
              <div className="h-4 w-3/4 bg-slate-300 dark:bg-slate-800 rounded"></div>
              <div className="h-4 w-1/2 bg-slate-300 dark:bg-slate-800 rounded"></div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 glass rounded-3xl border border-white/20 text-slate-500 text-sm font-medium">
          No products matched the active queries. Let's create one!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <div key={p._id} className="glass rounded-3xl p-4 border border-white/20 dark:border-white/10 hover:shadow-xl transition flex flex-col justify-between group">
              <div>
                <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 relative mb-4">
                  <img
                    src={p.images?.[0]?.url || 'https://via.placeholder.com/300?text=Product+Image'}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-2 right-2 flex flex-col gap-1">
                    <Badge value={p.status || 'Active'} />
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-teal-500">{p.brand || 'Store Brand'}</p>
                  <h3 className="font-bold text-sm tracking-tight line-clamp-1">{p.name}</h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2 h-8 leading-relaxed">{p.description}</p>
                  <div className="flex gap-2 pt-2 text-[10px] text-slate-500 font-mono">
                    <span>SKU: {p.sku || 'N/A'}</span>
                    <span>•</span>
                    <span>Stock: {p.stock}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-base font-extrabold">${p.price?.toFixed(2)}</span>
                
                <div className="flex gap-1.5">
                  <button
                    onClick={() => handleShowReviews(p)}
                    className="p-2 rounded-lg bg-white/10 text-slate-300 hover:text-amber-400 transition"
                    title="View Reviews"
                  >
                    <Star size={14} fill={p.rating > 0 ? "currentColor" : "none"} />
                  </button>

                  {userType !== 'customer' && (
                    <>
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="p-2 rounded-lg bg-teal-500/20 text-teal-400 hover:bg-teal-500 hover:text-white transition"
                        title="Edit Item"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(p._id)}
                        className="p-2 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white transition"
                        title="Delete Item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} pages={pages} onPageChange={setPage} />

      {/* Create / Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={isEditing ? 'Modify Catalogue Entry' : 'New Catalogue Entry'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-6 text-xs font-semibold">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-slate-400 uppercase tracking-wider">Product Name</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="input-field" placeholder="Premium Tech Gadget" />
            </div>

            <div className="space-y-2">
              <label className="text-slate-400 uppercase tracking-wider">Brand Name</label>
              <input type="text" required value={brand} onChange={(e) => setBrand(e.target.value)} className="input-field" placeholder="Zenith" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-slate-400 uppercase tracking-wider">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input-field h-20 resize-none" placeholder="Enter clean product specifications details..." />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-slate-400 uppercase tracking-wider">Price ($ USD)</label>
              <input type="number" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} className="input-field" placeholder="99.99" />
            </div>

            <div className="space-y-2">
              <label className="text-slate-400 uppercase tracking-wider">Stock Qty</label>
              <input type="number" required value={stock} onChange={(e) => setStock(e.target.value)} className="input-field" placeholder="100" />
            </div>

            <div className="space-y-2">
              <label className="text-slate-400 uppercase tracking-wider">Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input-field text-slate-400">
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-slate-400 uppercase tracking-wider">Unique SKU Code</label>
              <input type="text" value={sku} onChange={(e) => setSku(e.target.value)} className="input-field" placeholder="SKU-TECH-123" />
            </div>

            <div className="space-y-2">
              <label className="text-slate-400 uppercase tracking-wider">Barcode Identification</label>
              <input type="text" value={barcode} onChange={(e) => setBarcode(e.target.value)} className="input-field" placeholder="012345678912" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-slate-400 uppercase tracking-wider">Image Resource Link</label>
            <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="input-field" placeholder="https://images.unsplash.com/photo-..." />
          </div>

          {/* Variants management */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">Product Variants & Attributes</span>
              <button type="button" onClick={handleAddVariant} className="px-3 py-1 bg-white/10 rounded-lg text-[10px] font-bold uppercase transition hover:bg-white/20">Add Variant</button>
            </div>

            {variants.map((v, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input type="text" placeholder="Type (e.g. Color)" value={v.name} onChange={(e) => handleVariantChange(i, 'name', e.target.value)} className="input-field py-1.5" />
                <input type="text" placeholder="Value (e.g. Blue)" value={v.value} onChange={(e) => handleVariantChange(i, 'value', e.target.value)} className="input-field py-1.5" />
                <button type="button" onClick={() => handleRemoveVariant(i)} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Product</button>
          </div>
        </form>
      </Modal>

      {/* Reviews Modal */}
      <Modal isOpen={reviewsModalOpen} onClose={() => setReviewsModalOpen(false)} title={`Reviews for ${reviewsProduct?.name}`}>
        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
          {!reviewsProduct?.reviews || reviewsProduct.reviews.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No product review feedback entries recorded.
            </div>
          ) : (
            reviewsProduct.reviews.map((r, i) => (
              <div key={i} className="p-4 rounded-2xl border border-white/5 bg-white/5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">{r.user?.name || 'Customer'}</span>
                  <span className="flex items-center gap-0.5 text-amber-400">
                    <Star size={12} fill="currentColor" /> {r.rating}/5
                  </span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed font-medium">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
};

export default ProductsPage;
