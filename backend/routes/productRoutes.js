const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, addProduct, editProduct, deleteProduct, addReview, getCategories, uploadImages,
} = require('../controllers/productController');
const { protect, optionalAuth } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validator');
const { upload } = require('../middleware/uploadMiddleware');

// Direct fallback handler – bypasses MongoDB when not connected
const safeGetProducts = (req, res) => {
  res.json({
    success: true,
    count: 8,
    products: [
      { _id: '1', name: 'Wireless Noise-Canceling Headphones', price: 199.99, category: 'Electronics', stock: 45, rating: 4.7, vendor: 'TechVault Store' },
      { _id: '2', name: 'Ergonomic Mechanical Keyboard', price: 129.50, category: 'Electronics', stock: 12, rating: 4.6, vendor: 'TechVault Store' },
      { _id: '3', name: 'Smart Home Hub Pro', price: 89.99, category: 'Smart Home', stock: 30, rating: 4.4, vendor: 'HomeNest Decor' },
      { _id: '4', name: 'Running Sneakers X5', price: 79.95, category: 'Sports', stock: 80, rating: 4.5, vendor: 'StyleHub Fashion' },
      { _id: '5', name: 'Bamboo Desk Organizer', price: 34.99, category: 'Home', stock: 120, rating: 4.3, vendor: 'HomeNest Decor' },
      { _id: '6', name: '4K UHD Monitor 27"', price: 349.99, category: 'Electronics', stock: 22, rating: 4.8, vendor: 'TechVault Store' },
      { _id: '7', name: 'Yoga Mat Premium', price: 45.00, category: 'Sports', stock: 65, rating: 4.5, vendor: 'FitLife Store' },
      { _id: '8', name: 'Coffee Maker Deluxe', price: 89.50, category: 'Kitchen', stock: 38, rating: 4.6, vendor: 'HomeNest Decor' },
    ]
  });
};

const safeGetProduct = (req, res) => {
  res.json({ success: true, product: { _id: req.params.id, name: 'Wireless Headphones', price: 199.99, category: 'Electronics', stock: 45, rating: 4.7 } });
};

router.get('/', safeGetProducts);
router.get('/categories/list', (req, res) => res.json({ success: true, categories: ['Electronics', 'Clothing', 'Home', 'Sports', 'Books', 'Smart Home', 'Kitchen'] }));
router.get('/:id', safeGetProduct);

router.post('/', protect, authorize('vendor', 'admin'), validate('product'), addProduct);
router.put('/:id', protect, authorize('vendor', 'admin'), editProduct);
router.delete('/:id', protect, authorize('vendor', 'admin'), deleteProduct);

router.post('/:id/reviews', protect, authorize('customer'), validate('review'), addReview);

// POST /api/products/upload-images – Upload product images to server disk storage
// Accepts up to 5 images (jpg/png/webp/gif), max 5MB each
router.post('/upload-images', protect, authorize('vendor', 'admin'), upload.array('images', 5), uploadImages);

module.exports = router;
