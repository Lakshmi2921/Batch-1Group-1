# ShopSense – Entity Relationship Diagram

## Overview
This document describes the complete database schema for ShopSense using an Entity-Relationship (ER) diagram. The platform uses **MongoDB** (primary) for flexible document storage and **Redis** for caching.

---

## ER Diagram

```mermaid
erDiagram
    VENDOR {
        ObjectId _id PK
        string name
        string email UK
        string password
        string businessName
        string businessType
        string status
        string role
        boolean isVerified
        boolean isEmailVerified
        number rating
        number commissionRate
        number totalRevenue
        date createdAt
    }

    ADMIN {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role
        object permissions
        date createdAt
    }

    CUSTOMER {
        ObjectId _id PK
        string name
        string email UK
        string segment
        number lifetimeValue
        number averageOrderValue
        number purchaseFrequency
        number loyaltyScore
        number churnProbability
        boolean isActive
        date createdAt
    }

    PRODUCT {
        ObjectId _id PK
        string name
        string sku UK
        string description
        number price
        number stock
        string status
        number averageRating
        number totalSold
        number viewCount
        date createdAt
    }

    CATEGORY {
        ObjectId _id PK
        string name
        string slug UK
        string description
        boolean isActive
    }

    ORDER {
        ObjectId _id PK
        string orderNumber UK
        number subtotal
        number total
        string status
        string paymentStatus
        string paymentMethod
        string currency
        date createdAt
    }

    INVENTORY {
        ObjectId _id PK
        string sku UK
        number currentStock
        number warehouseStock
        number reservedStock
        number availableStock
        number lowStockThreshold
        string status
        number riskScore
        date lastRestocked
    }

    FORECAST {
        ObjectId _id PK
        date forecastDate
        string forecastPeriod
        number predictedStock
        number predictedDemand
        number confidenceLevel
        number forecastAccuracy
        string model
        number safetyStock
        number reorderPoint
        number inventoryRiskScore
        date createdAt
    }

    RECOMMENDATION {
        ObjectId _id PK
        string type
        object algorithm
        boolean isActive
        date updatedAt
    }

    TRANSACTION {
        ObjectId _id PK
        string type
        number amount
        string currency
        string status
        string reference
        date createdAt
    }

    SALES {
        ObjectId _id PK
        number quantity
        number unitPrice
        number totalPrice
        number commission
        date saleDate
    }

    REVIEW {
        ObjectId _id PK
        number rating
        string comment
        boolean isVerified
        date createdAt
    }

    NOTIFICATION {
        ObjectId _id PK
        string type
        string title
        string message
        boolean isRead
        date createdAt
    }

    AUDIT_LOG {
        ObjectId _id PK
        string action
        string entity
        object changes
        string ipAddress
        date createdAt
    }

    CART {
        ObjectId _id PK
        array items
        number total
        date updatedAt
    }

    WISHLIST {
        ObjectId _id PK
        array products
        date createdAt
    }

    %% Relationships
    VENDOR ||--o{ PRODUCT : "sells"
    VENDOR ||--o{ INVENTORY : "manages"
    VENDOR ||--o{ ORDER : "receives"
    VENDOR ||--o{ TRANSACTION : "earns"
    VENDOR ||--o{ SALES : "generates"
    VENDOR ||--o{ NOTIFICATION : "receives"

    CUSTOMER ||--o{ ORDER : "places"
    CUSTOMER ||--o{ REVIEW : "writes"
    CUSTOMER ||--o{ NOTIFICATION : "receives"
    CUSTOMER ||--|| CART : "has"
    CUSTOMER ||--|| WISHLIST : "has"
    CUSTOMER ||--o{ RECOMMENDATION : "receives"

    PRODUCT ||--|| INVENTORY : "tracked_in"
    PRODUCT ||--o{ REVIEW : "has"
    PRODUCT ||--o{ SALES : "generates"
    PRODUCT ||--o{ FORECAST : "has"
    PRODUCT ||--o{ RECOMMENDATION : "included_in"
    PRODUCT }o--|| CATEGORY : "belongs_to"

    ORDER ||--o{ TRANSACTION : "triggers"
    ORDER ||--o{ SALES : "contains"

    ADMIN ||--o{ AUDIT_LOG : "creates"
    ADMIN ||--o{ VENDOR : "approves"
```

---

## Key Relationships

| Relationship | Type | Description |
|---|---|---|
| Vendor → Product | One-to-Many | A vendor can list many products |
| Product → Inventory | One-to-One | Each product has one inventory record |
| Customer → Order | One-to-Many | A customer can place many orders |
| Order → Transaction | One-to-Many | Each order generates transactions |
| Product → Forecast | One-to-Many | Multiple forecasts per product (weekly/monthly/quarterly) |
| Customer → Recommendation | One-to-Many | Personalized recommendations per customer |
| Product → Review | One-to-Many | Products have many reviews |
| Admin → AuditLog | One-to-Many | All admin actions are logged |

---

## Database Collections Summary

| Collection | Document Count (Seed) | Primary Index |
|---|---|---|
| vendors | ~50 | email, status |
| customers | ~500 | email, segment |
| products | ~200 | name, sku, vendor, category |
| orders | ~2000 | customer, vendor, status |
| inventory | ~200 | product+vendor (unique) |
| forecasts | ~600 | product, forecastDate |
| recommendations | ~500 | customer, isActive |
| transactions | ~2000 | order, vendor |
| sales | ~2000 | product, vendor, saleDate |
| reviews | ~1000 | product, customer |
| notifications | ~5000 | recipient, isRead |
| audit_logs | ~10000 | action, entity, createdAt |
