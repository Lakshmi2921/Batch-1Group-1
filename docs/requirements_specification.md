# Requirements Specification - ShopSense

This document establishes the comprehensive Requirements Specification, Feature List, User Stories, Acceptance Criteria, and Functional Flows for the ShopSense Multi-Vendor E-Commerce Analytics Platform.

---

## 1. Requirement Classifications

### 1.1 Functional Requirements (FR)
- **FR-1: Vendor Management**: Enable registration, JWT-based credentials login, profile configuration updates, and admin-led state approvals, suspensions, or reactivations.
- **FR-2: Product Catalogue**: Provide CRUD operations for store items containing custom descriptions, variant tables (size, color options), SKU codes, barcode strings, category ids, and product review ratings.
- **FR-3: Inventory Tracking**: Monitor real-time current stock, warehouse reserves, and reserved stock for checkout holds. Generate inbound/outbound adjustment transaction logs automatically.
- **FR-4: Sales & GMV Engine**: Aggregate sales ledgers to calculate gross revenue, net profit margins, daily/weekly/monthly trends, and geographical revenue splits.
- **FR-5: Operational Portals**: Render distinct interactive spaces tailored to Admin, Vendor, Customer, Warehouse Manager, Delivery Partner, and Support Team personas.

### 1.2 Non-Functional Requirements (NFR)
- **NFR-1: Visual Design**: Apply high-fidelity dark-mode glassmorphic layouts styled with customized Tailwind filters, responsive grid designs, and Outfit/Inter typography hierarchy.
- **NFR-2: Responsiveness**: Seamless scaling across mobile, tablet, and desktop screens using flex-grids.
- **NFR-3: Accessibility (a11y)**: Adhere to WCAG 2.1 AA criteria, including color contrast guidelines and keyboard navigation accessibility.

### 1.3 Business Requirements (BR)
- **BR-1: Commission Model**: Secure a 10% marketplace fee on checkout sales transactions.
- **BR-2: Inventory Safety**: Mitigate understocking/overstocking issues to reduce vendor storage overhead by at least 20%.

### 1.4 Technical & Database Requirements (TR)
- **TR-1: Monorepo Microservices**: Maintain decoupled frontend (React/Vite), backend (Node/Express), and AI (Python/Flask) services.
- **TR-2: Schema Integrity**: Document 17 database models with strict field validation, indexes, and aggregation keys.

### 1.5 AI & Analytics Requirements (AR)
- **AR-1: Demand Forecasting**: Run Prophet & Random Forest algorithms to predict inventory levels for 7/30/90 days ahead.
- **AR-2: Customer Segmentation**: Run K-Means and DBSCAN clustering models to group buyers into Premium, Frequent, Dormant, and Churn Risk segments.
- **AR-3: Recommendations Engine**: Build hybrid filtering algorithms incorporating collaborative filtering and content preferences.

### 1.6 Security Requirements (SR)
- **SR-1: Threat Mitigation**: Secure endpoints using JWT authentication, role-based controls, Helmet middleware, rate limiters, XSS sanitizers, and database query injection sanitizations.

---

## 2. Comprehensive Feature List

| Feature ID | Module | Title / Description | Priority | Target Milestone |
|:---|:---|:---|:---|:---|
| FEAT-1.1 | Auth | Multi-Role Authentication System (Admin/Vendor/Buyer) | Critical | Milestone 1 |
| FEAT-1.2 | Auth | Email Verification & Token-based Password Reset | High | Milestone 1 |
| FEAT-2.1 | Catalog | Product Catalogue Manager with variants and SKU tags | Critical | Milestone 1 |
| FEAT-2.2 | Catalog | Reviews & Star Ratings with verified purchase tags | High | Milestone 1 |
| FEAT-3.1 | Inventory | Stock Levels Tracking (Warehouse vs Reserved) | Critical | Milestone 1 |
| FEAT-3.2 | Inventory | Movement Transaction logs & Restock Suggestions | High | Milestone 1 |
| FEAT-4.1 | Analytics | Sales Dashboards (GMV, Profit, Region Revenues) | High | Milestone 1 |
| FEAT-5.1 | AI | Prophet & RandomForest Demand Forecast Projections | Critical | Milestone 2 |
| FEAT-5.2 | AI | K-Means & DBSCAN Customer Segmentation Clustering | High | Milestone 2 |
| FEAT-5.3 | AI | Personalization Hybrid Recommendations Engine | High | Milestone 2 |
| FEAT-6.1 | Validation | ML Model Metrics Reports (RMSE, MAPE, Confusion Matrix) | High | Milestone 2 |

---

## 3. User Stories & Acceptance Criteria

### User Story US-01: Admin Approval
> **As an** Admin  
> **I want to** review and approve new vendor registration applications  
> **So that** only verified seller partners can catalog products in the marketplace.

- **Acceptance Criteria**:
  1. Admin sees a list of pending vendors in their dashboard.
  2. Click "Approve Account" updates vendor state from `pending` to `active`.
  3. Automatically initialize an empty inventory ledger for the vendor.
  4. Emit a real-time notification to the vendor partner console.

### User Story US-02: Demand Forecasting
> **As a** Vendor Partner  
> **I want to** view forecasted demand levels for the next 30 days  
> **So that** I can adjust warehouse supplies to prevent stockout events.

- **Acceptance Criteria**:
  1. Dashboard displays an interactive Prophet forecast trend graph.
  2. Display clear safety stock level recommendations and reorder point numbers.
  3. Include a model confidence score (aiming for $\ge 80\%$ accuracy).

---

## 4. Functional Flow Diagrams

### Purchase Fulfill Flow
```mermaid
graph TD
    A[Customer Checkout] -->|POST /api/orders| B(Deduct stock from Inventory)
    B --> C{Stock Available?}
    C -->|Yes| D[Create Order, Transaction & Sales Log]
    C -->|No| E[Return Insufficient Stock Error]
    D --> F[Emit Order WS to Vendor Console]
    F --> G[Nodemailer Dispatch Invoices Email]
```

### AI Analytics Generation Flow
```mermaid
graph TD
    A[Admin Trigger Run] -->|POST /api/forecast/trigger| B(Proxy to Flask AI service)
    B --> C[Fetch 30-Day Historical Sales Records]
    C --> D[Compute RandomForest & Prophet projections]
    D --> E[Save Forecast & Recommendations docs to DB]
    E --> F[Generate MAE/MAPE validation metrics report]
```
