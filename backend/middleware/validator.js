const Joi = require('joi');

// Validation schemas
const schemas = {
  // Auth
  register: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(128).required(),
    phone: Joi.string().pattern(/^\+?[\d\s-]{10,15}$/).allow(''),
    businessName: Joi.string().trim().min(2).max(200).when('$userType', {
      is: 'vendor',
      then: Joi.required(),
      otherwise: Joi.optional(),
    }),
    businessType: Joi.string().valid('individual', 'company', 'partnership', 'llc', 'corporation'),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  // Product
  product: Joi.object({
    name: Joi.string().trim().min(2).max(200).required(),
    description: Joi.string().min(10).max(5000).required(),
    shortDescription: Joi.string().max(500),
    category: Joi.string().required(),
    brand: Joi.string().allow(''),
    sku: Joi.string().required(),
    barcode: Joi.string().allow(''),
    price: Joi.number().min(0).required(),
    compareAtPrice: Joi.number().min(0),
    costPrice: Joi.number().min(0),
    stock: Joi.number().integer().min(0),
    lowStockThreshold: Joi.number().integer().min(0),
    tags: Joi.array().items(Joi.string()),
    status: Joi.string().valid('draft', 'active', 'inactive'),
    variants: Joi.array().items(
      Joi.object({
        name: Joi.string(),
        options: Joi.array().items(
          Joi.object({
            value: Joi.string(),
            sku: Joi.string(),
            price: Joi.number().min(0),
            stock: Joi.number().integer().min(0),
          })
        ),
      })
    ),
    weight: Joi.object({ value: Joi.number(), unit: Joi.string() }),
    dimensions: Joi.object({
      length: Joi.number(),
      width: Joi.number(),
      height: Joi.number(),
      unit: Joi.string(),
    }),
    shippingClass: Joi.string().valid('standard', 'express', 'overnight', 'free'),
    freeShipping: Joi.boolean(),
    taxable: Joi.boolean(),
  }),

  // Inventory update
  inventoryUpdate: Joi.object({
    currentStock: Joi.number().integer().min(0),
    warehouseStock: Joi.number().integer().min(0),
    reservedStock: Joi.number().integer().min(0),
    lowStockThreshold: Joi.number().integer().min(0),
    reorderPoint: Joi.number().integer().min(0),
    reorderQuantity: Joi.number().integer().min(0),
    safetyStock: Joi.number().integer().min(0),
    costPerUnit: Joi.number().min(0),
    type: Joi.string().valid('inbound', 'outbound', 'adjustment', 'transfer', 'return', 'damage'),
    quantity: Joi.number().integer(),
    notes: Joi.string().max(500),
  }),

  // Order
  order: Joi.object({
    items: Joi.array().items(
      Joi.object({
        product: Joi.string().required(),
        quantity: Joi.number().integer().min(1).required(),
        variant: Joi.object({ name: Joi.string(), value: Joi.string() }),
      })
    ).min(1).required(),
    paymentMethod: Joi.string().valid('credit_card', 'debit_card', 'paypal', 'upi', 'cod', 'wallet').required(),
    shippingAddress: Joi.object({
      name: Joi.string().required(),
      street: Joi.string().required(),
      city: Joi.string().required(),
      state: Joi.string().required(),
      zipCode: Joi.string().required(),
      country: Joi.string().required(),
      phone: Joi.string(),
    }).required(),
    notes: Joi.string().max(500),
  }),

  // Review
  review: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),
    title: Joi.string().max(200),
    comment: Joi.string().max(2000),
    pros: Joi.array().items(Joi.string()),
    cons: Joi.array().items(Joi.string()),
  }),

  // Pagination
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sort: Joi.string(),
    order: Joi.string().valid('asc', 'desc').default('desc'),
    search: Joi.string().allow(''),
  }),
};

// Validation middleware factory
const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) return next();

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
      context: { userType: req.userType },
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    req.validatedBody = value;
    next();
  };
};

// Validate query params
const validateQuery = (req, res, next) => {
  const { error, value } = schemas.pagination.validate(req.query, {
    abortEarly: false,
    stripUnknown: false,
  });

  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid query parameters',
      errors: error.details.map((d) => d.message),
    });
  }

  req.pagination = value;
  next();
};

module.exports = { validate, validateQuery, schemas };
