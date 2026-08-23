# ShopSense – Sequence Diagrams

## Overview
This document presents sequence diagrams for the key flows in the ShopSense platform.

---

## 1. Vendor Registration & Authentication Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant API as Express API
    participant Auth as AuthController
    participant DB as MongoDB
    participant Email as Email Service

    C->>API: POST /api/auth/register
    API->>Auth: register(req, res)
    Auth->>DB: Check email uniqueness
    DB-->>Auth: Email available
    Auth->>Auth: Hash password (bcrypt x12)
    Auth->>DB: Create Vendor document
    DB-->>Auth: Vendor created
    Auth->>Auth: Generate email verification token
    Auth->>Email: sendVerificationEmail(email, token)
    Email-->>Auth: Email queued
    Auth-->>API: 201 { success: true, message: 'Verify email' }
    API-->>C: Response

    Note over C,DB: Email Verification
    C->>API: GET /api/auth/verify-email/:token
    API->>Auth: verifyEmail(req, res)
    Auth->>Auth: Hash token, compare with DB
    Auth->>DB: Update isEmailVerified = true
    DB-->>Auth: Updated
    Auth-->>API: 200 { success: true }
    API-->>C: Response

    Note over C,DB: Login
    C->>API: POST /api/auth/login
    API->>Auth: login(req, res)
    Auth->>DB: findOne({ email })
    DB-->>Auth: Vendor document
    Auth->>Auth: comparePassword(bcrypt)
    Auth->>Auth: generateAuthToken (JWT)
    Auth-->>API: 200 { token, data }
    API-->>C: JWT Token
```

---

## 2. AI Inventory Forecasting Flow

```mermaid
sequenceDiagram
    participant V as Vendor
    participant API as Express API
    participant FC as ForecastController
    participant AI as Flask AI Service
    participant ML as InventoryForecaster
    participant DB as MongoDB

    V->>API: POST /api/forecast/trigger
    API->>FC: triggerForecast(req, res)
    FC->>AI: POST /api/ai/forecast
    AI->>DB: Fetch active products
    DB-->>AI: Products list

    loop For each product
        AI->>DB: Fetch sales history
        DB-->>AI: Sales records
        AI->>ML: train_and_predict(sales_df, days_ahead=7)
        ML->>ML: engineer_features (lags, rolling, seasonality)
        ML->>ML: Train LinearRegression + RandomForest
        ML->>ML: Ensemble prediction (0.4 LR + 0.6 RF)
        ML-->>AI: (predicted_demand, confidence_pct)
        AI->>ML: get_validation_metrics(df)
        ML-->>AI: {accuracy, rmse, mae, mape, r2}
        AI->>DB: Upsert forecast document
    end

    AI-->>FC: { accuracy: 86.4, predictions: N, meetsTarget: true }
    FC-->>API: 200 { success: true, data }
    API-->>V: Forecast complete
```

---

## 3. Customer Segmentation & Recommendation Flow

```mermaid
sequenceDiagram
    participant A as Admin
    participant API as Express API
    participant CC as CustomerController
    participant AI as Flask AI Service
    participant ML as CustomerSegmenter
    participant RE as RecommendationEngine
    participant DB as MongoDB

    A->>API: POST /api/customers/segment
    API->>CC: segmentCustomers(req, res)
    CC->>AI: POST /api/ai/segmentation
    AI->>DB: Fetch all customers
    DB-->>AI: Customer documents

    AI->>ML: fit_predict(features)
    ML->>ML: Normalize features (StandardScaler)
    ML->>ML: K-Means clustering (n_clusters=4)
    ML->>ML: Silhouette score calculation
    ML-->>AI: cluster_labels, validation_report

    loop For each customer
        AI->>AI: get_segment_name(cluster_id)
        AI->>DB: Update customer.segment
    end

    AI-->>CC: { silhouetteScore: 0.88, qualityPct: 88.0 }
    CC-->>API: 200 segmentation complete
    API-->>A: Result

    Note over A,DB: Trigger Recommendations
    A->>API: POST /api/recommendations/trigger
    API->>AI: POST /api/ai/recommendations
    AI->>DB: Fetch customers + products

    loop For each customer
        AI->>RE: compute_hybrid_recs(categories, products, history)
        RE->>RE: Content-Based (TF-IDF cosine similarity)
        RE->>RE: Collaborative Filtering (segment peers)
        RE->>RE: Trending Boost (view/sales velocity)
        RE-->>AI: Ranked product list
        AI->>DB: Upsert recommendation document
    end

    AI-->>API: { accuracy: 78.5, meetsTarget: true }
    API-->>A: Recommendations synced
```

---

## 4. Order Placement & Real-Time Notification Flow

```mermaid
sequenceDiagram
    participant C as Customer
    participant API as Express API
    participant OC as OrderController
    participant DB as MongoDB
    participant SK as Socket.io
    participant V as Vendor (Browser)

    C->>API: POST /api/orders
    API->>OC: createOrder(req, res)
    OC->>DB: Validate product availability
    DB-->>OC: Products available
    OC->>OC: Calculate totals, tax, shipping
    OC->>DB: Create Order document
    DB-->>OC: Order created
    OC->>DB: Decrement product stock
    OC->>DB: Record sales transaction
    OC->>SK: emitToVendor(vendorId, 'new_order', orderData)
    SK-->>V: Real-time notification 🔔
    OC-->>API: 201 { success: true, order }
    API-->>C: Order confirmation
```
