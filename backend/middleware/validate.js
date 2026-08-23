/**
 * validate.js – Joi-based request validation middleware factory.
 * Usage: router.post('/route', validate('schemaName'), handler)
 */
const Joi = require('joi');

// ── Validation Schemas ────────────────────────────────────────────────────────
const schemas = {
  // Auth
  vendorRegister: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    phone: Joi.string().allow('', null),
    businessName: Joi.string().min(2).max(200).required(),
    businessType: Joi.string().allow('', null),
  }),

  customerRegister: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    phone: Joi.string().allow('', null),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().required(),
    userType: Joi.string().valid('vendor', 'customer', 'admin').required(),
  }),

  resetPassword: Joi.object({
    password: Joi.string().min(8).required(),
  }),

  updatePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).required(),
  }),

  // Products
  productCreate: Joi.object({
    name: Joi.string().min(2).max(300).required(),
    description: Joi.string().allow('', null),
    price: Joi.number().min(0).required(),
    comparePrice: Joi.number().min(0).allow(null),
    category: Joi.string().required(),
    brand: Joi.string().allow('', null),
    sku: Joi.string().allow('', null),
    stock: Joi.number().integer().min(0).default(0),
    images: Joi.array().items(Joi.string().uri()).allow(null),
    tags: Joi.array().items(Joi.string()).allow(null),
    status: Joi.string().valid('active', 'inactive', 'draft').default('active'),
  }),

  productUpdate: Joi.object({
    name: Joi.string().min(2).max(300),
    description: Joi.string().allow('', null),
    price: Joi.number().min(0),
    comparePrice: Joi.number().min(0).allow(null),
    brand: Joi.string().allow('', null),
    stock: Joi.number().integer().min(0),
    status: Joi.string().valid('active', 'inactive', 'draft'),
    tags: Joi.array().items(Joi.string()),
  }),

  // Inventory
  inventoryUpdate: Joi.object({
    currentStock: Joi.number().integer().min(0),
    warehouseStock: Joi.number().integer().min(0),
    reservedStock: Joi.number().integer().min(0),
    lowStockThreshold: Joi.number().integer().min(0),
    reorderQuantity: Joi.number().integer().min(0),
    note: Joi.string().allow('', null),
  }),

  // Orders
  createOrder: Joi.object({
    items: Joi.array().items(
      Joi.object({
        product: Joi.string().required(),
        quantity: Joi.number().integer().min(1).required(),
        price: Joi.number().min(0).required(),
      })
    ).min(1).required(),
    shippingAddress: Joi.object({
      street: Joi.string().required(),
      city: Joi.string().required(),
      state: Joi.string().allow('', null),
      zipCode: Joi.string().required(),
      country: Joi.string().required(),
    }).required(),
    paymentMethod: Joi.string().required(),
    couponCode: Joi.string().allow('', null),
    notes: Joi.string().allow('', null),
  }),
};

/**
 * Validation middleware factory.
 * @param {string} schemaName - key in the schemas object above
 */
const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) {
      console.warn(`[validate] No schema found for '${schemaName}'. Skipping validation.`);
      return next();
    }

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((d) => d.message.replace(/['"]/g, '')).join(', ');
      return res.status(400).json({
        success: false,
        message: `Validation error: ${messages}`,
        errors: error.details.map((d) => ({ field: d.path.join('.'), message: d.message })),
      });
    }

    req.body = value;
    next();
  };
};

module.exports = { validate, schemas };
