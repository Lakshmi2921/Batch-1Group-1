const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId },
    userType: { type: String, enum: ['vendor', 'admin', 'customer', 'system'] },
    action: {
      type: String,
      required: true,
      enum: [
        'create', 'read', 'update', 'delete',
        'login', 'logout', 'register',
        'approve', 'reject', 'suspend', 'reactivate',
        'import', 'export',
        'forecast_generate', 'recommendation_generate', 'segmentation_run',
      ],
    },
    resource: {
      type: String,
      required: true,
      enum: [
        'vendor', 'admin', 'customer', 'product', 'category',
        'inventory', 'order', 'transaction', 'forecast',
        'recommendation', 'analytics', 'review', 'report', 'settings',
      ],
    },
    resourceId: { type: mongoose.Schema.Types.ObjectId },
    description: String,
    changes: {
      before: mongoose.Schema.Types.Mixed,
      after: mongoose.Schema.Types.Mixed,
    },
    ipAddress: String,
    userAgent: String,
    status: {
      type: String,
      enum: ['success', 'failure', 'error'],
      default: 'success',
    },
    errorMessage: String,
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, resource: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
