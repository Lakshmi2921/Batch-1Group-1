/**
 * Ticket.js – Support Ticket Schema for ShopSense Customer & Vendor Support
 */
const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'userTypeModel' },
    userTypeModel: { type: String, required: true, enum: ['Customer', 'Vendor'] },
    userType: { type: String, enum: ['customer', 'vendor'], required: true },
    subject: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['order_issue', 'payment', 'product_inquiry', 'account', 'technical', 'other'],
      default: 'technical',
    },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open' },
    messages: [
      {
        sender: { type: mongoose.Schema.Types.ObjectId },
        senderRole: { type: String, enum: ['customer', 'vendor', 'admin'] },
        message: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

ticketSchema.pre('save', function (next) {
  if (!this.ticketId) {
    this.ticketId = `TICK-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
  }
  next();
});

module.exports = mongoose.model('Ticket', ticketSchema);
