# ShopSense – UML Class Diagram

## Overview
This document describes the key domain classes and their relationships for the ShopSense platform using UML Class Diagrams.

---

## Core Domain Classes

```mermaid
classDiagram
    class Vendor {
        +ObjectId id
        +String name
        +String email
        +String password
        +String businessName
        +String status
        +String role
        +Boolean isVerified
        +Number rating
        +Number commissionRate
        +Number totalRevenue
        +comparePassword(pwd) Boolean
        +generateAuthToken() String
        +generateEmailVerificationToken() String
        +generatePasswordResetToken() String
    }

    class Customer {
        +ObjectId id
        +String name
        +String email
        +String segment
        +Number lifetimeValue
        +Number averageOrderValue
        +Number purchaseFrequency
        +Number loyaltyScore
        +Number churnProbability
        +Array purchaseHistory
        +Array browsingHistory
        +Boolean isActive
    }

    class Admin {
        +ObjectId id
        +String name
        +String email
        +String role
        +Object permissions
        +comparePassword(pwd) Boolean
        +generateAuthToken() String
    }

    class Product {
        +ObjectId id
        +String name
        +String sku
        +String description
        +Number price
        +Number stock
        +String status
        +Number averageRating
        +Number totalSold
        +Number viewCount
        +Number discountPercentage
        +Boolean inStock
        +Boolean isLowStock
    }

    class Inventory {
        +ObjectId id
        +String sku
        +Number currentStock
        +Number warehouseStock
        +Number reservedStock
        +Number availableStock
        +Number lowStockThreshold
        +String status
        +Number riskScore
        +Array movements
        +computeAvailableStock() Number
        +computeTotalValue() Number
        +autoSetStatus() void
    }

    class Order {
        +ObjectId id
        +String orderNumber
        +Array items
        +Number subtotal
        +Number total
        +String status
        +String paymentStatus
        +String paymentMethod
        +generateOrderNumber() String
    }

    class Forecast {
        +ObjectId id
        +Date forecastDate
        +String forecastPeriod
        +Number predictedStock
        +Number predictedDemand
        +Number confidenceLevel
        +Number forecastAccuracy
        +String model
        +Number safetyStock
        +Number reorderPoint
        +Number inventoryRiskScore
    }

    class Recommendation {
        +ObjectId id
        +String type
        +Array products
        +Object algorithm
        +Boolean isActive
    }

    class InventoryForecaster {
        +LinearRegression lr_model
        +RandomForestRegressor rf_model
        +StandardScaler scaler
        +Boolean is_trained
        +train_and_predict(df, days_ahead) Tuple
        +get_validation_metrics(df) Dict
        +_engineer_features(df) DataFrame
    }

    class CustomerSegmenter {
        +KMeans kmeans
        +AgglomerativeClustering hierarchical
        +StandardScaler scaler
        +Int n_clusters
        +fit_predict(features) Array
        +get_segment_name(cluster_id) String
        +get_validation_report(features) Dict
        +get_2d_projection(features) Array
    }

    class RecommendationEngine {
        +Float cf_weight
        +Float cb_weight
        +Float trending_weight
        +TfidfVectorizer tfidf
        +compute_hybrid_recs(categories, products, history, limit) Array
        +get_validation_metrics(products) Dict
        +_build_content_matrix(products) ndarray
    }

    %% Associations
    Vendor "1" --> "many" Product : sells
    Vendor "1" --> "many" Order : receives
    Customer "1" --> "many" Order : places
    Customer "1" --> "1" Recommendation : has
    Product "1" --> "1" Inventory : tracked_by
    Product "1" --> "many" Forecast : forecasted_by
    Order "1" --> "many" OrderItem : contains
    InventoryForecaster ..> Forecast : generates
    CustomerSegmenter ..> Customer : segments
    RecommendationEngine ..> Recommendation : creates
```

---

## Service Layer Classes

```mermaid
classDiagram
    class AuthController {
        +register(req, res) void
        +login(req, res) void
        +logout(req, res) void
        +forgotPassword(req, res) void
        +resetPassword(req, res) void
        +verifyEmail(req, res) void
    }

    class CustomerController {
        +getCustomers(req, res) void
        +getCustomer(req, res) void
        +segmentCustomers(req, res) void
        +getCustomerAnalytics(req, res) void
        +trackActivity(req, res) void
        +getCustomerCLV(req, res) void
    }

    class InventoryController {
        +getInventory(req, res) void
        +updateStock(req, res) void
        +getLowStockAlerts(req, res) void
        +getMovementHistory(req, res) void
        +triggerRestock(req, res) void
    }

    class RecommendationController {
        +getRecommendations(req, res) void
        +recommendProducts(req, res) void
        +triggerRecommendations(req, res) void
    }

    class EmailService {
        +sendVerificationEmail(email, token) void
        +sendPasswordReset(email, token) void
        +sendOrderConfirmation(order) void
        +sendLowStockAlert(vendor, product) void
    }

    class CacheService {
        +get(key) Promise
        +set(key, value, ttl) Promise
        +del(key) Promise
        +flush() Promise
    }

    class SocketService {
        +initSocket(server) void
        +emitToVendor(vendorId, event, data) void
        +emitToAdmin(event, data) void
        +broadcastLowStock(data) void
    }

    AuthController ..> EmailService : uses
    CustomerController ..> CacheService : uses
    InventoryController ..> SocketService : uses
```

---

## Design Patterns Used

| Pattern | Where Used | Purpose |
|---|---|---|
| MVC | Express Controllers | Separation of concerns |
| Repository | Mongoose Models | Data access abstraction |
| Observer | Socket.io | Real-time events |
| Strategy | Recommendation Engine | Pluggable algorithms |
| Facade | AI Service | Unified ML interface |
| Singleton | Redis Cache | Single cache instance |
