# Low-Level Design (LLD)

This document contains internal file classes, models properties, middleware designs, and security policies definitions.

---

## 1. Class / Schema Implementations

### Product Model Properties
- `name` (String, Required)
- `slug` (String, Unique)
- `vendor` (ObjectId -> Ref Vendor)
- `category` (ObjectId -> Ref Category)
- `price` (Number, Required, >= 0)
- `stock` (Number, Default 0)
- `lowStockThreshold` (Number, Default 10)
- `status` (Enum: draft, active, inactive, out_of_stock)

### Inventory Model Properties
- `product` (ObjectId -> Ref Product)
- `currentStock` (Number, Current shelf level)
- `warehouseStock` (Number, Total reserve in warehouse)
- `reservedStock` (Number, Hold for active carts checkout)
- `lowStockEnabled` (Boolean, Alert state flag)

---

## 2. API Endpoint Schemas & Input Validators

### Product Creation validator (Joi)
```javascript
const productSchema = Joi.object({
  name: Joi.string().trim().min(2).max(200).required(),
  description: Joi.string().min(10).max(5000).required(),
  category: Joi.string().required(),
  price: Joi.number().min(0).required(),
  sku: Joi.string().required(),
});
```

---

## 3. JWT Security & Rate Limiting

- **Token expiry**: `7d` (7 days) with `Bearer` schema header auth verification.
- **Limiting**: `100` calls per 15 minutes limit window on standard routes; strict `10` attempts per 15 minutes limit on authentication gateways.
