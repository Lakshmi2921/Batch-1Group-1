const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load Env
dotenv.config({ path: path.join(__dirname, '../.env') });

const Admin = require('../models/Admin');
const Vendor = require('../models/Vendor');
const Customer = require('../models/Customer');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const Order = require('../models/Order');
const Sales = require('../models/Sales');
const Transaction = require('../models/Transaction');
const Forecast = require('../models/Forecast');
const Recommendation = require('../models/Recommendation');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/shopsense', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Clearing existing data...');
    await Promise.all([
      Admin.deleteMany(),
      Vendor.deleteMany(),
      Customer.deleteMany(),
      Category.deleteMany(),
      Product.deleteMany(),
      Inventory.deleteMany(),
      Order.deleteMany(),
      Sales.deleteMany(),
      Transaction.deleteMany(),
      Forecast.deleteMany(),
      Recommendation.deleteMany(),
    ]);

    console.log('Seeding Admins...');
    const admin = await Admin.create({
      name: 'ShopSense Admin',
      email: 'admin@shopsense.com',
      password: 'password123',
      role: 'super_admin',
      permissions: {
        manageVendors: true,
        manageProducts: true,
        manageOrders: true,
        manageCustomers: true,
        viewAnalytics: true,
        manageSettings: true,
        manageForecast: true,
        manageRecommendations: true,
      },
    });

    console.log('Seeding Vendors...');
    const vendor1 = await Vendor.create({
      name: 'Zenith Tech',
      email: 'vendor1@shopsense.com',
      password: 'password123',
      businessName: 'Zenith Tech Solutions Inc.',
      businessType: 'company',
      businessAddress: { street: '100 Innovation Way', city: 'San Jose', state: 'CA', zipCode: '95112' },
      status: 'active',
      isVerified: true,
      isEmailVerified: true,
      role: 'vendor_admin',
      approvedBy: admin._id,
      approvedAt: new Date(),
    });

    const vendor2 = await Vendor.create({
      name: 'Vogue Apparel',
      email: 'vendor2@shopsense.com',
      password: 'password123',
      businessName: 'Vogue Fashion Group LLC',
      businessType: 'llc',
      businessAddress: { street: '500 Fashion Ave', city: 'New York', state: 'NY', zipCode: '10018' },
      status: 'active',
      isVerified: true,
      isEmailVerified: true,
      role: 'vendor',
      approvedBy: admin._id,
      approvedAt: new Date(),
    });

    console.log('Seeding Categories...');
    const catTech = await Category.create({ name: 'Electronics', description: 'Gadgets and hardware' });
    const catApparel = await Category.create({ name: 'Fashion & Apparel', description: 'Clothing and accessories' });
    const catHome = await Category.create({ name: 'Home & Kitchen', description: 'Decors and appliances' });

    console.log('Seeding Customers...');
    const states = ['CA', 'NY', 'TX', 'FL', 'IL', 'WA'];
    const segments = ['premium', 'frequent_buyer', 'regular', 'new', 'dormant', 'churn_risk', 'high_value', 'seasonal'];
    const customers = [];

    for (let i = 1; i <= 30; i++) {
      const state = states[i % states.length];
      const segment = segments[i % segments.length];
      const customer = await Customer.create({
        name: `Customer ${i}`,
        email: `customer${i}@gmail.com`,
        password: 'password123',
        phone: `+155501000${i.toString().padStart(2, '0')}`,
        isActive: true,
        isEmailVerified: true,
        segment,
        lifetimeValue: Math.round(Math.random() * 5000 + 100),
        loyaltyScore: Math.round(Math.random() * 50 + 50),
        churnProbability: Math.random() * 0.4,
        preferredPaymentMethod: i % 2 === 0 ? 'credit_card' : 'paypal',
        location: { city: 'CityName', state, country: 'US' },
      });
      customers.push(customer);
    }

    console.log('Seeding Products...');
    const products = [];
    const techProdData = [
      { name: 'UltraBook Pro 15', brand: 'Zenith', price: 1299, costPrice: 800, sku: 'ZN-UB-15', tags: ['laptop', 'ultrabook', 'pro'] },
      { name: 'ZenBuds wireless', brand: 'Zenith', price: 149, costPrice: 60, sku: 'ZN-ZB-WL', tags: ['earbuds', 'audio', 'wireless'] },
      { name: 'CurveDisplay 32 Monitor', brand: 'Zenith', price: 349, costPrice: 200, sku: 'ZN-CD-32', tags: ['monitor', 'gaming', 'display'] },
    ];

    const apparelProdData = [
      { name: 'Classic Leather Jacket', brand: 'Vogue', price: 299, costPrice: 120, sku: 'VG-LJ-CL', tags: ['jacket', 'leather', 'fashion'] },
      { name: 'Slim Fit Denim Jeans', brand: 'Vogue', price: 79, costPrice: 30, sku: 'VG-DJ-SF', tags: ['jeans', 'denim', 'casual'] },
      { name: 'Summer Cotton Dress', brand: 'Vogue', price: 119, costPrice: 45, sku: 'VG-CD-SM', tags: ['dress', 'summer', 'cotton'] },
    ];

    for (const p of techProdData) {
      const prod = await Product.create({
        ...p,
        description: `This is a high performance ${p.name} built with state-of-the-art materials.`,
        vendor: vendor1._id,
        category: catTech._id,
        stock: 120,
        status: 'active',
        images: [{ url: `https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=60`, isPrimary: true }],
      });
      products.push(prod);

      // Inventory
      await Inventory.create({
        product: prod._id,
        vendor: vendor1._id,
        sku: prod.sku,
        currentStock: 120,
        warehouseStock: 120,
        lowStockThreshold: 15,
        reorderPoint: 25,
        reorderQuantity: 60,
        costPerUnit: prod.costPrice,
      });
    }

    for (const p of apparelProdData) {
      const prod = await Product.create({
        ...p,
        description: `Premium quality ${p.name} for modern lifestyles.`,
        vendor: vendor2._id,
        category: catApparel._id,
        stock: 80,
        status: 'active',
        images: [{ url: `https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=60`, isPrimary: true }],
      });
      products.push(prod);

      // Inventory
      await Inventory.create({
        product: prod._id,
        vendor: vendor2._id,
        sku: prod.sku,
        currentStock: 80,
        warehouseStock: 80,
        lowStockThreshold: 10,
        reorderPoint: 20,
        reorderQuantity: 40,
        costPerUnit: prod.costPrice,
      });
    }

    console.log('Seeding Orders & Sales metrics (historical spread for charts)...');
    const orderStatuses = ['delivered', 'delivered', 'delivered', 'shipped', 'cancelled'];
    const paymentMethods = ['credit_card', 'paypal', 'cod'];

    // Generate sales over last 30 days
    for (let day = 30; day >= 0; day--) {
      const saleDate = new Date();
      saleDate.setDate(saleDate.getDate() - day);

      // Generate 1-4 orders per day
      const ordersCount = Math.floor(Math.random() * 3) + 1;
      for (let o = 0; o < ordersCount; o++) {
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const product = products[Math.floor(Math.random() * products.length)];
        const vendor = product.vendor.toString() === vendor1._id.toString() ? vendor1 : vendor2;
        const qty = Math.floor(Math.random() * 2) + 1;
        const subtotal = product.price * qty;
        const tax = subtotal * 0.08;
        const shipping = subtotal > 150 ? 0 : 15;
        const total = subtotal + tax + shipping;
        const status = orderStatuses[Math.floor(Math.random() * orderStatuses.length)];
        const payMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];

        const order = await Order.create({
          customer: customer._id,
          vendor: vendor._id,
          items: [{
            product: product._id,
            name: product.name,
            sku: product.sku,
            quantity: qty,
            price: product.price,
            total: subtotal,
          }],
          subtotal, tax, shippingCost: shipping, total,
          status,
          paymentStatus: status === 'cancelled' ? 'failed' : 'paid',
          paymentMethod: payMethod,
          shippingAddress: {
            name: customer.name,
            street: '123 Main St',
            city: 'MetroCity',
            state: customer.location.state,
            zipCode: '12345',
            country: 'US',
          },
          createdAt: saleDate,
          updatedAt: saleDate,
        });

        if (status !== 'cancelled') {
          // Log transactions
          await Transaction.create({
            order: order._id,
            customer: customer._id,
            vendor: vendor._id,
            type: 'sale',
            amount: total,
            status: 'completed',
            paymentMethod: payMethod,
            commission: subtotal * 0.1,
            netAmount: total - subtotal * 0.1,
            createdAt: saleDate,
          });

          // Log Sales details
          await Sales.create({
            order: order._id,
            product: product._id,
            vendor: vendor._id,
            customer: customer._id,
            quantity: qty,
            unitPrice: product.price,
            totalPrice: subtotal,
            costPrice: product.costPrice,
            profit: subtotal - (product.costPrice * qty),
            commission: subtotal * 0.1,
            netRevenue: subtotal - (subtotal * 0.1),
            category: product.category,
            brand: product.brand,
            region: customer.location.state,
            paymentMethod: payMethod,
            status: 'completed',
            saleDate,
          });
        }
      }
    }

    console.log('Seeding Forecast placeholders...');
    for (const prod of products) {
      for (let w = 1; w <= 4; w++) {
        const forecastDate = new Date();
        forecastDate.setDate(forecastDate.getDate() + w * 7);

        await Forecast.create({
          product: prod._id,
          vendor: prod.vendor,
          forecastDate,
          forecastPeriod: 'weekly',
          predictedStock: Math.round(prod.stock * (0.8 + Math.random() * 0.4)),
          predictedDemand: Math.round(Math.random() * 30 + 10),
          confidenceLevel: 80 + Math.round(Math.random() * 15),
          model: 'ensemble',
          safetyStock: Math.round(prod.stock * 0.15),
          reorderPoint: Math.round(prod.stock * 0.25),
          inventoryRiskScore: Math.round(Math.random() * 40),
        });
      }
    }

    console.log('Seeding Personalized Recommendations placeholders...');
    for (const customer of customers) {
      await Recommendation.create({
        customer: customer._id,
        type: 'hybrid',
        products: products.slice(0, 3).map((p, idx) => ({
          product: p._id,
          score: 0.95 - idx * 0.1,
          rank: idx + 1,
          reason: 'Based on your browsing history and purchases in Electronics',
        })),
        basedOn: {
          categories: [catTech._id],
        },
        algorithm: { name: 'Collaborative + Content Hybrid', version: '2.0', confidence: 0.88 },
      });
    }

    console.log('🎉 Database seeding completed successfully.');
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error Seeding Database:', error);
    mongoose.connection.close();
  }
};

seedData();
