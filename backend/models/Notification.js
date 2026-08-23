const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, required: true },
    recipientType: {
      type: String,
      enum: ['vendor', 'admin', 'customer'],
      required: true,
    },
    type: {
      type: String,
      enum: [
        'order_placed', 'order_confirmed', 'order_shipped', 'order_delivered', 'order_cancelled',
        'low_stock', 'out_of_stock', 'new_review', 'vendor_approved', 'vendor_suspended',
        'payment_received', 'refund_processed', 'price_drop', 'new_product', 'promotion',
        'system', 'forecast_alert', 'restock_suggestion',
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    data: mongoose.Schema.Types.Mixed,
    link: String,
    icon: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    isRead: { type: Boolean, default: false },
    readAt: Date,
    isArchived: { type: Boolean, default: false },
    channels: {
      inApp: { type: Boolean, default: true },
      email: { type: Boolean, default: false },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ recipientType: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
