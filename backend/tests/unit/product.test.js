const Product = require('../../models/Product');
const mongoose = require('mongoose');

describe('Product Schema Validation Unit Tests', () => {
  it('should reject creation if required product name field is empty', async () => {
    const p = new Product({
      price: 99.99,
      stock: 50
    });

    let err = null;
    try {
      await p.validate();
    } catch (e) {
      err = e;
    }
    expect(err).not.toBeNull();
    expect(err.errors.name).toBeDefined();
  });

  it('should validate correctly when all required attributes are set', async () => {
    const p = new Product({
      name: 'Smart watch unit test item',
      description: 'A high quality smart watch for unit testing',
      sku: 'SKU-SMART-WATCH-TEST-001',
      price: 120.00,
      stock: 10,
      vendor: new mongoose.Types.ObjectId(),
      category: new mongoose.Types.ObjectId(),
    });

    let err = null;
    try {
      await p.validate();
    } catch (e) {
      err = e;
    }
    expect(err).toBeNull();
  });
});
