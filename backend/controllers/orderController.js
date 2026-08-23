const Order = require('../models/Order');
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const Sales = require('../models/Sales');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const crypto = require('crypto');
const Razorpay = require('razorpay');

let razorpayInstance = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

// @desc    Get all orders
// @route   GET /api/orders
const getOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search, vendor } = req.query;

    const query = {};
    if (status) query.status = status;
    if (vendor) query.vendor = vendor;
    if (req.userType === 'vendor') query.vendor = req.userId;
    if (req.userType === 'customer') query.customer = req.userId;

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shippingAddress.name': { $regex: search, $options: 'i' } },
      ];
    }

    const orders = await Order.find(query)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('customer', 'name email')
      .populate('vendor', 'name businessName')
      .populate('items.product', 'name price images');

    const total = await Order.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        orders,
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

// @desc    Get single order
// @route   GET /api/orders/:id
const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('vendor', 'name businessName logo email')
      .populate('items.product', 'name sku price images');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Security check
    if (req.userType === 'vendor' && order.vendor.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }
    if (req.userType === 'customer' && order.customer.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.status(200).json({ success: true, data: { order } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new order
// @route   POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const { items, paymentMethod, shippingAddress, notes } = req.body;
    const customerId = req.userId;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order items are required' });
    }

    // In a multi-vendor cart, items are grouped/split by vendor.
    // For simplicity, we process this order assuming one vendor per checkout transaction block,
    // or we resolve the vendor of the first product to lock the order to that vendor.
    const firstProduct = await Product.findById(items[0].product);
    if (!firstProduct) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const vendorId = firstProduct.vendor;

    const orderItems = [];
    let subtotal = 0;

    // Validate inventory & calculate prices
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.product} not found` });
      }

      if (product.vendor.toString() !== vendorId.toString()) {
        return res.status(400).json({
          success: false,
          message: 'All products in a single order checkout must belong to the same vendor',
        });
      }

      // Check stock
      const inventory = await Inventory.findOne({ product: product._id });
      if (!inventory || inventory.currentStock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product ${product.name}. Available: ${inventory ? inventory.currentStock : 0}`,
        });
      }

      const totalItemPrice = product.price * item.quantity;
      subtotal += totalItemPrice;

      orderItems.push({
        product: product._id,
        name: product.name,
        sku: product.sku,
        quantity: item.quantity,
        price: product.price,
        total: totalItemPrice,
        image: product.images[0]?.url || 'default-product.png',
      });

      // Reserve stock
      inventory.reservedStock += item.quantity;
      await inventory.save();
    }

    const tax = subtotal * 0.08; // 8% sales tax
    const shippingCost = subtotal > 100 ? 0 : 15; // Free shipping > $100
    const total = subtotal + tax + shippingCost;

    const order = await Order.create({
      customer: customerId,
      vendor: vendorId,
      items: orderItems,
      subtotal,
      tax,
      shippingCost,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      shippingAddress,
      billingAddress: shippingAddress, // Simple billing defaults
      notes,
    });

    // Deduct stock and finalize inventory
    for (const item of orderItems) {
      const inventory = await Inventory.findOne({ product: item.product });
      inventory.currentStock -= item.quantity;
      inventory.reservedStock -= item.quantity;
      inventory.lastSold = new Date();
      await inventory.save();

      // Update product sold units count
      await Product.findByIdAndUpdate(item.product, {
        $inc: { totalSold: item.quantity, totalRevenue: item.total },
      });
    }

    // Create financial transaction
    const transaction = await Transaction.create({
      order: order._id,
      customer: customerId,
      vendor: vendorId,
      type: 'sale',
      amount: total,
      status: paymentMethod === 'cod' ? 'pending' : 'completed',
      paymentMethod,
      commission: subtotal * 0.1, // 10% marketplace commission
      netAmount: total - subtotal * 0.1,
    });

    // Create Sales collection logs (for analytics granularity)
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      await Sales.create({
        order: order._id,
        product: item.product,
        vendor: vendorId,
        customer: customerId,
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.total,
        costPrice: product.costPrice || item.price * 0.6,
        profit: item.total - (product.costPrice || item.price * 0.6) * item.quantity,
        commission: item.total * 0.1,
        netRevenue: item.total - item.total * 0.1,
        category: product.category,
        brand: product.brand,
        region: shippingAddress.state || 'Global',
        paymentMethod,
      });
    }

    // Notify vendor
    await Notification.create({
      recipient: vendorId,
      recipientType: 'vendor',
      type: 'order_placed',
      title: 'New Order Received',
      message: `You have received a new order (Order: ${order.orderNumber}) for $${total.toFixed(2)}`,
      priority: 'high',
      data: { orderId: order._id },
    });

    await AuditLog.create({
      user: customerId,
      userType: 'customer',
      action: 'create',
      resource: 'order',
      resourceId: order._id,
      description: `Order ${order.orderNumber} successfully placed`,
    });

    res.status(201).json({ success: true, data: { order, transaction } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Security check
    if (req.userType === 'vendor' && order.vendor.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    order.status = status;
    if (status === 'shipped') {
      order.tracking.shippedAt = new Date();
    } else if (status === 'delivered') {
      order.tracking.deliveredAt = new Date();
      order.paymentStatus = 'paid'; // Cash on delivery transition
    }
    await order.save();

    // If order delivered/completed, settle transaction status
    if (status === 'delivered') {
      await Transaction.findOneAndUpdate({ order: order._id }, { status: 'completed' });
    }

    // Notify customer
    await Notification.create({
      recipient: order.customer,
      recipientType: 'customer',
      type: `order_${status}`,
      title: `Order Status: ${status.toUpperCase()}`,
      message: `Your order (Order: ${order.orderNumber}) is now ${status}`,
      priority: 'medium',
      data: { orderId: order._id },
    });

    await AuditLog.create({
      user: req.userId,
      userType: req.userType,
      action: 'update',
      resource: 'order',
      resourceId: order._id,
      description: `Order status of ${order.orderNumber} updated to ${status}`,
    });

    res.status(200).json({ success: true, data: { order } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  generateInvoice,
  createRazorpayOrder,
  processPayment,
  getLiveTracking,
  updateLiveTracking,
};

// @desc    Create Razorpay Order
// @route   POST /api/orders/:id/razorpay-order
async function createRazorpayOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Order is already paid' });
    }

    if (!razorpayInstance) {
      return res.status(500).json({ success: false, message: 'Razorpay is not configured on this server' });
    }

    const options = {
      amount: Math.round(order.total * 100), // amount in the smallest currency unit (e.g. paise)
      currency: "USD", // Adjust to your actual currency
      receipt: `receipt_order_${order._id}`,
    };

    const razorpayOrder = await razorpayInstance.orders.create(options);
    
    res.status(200).json({
      success: true,
      data: {
        id: razorpayOrder.id,
        currency: razorpayOrder.currency,
        amount: razorpayOrder.amount,
      }
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Process order payment (Razorpay Gateway integration verification)
// @route   POST /api/orders/:id/pay
async function processPayment(req, res, next) {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Order is already paid' });
    }

    // All three Razorpay fields are required — no simulation fallback
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification requires razorpay_payment_id, razorpay_order_id, and razorpay_signature.',
        errorCode: 'MISSING_PAYMENT_PARAMS',
      });
    }

    if (!razorpayInstance) {
      return res.status(503).json({
        success: false,
        message: 'Payment gateway is not configured on this server. Contact administrator.',
        errorCode: 'RAZORPAY_NOT_CONFIGURED',
      });
    }

    // Verify HMAC SHA-256 signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await AuditLog.create({
        user: req.userId,
        userType: req.userType,
        action: 'payment_failed',
        resource: 'order',
        resourceId: order._id,
        description: `Payment signature verification failed for Order ${order.orderNumber}`,
        ipAddress: req.ip,
      });
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed. Payment rejected.',
        errorCode: 'INVALID_PAYMENT_SIGNATURE',
      });
    }

    // Signature valid — mark order as paid
    order.paymentStatus = 'paid';
    order.paymentMethod = 'razorpay';
    order.paymentId = razorpay_payment_id;
    order.razorpayOrderId = razorpay_order_id;
    order.status = 'confirmed';
    await order.save();

    // Update transaction record
    await Transaction.findOneAndUpdate(
      { order: order._id },
      { status: 'completed', paymentId: razorpay_payment_id }
    );

    await AuditLog.create({
      user: req.userId,
      userType: req.userType,
      action: 'payment',
      resource: 'order',
      resourceId: order._id,
      description: `Payment of $${order.total} verified via Razorpay (${razorpay_payment_id}) for Order ${order.orderNumber}`,
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Payment verified and processed successfully',
      data: {
        paymentId: razorpay_payment_id,
        paymentStatus: 'paid',
        orderStatus: 'confirmed',
        amountPaid: order.total,
      },
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Get live GPS tracking and delivery status
// @route   GET /api/orders/:id/tracking
async function getLiveTracking(req, res, next) {
  try {
    const order = await Order.findById(req.params.id)
      .select('orderNumber status tracking shippingAddress createdAt')
      .populate('vendor', 'name businessName');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Simulate slight movement if shipped
    const tracking = order.tracking || {};
    const lat = (tracking.currentLocation?.lat || 37.7749) + (Math.random() - 0.5) * 0.01;
    const lng = (tracking.currentLocation?.lng || -122.4194) + (Math.random() - 0.5) * 0.01;

    res.status(200).json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        status: order.status,
        tracking: {
          carrier: tracking.carrier || 'ShopSense Logistics Express',
          trackingNumber: tracking.trackingNumber || `TRK-${order.orderNumber}`,
          estimatedDelivery: tracking.estimatedDelivery || new Date(Date.now() + 2 * 86400000),
          currentLocation: {
            lat: parseFloat(lat.toFixed(6)),
            lng: parseFloat(lng.toFixed(6)),
            address: tracking.currentLocation?.address || 'En route to local delivery station',
          },
          deliveryAgent: tracking.deliveryAgent || { name: 'ShopSense Express Driver', phone: '+1-800-555-0199' },
          milestones: [
            { step: 'Order Placed', time: order.createdAt, status: 'completed' },
            { step: 'Processing in Warehouse', time: new Date(order.createdAt.getTime() + 3600000), status: 'completed' },
            { step: 'Dispatched with Driver', time: tracking.shippedAt || new Date(), status: order.status === 'shipped' || order.status === 'delivered' ? 'completed' : 'in_progress' },
            { step: 'Out for Delivery', time: null, status: order.status === 'delivered' ? 'completed' : 'pending' },
            { step: 'Delivered', time: tracking.deliveredAt, status: order.status === 'delivered' ? 'completed' : 'pending' },
          ],
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Update live GPS tracking location (Vendor/Admin/Driver)
// @route   PUT /api/orders/:id/tracking
async function updateLiveTracking(req, res, next) {
  try {
    const { lat, lng, address, carrier, trackingNumber, status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (!order.tracking) order.tracking = {};

    if (lat !== undefined) order.tracking.currentLocation = order.tracking.currentLocation || {};
    if (lat !== undefined) order.tracking.currentLocation.lat = lat;
    if (lng !== undefined) order.tracking.currentLocation.lng = lng;
    if (address) order.tracking.currentLocation.address = address;
    if (carrier) order.tracking.carrier = carrier;
    if (trackingNumber) order.tracking.trackingNumber = trackingNumber;
    if (status) order.status = status;

    await order.save();

    res.status(200).json({ success: true, message: 'Live GPS tracking updated', data: { tracking: order.tracking } });
  } catch (error) {
    next(error);
  }
}

// @desc    Generate PDF invoice for an order
// @route   GET /api/orders/:id/invoice
async function generateInvoice(req, res, next) {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('vendor', 'name businessName businessAddress email')
      .populate('items.product', 'name sku brand');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // RBAC: customer can only get their own invoice; vendor for their orders
    if (req.userType === 'customer' && order.customer._id.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (req.userType === 'vendor' && order.vendor._id.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Try PDFKit — return structured JSON fallback if not installed
    try {
      const PDFDocument = require('pdfkit');
      const doc = new PDFDocument({ margin: 50 });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=invoice-${order.orderNumber}.pdf`);
      doc.pipe(res);

      // Header
      doc.fontSize(22).font('Helvetica-Bold').text('ShopSense', 50, 50);
      doc.fontSize(10).font('Helvetica').text('Multi-Vendor E-Commerce Platform', 50, 78);
      doc.moveTo(50, 100).lineTo(550, 100).stroke();

      // Invoice title & order info
      doc.fontSize(18).font('Helvetica-Bold').text('INVOICE', 50, 115);
      doc.fontSize(10).font('Helvetica')
        .text(`Order Number: ${order.orderNumber}`, 50, 145)
        .text(`Invoice Date: ${new Date().toLocaleDateString()}`, 50, 160)
        .text(`Order Date: ${order.createdAt.toLocaleDateString()}`, 50, 175)
        .text(`Status: ${order.status.toUpperCase()}`, 50, 190);

      // Customer info
      doc.fontSize(12).font('Helvetica-Bold').text('Bill To:', 350, 145);
      doc.fontSize(10).font('Helvetica')
        .text(order.customer.name || 'Customer', 350, 162)
        .text(order.customer.email || '', 350, 177)
        .text(order.shippingAddress
          ? `${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}`
          : '', 350, 192, { width: 180 });

      // Line items header
      doc.moveTo(50, 220).lineTo(550, 220).stroke();
      doc.fontSize(10).font('Helvetica-Bold')
        .text('Item', 50, 232)
        .text('SKU', 220, 232)
        .text('Qty', 340, 232)
        .text('Unit Price', 390, 232)
        .text('Total', 490, 232);
      doc.moveTo(50, 248).lineTo(550, 248).stroke();

      // Line items
      let y = 260;
      (order.items || []).forEach((item) => {
        doc.fontSize(9).font('Helvetica')
          .text(item.name || 'Item', 50, y, { width: 160 })
          .text(item.sku || '-', 220, y)
          .text(String(item.quantity), 340, y)
          .text(`$${(item.price || 0).toFixed(2)}`, 390, y)
          .text(`$${(item.total || 0).toFixed(2)}`, 490, y);
        y += 20;
      });

      // Totals
      doc.moveTo(50, y + 10).lineTo(550, y + 10).stroke();
      y += 25;
      doc.fontSize(10).font('Helvetica')
        .text('Subtotal:', 390, y).text(`$${(order.subtotal || 0).toFixed(2)}`, 490, y);
      y += 18;
      if (order.tax) {
        doc.text('Tax:', 390, y).text(`$${order.tax.toFixed(2)}`, 490, y);
        y += 18;
      }
      doc.fontSize(12).font('Helvetica-Bold')
        .text('TOTAL:', 390, y).text(`$${(order.total || 0).toFixed(2)}`, 490, y);

      // Footer
      doc.fontSize(9).font('Helvetica').text('Thank you for shopping with ShopSense!', 50, y + 50, { align: 'center', width: 500 });

      doc.end();
    } catch (pdfErr) {
      // PDFKit not installed — return structured invoice JSON instead
      return res.status(200).json({
        success: true,
        message: 'Install pdfkit (npm install pdfkit) for PDF download. Invoice data returned as JSON.',
        data: {
          invoice: {
            orderNumber: order.orderNumber,
            invoiceDate: new Date().toISOString(),
            orderDate: order.createdAt,
            status: order.status,
            customer: {
              name: order.customer.name,
              email: order.customer.email,
            },
            vendor: {
              name: order.vendor?.name,
              businessName: order.vendor?.businessName,
            },
            shippingAddress: order.shippingAddress,
            items: order.items.map((i) => ({
              name: i.name,
              sku: i.sku,
              quantity: i.quantity,
              unitPrice: i.price,
              total: i.total,
            })),
            subtotal: order.subtotal,
            tax: order.tax || 0,
            shippingCost: order.shippingCost || 0,
            total: order.total,
            paymentMethod: order.paymentMethod,
          },
        },
      });
    }
  } catch (error) {
    next(error);
  }
}
