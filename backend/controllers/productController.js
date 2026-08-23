const Product = require('../models/Product');
const Category = require('../models/Category');
const Inventory = require('../models/Inventory');
const Review = require('../models/Review');
const AuditLog = require('../models/AuditLog');

// @desc    Get all products (with filters, search, sort, pagination)
// @route   GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      sort = '-createdAt',
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      rating,
      status = 'active',
      vendor,
    } = req.query;

    const query = {};
    if (status) query.status = status;
    if (vendor) query.vendor = vendor;
    if (category) query.category = category;
    if (brand) query.brand = brand;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    if (rating) query.averageRating = { $gte: parseFloat(rating) };

    if (search) {
      query.$text = { $search: search };
    }

    const products = await Product.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('vendor', 'name businessName')
      .populate('category', 'name slug');

    const total = await Product.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('vendor', 'name businessName logo description')
      .populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Increment view count asynchronously
    product.viewCount += 1;
    await product.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, data: { product } });
  } catch (error) {
    next(error);
  }
};

// @desc    Add product
// @route   POST /api/products
const addProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      shortDescription,
      category,
      brand,
      sku,
      barcode,
      price,
      compareAtPrice,
      costPrice,
      stock = 0,
      lowStockThreshold = 10,
      tags = [],
      status = 'draft',
      variants = [],
      weight,
      dimensions,
      shippingClass,
      freeShipping,
    } = req.body;

    // Set vendor as current user if vendor, or allow admin to specify
    const vendorId = req.userType === 'vendor' ? req.userId : req.body.vendor;
    if (!vendorId) {
      return res.status(400).json({ success: false, message: 'Vendor must be specified' });
    }

    const existingProduct = await Product.findOne({ sku });
    if (existingProduct) {
      return res.status(400).json({ success: false, message: 'A product with this SKU already exists' });
    }

    const product = await Product.create({
      name,
      description,
      shortDescription,
      vendor: vendorId,
      category,
      brand,
      sku,
      barcode,
      price,
      compareAtPrice,
      costPrice,
      stock,
      lowStockThreshold,
      tags,
      status,
      variants,
      weight,
      dimensions,
      shippingClass,
      freeShipping,
      images: req.body.images || [{ url: 'default-product.png', isPrimary: true }],
    });

    // Automatically initialize inventory entry for this product
    await Inventory.create({
      product: product._id,
      vendor: vendorId,
      sku: product.sku,
      currentStock: stock,
      warehouseStock: stock,
      lowStockThreshold,
      costPerUnit: costPrice || price * 0.6, // Estimate if costPrice not set
    });

    await AuditLog.create({
      user: req.userId,
      userType: req.userType,
      action: 'create',
      resource: 'product',
      resourceId: product._id,
      description: `Product ${product.name} created and inventory initialized`,
    });

    res.status(201).json({ success: true, data: { product } });
  } catch (error) {
    next(error);
  }
};

// @desc    Edit product
// @route   PUT /api/products/:id
const editProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Verify ownership
    if (req.userType === 'vendor' && product.vendor.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this product' });
    }

    const allowedUpdates = [
      'name',
      'description',
      'shortDescription',
      'category',
      'brand',
      'price',
      'compareAtPrice',
      'costPrice',
      'stock',
      'lowStockThreshold',
      'tags',
      'status',
      'variants',
      'images',
      'weight',
      'dimensions',
      'shippingClass',
      'freeShipping',
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    await product.save();

    // Also sync inventory stock if stock field is updated
    if (req.body.stock !== undefined) {
      await Inventory.findOneAndUpdate(
        { product: product._id },
        { currentStock: product.stock, warehouseStock: product.stock }
      );
    }

    await AuditLog.create({
      user: req.userId,
      userType: req.userType,
      action: 'update',
      resource: 'product',
      resourceId: product._id,
      description: `Product ${product.name} updated`,
    });

    res.status(200).json({ success: true, data: { product } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Verify ownership
    if (req.userType === 'vendor' && product.vendor.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this product' });
    }

    await product.deleteOne();

    // Clean up inventory & reviews
    await Inventory.findOneAndDelete({ product: req.params.id });
    await Review.deleteMany({ product: req.params.id });

    await AuditLog.create({
      user: req.userId,
      userType: req.userType,
      action: 'delete',
      resource: 'product',
      resourceId: product._id,
      description: `Product ${product.name} deleted, along with inventory and reviews`,
    });

    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Add product review
// @route   POST /api/products/:id/reviews
const addReview = async (req, res, next) => {
  try {
    const { rating, title, comment, pros, cons } = req.body;
    const productId = req.params.id;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const review = await Review.create({
      product: productId,
      customer: req.userId,
      vendor: product.vendor,
      rating,
      title,
      comment,
      pros,
      cons,
      isVerifiedPurchase: true, // In real app, check order history
    });

    // Update Product average rating
    const avgRatingData = await Review.getAverageRating(product._id);
    product.averageRating = avgRatingData.averageRating;
    product.totalReviews = avgRatingData.totalReviews;

    // Keep rating breakdown up-to-date
    product.ratingsBreakdown[rating] = (product.ratingsBreakdown[rating] || 0) + 1;
    await product.save({ validateBeforeSave: false });

    res.status(201).json({ success: true, data: { review } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all active categories
// @route   GET /api/products/categories/list
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true });
    res.status(200).json({ success: true, data: { categories } });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload product images to server disk storage
// @route   POST /api/products/upload-images
const uploadImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Please upload at least one image file' });
    }

    const imageObjects = req.files.map((file, idx) => ({
      url: `/uploads/products/${file.filename}`,
      altText: file.originalname,
      isPrimary: idx === 0,
    }));

    res.status(200).json({
      success: true,
      message: `${req.files.length} product image(s) uploaded successfully`,
      data: { images: imageObjects },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProduct,
  addProduct,
  editProduct,
  deleteProduct,
  addReview,
  getCategories,
  uploadImages,
};
