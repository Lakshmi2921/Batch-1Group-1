/**
 * reviewController.js – Public Review & Rating Storage
 * Endpoints:
 *  GET    /api/reviews/product/:productId  – Get reviews for a product (paginated)
 *  POST   /api/reviews/product/:productId  – Submit a review (customer)
 *  PUT    /api/reviews/:id/helpful         – Mark review as helpful
 *  DELETE /api/reviews/:id                – Delete own review (customer/admin)
 */
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const AuditLog = require('../models/AuditLog');

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
const getProductReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt', rating } = req.query;
    const { productId } = req.params;

    const query = { product: productId, isApproved: true };
    if (rating) query.rating = parseInt(rating);

    const reviews = await Review.find(query)
      .sort(sort)
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .populate('customer', 'name avatar');

    const total = await Review.countDocuments(query);
    const ratingStats = await Review.getAverageRating(
      require('mongoose').Types.ObjectId.isValid(productId)
        ? require('mongoose').Types.ObjectId.createFromHexString(productId)
        : null
    );

    res.status(200).json({
      success: true,
      data: {
        reviews,
        ratingStats,
        pagination: {
          page: parseInt(page), limit: parseInt(limit), total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit a product review
// @route   POST /api/reviews/product/:productId
const submitReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { rating, title, comment, pros, cons } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check if already reviewed by this customer
    const existingReview = await Review.findOne({ product: productId, customer: req.userId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this product' });
    }

    // Check verified purchase
    const hasPurchased = await Order.exists({
      customer: req.userId,
      'items.product': productId,
      status: { $in: ['delivered', 'completed'] },
    });

    const review = await Review.create({
      product: productId,
      customer: req.userId,
      vendor: product.vendor,
      rating: parseInt(rating),
      title,
      comment,
      pros: pros || [],
      cons: cons || [],
      isVerifiedPurchase: !!hasPurchased,
    });

    // Update product aggregate rating
    const ratingStats = await Review.getAverageRating(product._id);
    await Product.findByIdAndUpdate(productId, {
      averageRating: parseFloat(ratingStats.averageRating.toFixed(1)),
      totalReviews: ratingStats.totalReviews,
    });

    await AuditLog.create({
      user: req.userId, userType: 'customer', action: 'create',
      resource: 'review', resourceId: review._id,
      description: `Review submitted for product ${product.name}`,
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark a review as helpful
// @route   PUT /api/reviews/:id/helpful
const markReviewHelpful = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { $inc: { helpfulCount: 1 } },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    res.status(200).json({ success: true, data: { helpfulCount: review.helpfulCount } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete own review
// @route   DELETE /api/reviews/:id
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    // Only the customer who posted or an admin can delete
    if (req.userType === 'customer' && review.customer.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this review' });
    }

    const productId = review.product;
    await review.deleteOne();

    // Recalculate product rating
    const ratingStats = await Review.getAverageRating(productId);
    await Product.findByIdAndUpdate(productId, {
      averageRating: parseFloat((ratingStats.averageRating || 0).toFixed(1)),
      totalReviews: ratingStats.totalReviews || 0,
    });

    res.status(200).json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProductReviews, submitReview, markReviewHelpful, deleteReview };
