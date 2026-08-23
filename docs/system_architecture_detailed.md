# System Architecture - ShopSense

This document establishes the detailed System Architecture, Data Flow Diagrams (DFD), Sequence Diagrams, and Use Case Diagrams for the ShopSense Multi-Vendor E-Commerce Analytics Platform.

---

## 1. DFD Level 0, 1 & 2

### 1.1 DFD Level 0 (Context Diagram)
```mermaid
graph LR
    User[User: Vendor / Admin / Buyer] -->|Credentials / Queries| ShopSense[ShopSense System]
    ShopSense -->|Invoices / PDF Reports / Forecast Curves| User
```

### 1.2 DFD Level 1 (Data Processes)
```mermaid
graph TD
    User[User] -->|Checkout Payload| ProcessOrder(Process Order)
    User -->|Catalog Query| SearchCatalog(Search Catalog)
    User -->|Trigger Models| ProcessAI(Process Analytics & Forecast)
    
    ProcessOrder -->|Deduct Stock| StoreInventory[(Inventory Store)]
    ProcessOrder -->|Log Ledger| StoreSales[(Sales Ledger Store)]
    
    ProcessAI -->|Load Orders| StoreSales
    ProcessAI -->|Upsert Forecasts| StoreForecast[(Forecast Store)]
```

### 1.3 DFD Level 2 (Order Processing details)
```mermaid
graph TD
    A[Checkout Process] -->|Joi Validator| B(Check JWT Authentication)
    B -->|Authorized| C(Check stock levels in Inventory)
    C -->|Stock Available| D(Generate Order Document & settle transaction)
    C -->|Out of stock| E(Return Insufficient stock error)
    D -->|Post-processing| F(Deduct currentStock & add reservedStock)
    D -->|Telemetry| G(Broadcast event via Socket.io)
```

---

## 2. Sequence Diagrams

### 2.1 Authentication Flow (JWT)
```mermaid
sequenceDiagram
    autonumber
    Client ->> Server: POST /api/auth/login {email, password}
    Server ->> Database: Query user details select(+password)
    Database -->> Server: User record matching hash
    Server ->> Server: Verify password hash match (bcrypt)
    Server ->> Server: Sign JWT payload containing role and userType
    Server -->> Client: Return login session token
```

### 2.2 Sequence Diagram: Purchase checkout
```mermaid
sequenceDiagram
    autonumber
    Buyer ->> Backend: POST /api/orders {items, shippingAddress}
    Backend ->> Database: Find Product documents & verify vendor lock
    Database -->> Backend: Product schemas returned
    Backend ->> Database: Update Inventory (reservedStock = reservedStock + qty)
    Backend ->> Database: Create Order, Transaction & Sales documents
    Backend -->> Buyer: 210 Order created successfully
```

---

## 3. Database ER Diagram & Use Case Diagram

### 3.1 ER Diagram
```mermaid
erDiagram
    VENDOR ||--o{ PRODUCT : catalogs
    CUSTOMER ||--o{ ORDER : checks-out
    ORDER ||--|{ SALES : logs
    PRODUCT ||--|| INVENTORY : tracks
    PRODUCT ||--o{ FORECAST : projects
```

### 3.2 Use Case Diagram
```mermaid
left-to-right direction
actor Admin
actor Vendor
actor Customer

rectangle ShopSense {
  Admin --> (Approve Vendor applications)
  Admin --> (Trigger AI Segmentation)
  Vendor --> (Manage Store Products)
  Vendor --> (Update Inventory stocks)
  Customer --> (Place Orders)
  Customer --> (View Personalized Recommendations)
}
```

---

## 4. Deployment Architecture
- **Environment**: Containerized multi-tier Docker orchestration.
- **Reverse Proxy**: Nginx Web Server serving compiled React static assets and forwarding API queries to backend node ports.
- **Databases**: MongoDB instances mapped to persistent volume mounts.
- **Worker Channels**: Thread-pool queues for Python Flask AI calculations.
