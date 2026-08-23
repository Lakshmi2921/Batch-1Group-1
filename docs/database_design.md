# Database Design - ShopSense

This document outlines the database design, schema validations, index key patterns, relationships, aggregation pipelines, and optimizations for the ShopSense E-Commerce Analytics Platform.

---

## 1. Schema Validations & Collections

### 1.1 Collections Mapping

- **Admin (`admins`)**: Holds administrative operators credentials, roles, and CRUD permission privileges.
- **Vendor (`vendors`)**: Stores seller corporate profiles, address details, tax IDs, commission rates, and approval status values.
- **Customer (`customers`)**: Holds buyer contact coordinates, preferences, browsing log arrays, session timings, and segmentation classification keys (Premium, loyal, churn-risk).
- **Product (`products`)**: Contains item titles, slugs, variants options (size, color, prices, stock allocations), cost prices, and category identifiers.
- **Inventory (`inventories`)**: Maps item quantities across current shelf levels, reserved stocks, safety reorder limits, and logs movement events histories.
- **Order (`orders`)**: Documents checkout items, billing details, geographical states, total taxes, and status labels (Pending, Delivered).
- **Transaction (`transactions`)**: Registers financial flows, commission rates payouts, gateway names, and settlement success flags.
- **Review (`reviews`)**: Captures customer star ratings, comments, verified buyer status tags, and vendor feedback notes.
- **Forecast (`forecasts`)**: Logs AI-generated demand projections, risk indicators, and MAPE model validation scores.
- **Recommendation (`recommendations`)**: Maps personalized hybrid match indices for each customer user.
- **AuditLog (`auditlogs`)**: Records system transactions activity, IP coordinates, and resource modifications histories.

---

## 2. Index Key Specifications & Optimizations

To ensure high-performance query execution and fast page renders, the database utilizes the following index patterns:

1. **Vendor Collections**:
   - `{ email: 1 }` (Unique, index search logins)
   - `{ status: 1 }` (Index for fast admin dashboard list processing)
2. **Product Collections**:
   - `{ sku: 1 }` (Unique SKU identification index)
   - `{ name: "text", description: "text" }` (Text indexes for full-text storefront catalog searches)
   - `{ vendor: 1, status: 1 }` (Compound index for vendor catalog panel filtering)
3. **Order & Sales Collections**:
   - `{ customer: 1, createdAt: -1 }` (For fast order history listings)
   - `{ vendor: 1, createdAt: -1 }` (For fast vendor billing list processing)
   - `{ saleDate: -1 }` (For temporal sales analytics queries)

---

## 3. Aggregation Pipelines

### 3.1 GMV & Sales Metrics Aggregation Pipeline
This pipeline aggregates transactions logs over defined ranges to compute net revenues and average order values (AOV):

```javascript
[
  { 
    $match: { 
      vendor: ObjectId("vendor_id"),
      saleDate: { $gte: ISODate("2026-07-01T00:00:00Z") } 
    } 
  },
  {
    $group: {
      _id: null,
      totalRevenue: { $sum: "$totalPrice" },
      totalProfit: { $sum: "$profit" },
      totalUnits: { $sum: "$quantity" },
      averageOrderValue: { $avg: "$totalPrice" }
    }
  }
]
```

### 3.2 Product Average Star Rating Aggregation Pipeline
Executes automatically on review submissions to keep product statistics updated:

```javascript
[
  { $match: { product: ObjectId("product_id"), isApproved: true } },
  {
    $group: {
      _id: "$product",
      averageRating: { $avg: "$rating" },
      totalReviews: { $sum: 1 }
    }
  }
]
```
