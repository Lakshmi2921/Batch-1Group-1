/**
 * product.api.test.js – API Contract Tests for Product Routes
 * ShopSense Milestone 1 & 2 – Product Catalogue
 */
const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');

const buildApp = () => {
  const app = express();
  app.use(express.json());

  // Mock product store
  const products = [
    { _id: 'prod_001', name: 'Wireless Headphones', price: 199.99, stock: 50, status: 'active', category: 'electronics', brand: 'Sony', averageRating: 4.5, totalSold: 320 },
    { _id: 'prod_002', name: 'Running Shoes', price: 89.99, stock: 5, status: 'active', category: 'sports', brand: 'Nike', averageRating: 4.2, totalSold: 180 },
    { _id: 'prod_003', name: 'Draft Product', price: 29.99, stock: 100, status: 'draft', category: 'home', brand: 'Generic', averageRating: 0, totalSold: 0 },
  ];

  // GET /api/products – List with filters
  app.get('/api/products', (req, res) => {
    const { status, search, minPrice, maxPrice, page = 1, limit = 10, sort } = req.query;
    let result = [...products];

    if (status) result = result.filter(p => p.status === status);
    if (search) result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    if (minPrice) result = result.filter(p => p.price >= parseFloat(minPrice));
    if (maxPrice) result = result.filter(p => p.price <= parseFloat(maxPrice));
    if (sort === 'price_asc') result.sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') result.sort((a, b) => b.price - a.price);

    const start = (page - 1) * limit;
    const paginated = result.slice(start, start + parseInt(limit));

    res.status(200).json({
      success: true,
      data: { products: paginated, pagination: { page: parseInt(page), limit: parseInt(limit), total: result.length } },
    });
  });

  // GET /api/products/:id
  app.get('/api/products/:id', (req, res) => {
    const p = products.find(x => x._id === req.params.id);
    if (!p) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, data: { product: p } });
  });

  // POST /api/products
  app.post('/api/products', (req, res) => {
    const { name, price, description, sku, vendor, category } = req.body;
    if (!name || !price || !sku || !vendor || !category) {
      return res.status(400).json({ success: false, message: 'Missing required fields: name, price, sku, vendor, category' });
    }
    if (price < 0) {
      return res.status(400).json({ success: false, message: 'Price cannot be negative' });
    }
    const newProduct = { _id: `prod_${Date.now()}`, name, price, description, sku, vendor, category, status: 'draft' };
    products.push(newProduct);
    res.status(201).json({ success: true, data: { product: newProduct } });
  });

  // PUT /api/products/:id
  app.put('/api/products/:id', (req, res) => {
    const idx = products.findIndex(x => x._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Product not found' });
    Object.assign(products[idx], req.body);
    res.status(200).json({ success: true, data: { product: products[idx] } });
  });

  // DELETE /api/products/:id
  app.delete('/api/products/:id', (req, res) => {
    const idx = products.findIndex(x => x._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Product not found' });
    products.splice(idx, 1);
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  });

  // GET /api/products/:id/reviews
  app.get('/api/products/:id/reviews', (req, res) => {
    const p = products.find(x => x._id === req.params.id);
    if (!p) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({
      success: true,
      data: { reviews: [{ rating: 5, comment: 'Great product!', reviewer: 'Customer A' }], averageRating: p.averageRating },
    });
  });

  return app;
};

describe('Product API Contract Tests', () => {
  let app;
  beforeAll(() => { app = buildApp(); });

  // ── List Products ──────────────────────────────────────────────────────────
  describe('GET /api/products', () => {
    it('should return 200 with product list', async () => {
      const res = await request(app).get('/api/products').expect(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.products)).toBe(true);
      expect(res.body.data.pagination).toBeDefined();
    });

    it('should filter by status=active', async () => {
      const res = await request(app).get('/api/products?status=active').expect(200);
      expect(res.body.data.products.every(p => p.status === 'active')).toBe(true);
    });

    it('should filter by search keyword', async () => {
      const res = await request(app).get('/api/products?search=headphones').expect(200);
      expect(res.body.data.products.length).toBeGreaterThan(0);
      expect(res.body.data.products[0].name.toLowerCase()).toContain('headphone');
    });

    it('should filter by minPrice and maxPrice', async () => {
      const res = await request(app).get('/api/products?minPrice=50&maxPrice=150').expect(200);
      res.body.data.products.forEach(p => {
        expect(p.price).toBeGreaterThanOrEqual(50);
        expect(p.price).toBeLessThanOrEqual(150);
      });
    });

    it('should sort by price ascending', async () => {
      const res = await request(app).get('/api/products?sort=price_asc').expect(200);
      const prices = res.body.data.products.map(p => p.price);
      for (let i = 1; i < prices.length; i++) {
        expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
      }
    });

    it('should return pagination metadata', async () => {
      const res = await request(app).get('/api/products?page=1&limit=2').expect(200);
      expect(res.body.data.pagination.page).toBe(1);
      expect(res.body.data.pagination.limit).toBe(2);
      expect(res.body.data.pagination.total).toBeDefined();
    });
  });

  // ── Get Single Product ─────────────────────────────────────────────────────
  describe('GET /api/products/:id', () => {
    it('should return 200 with product data for valid id', async () => {
      const res = await request(app).get('/api/products/prod_001').expect(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.product._id).toBe('prod_001');
      expect(res.body.data.product.name).toBeDefined();
    });

    it('should return 404 for non-existent product', async () => {
      const res = await request(app).get('/api/products/nonexistent_999').expect(404);
      expect(res.body.success).toBe(false);
    });
  });

  // ── Create Product ─────────────────────────────────────────────────────────
  describe('POST /api/products', () => {
    it('should return 201 on successful product creation', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({
          name: 'New Test Product',
          price: 49.99,
          description: 'Test description',
          sku: 'TEST-SKU-NEW',
          vendor: 'vendor_001',
          category: 'electronics',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.product.name).toBe('New Test Product');
    });

    it('should return 400 when name is missing', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({ price: 49.99, sku: 'SKU-001', vendor: 'v1', category: 'cat1' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 when price is missing', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({ name: 'Test', sku: 'SKU-002', vendor: 'v1', category: 'cat1' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for negative price', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({ name: 'Negative', price: -10, sku: 'SKU-NEG', vendor: 'v1', category: 'cat1' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should default new product status to draft', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({ name: 'Draft Test', price: 25, sku: 'DRAFT-001', vendor: 'v1', category: 'cat1' })
        .expect(201);

      expect(res.body.data.product.status).toBe('draft');
    });
  });

  // ── Update Product ─────────────────────────────────────────────────────────
  describe('PUT /api/products/:id', () => {
    it('should return 200 on successful update', async () => {
      const res = await request(app)
        .put('/api/products/prod_002')
        .send({ price: 79.99 })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.product.price).toBe(79.99);
    });

    it('should return 404 when updating non-existent product', async () => {
      const res = await request(app)
        .put('/api/products/nonexistent_id')
        .send({ price: 100 })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  // ── Delete Product ─────────────────────────────────────────────────────────
  describe('DELETE /api/products/:id', () => {
    it('should return 200 on successful deletion', async () => {
      const res = await request(app)
        .delete('/api/products/prod_003')
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('should return 404 when deleting non-existent product', async () => {
      const res = await request(app)
        .delete('/api/products/nonexistent_id')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  // ── Product Reviews ────────────────────────────────────────────────────────
  describe('GET /api/products/:id/reviews', () => {
    it('should return 200 with reviews and averageRating', async () => {
      const res = await request(app)
        .get('/api/products/prod_001/reviews')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.reviews)).toBe(true);
      expect(res.body.data.averageRating).toBeDefined();
    });

    it('should return 404 for product not found', async () => {
      const res = await request(app)
        .get('/api/products/ghost_product/reviews')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
