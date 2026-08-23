# Product Design - ShopSense

This document establishes the Information Architecture, Navigation Flow, Screen Flow, Module Dependency Diagram, and UI Sitemap for the ShopSense Multi-Vendor E-Commerce Analytics Platform.

---

## 1. Information Architecture (IA)

```
ShopSense Platform
├── Authentication & User Identity
│   ├── Login (Admin / Vendor / Buyer / support / warehouse / delivery)
│   ├── Register (Vendor Partner, Customer Buyer)
│   └── Profile Management (Billing, Shipping, Operating Hours)
├── Admin Portal (Marketplace Control Hub)
│   ├── Control Tower (KPI Summary Cards, Global Sales GMV)
│   ├── Vendor Applications Registry (Pending, Suspended, Active)
│   └── Platform Audit Log Logs
├── Vendor Portal (Sellers Console)
│   ├── Store Dashboard (Turnovers, Local SKU Stocks)
│   ├── Catalog Editor (Create Product, SKU variants details)
│   └── Orders Fulfillment Log (Pending, Processing, Shipped, Delivered)
├── Customer Storefront (Marketplace Buyer Console)
│   ├── Products Grid (Search Queries, Category Pills)
│   └── Checkout Drawer (Address details, Payment Mode Selection)
├── Logistics & Operation Modules
│   ├── Warehouse Stocks Manager (Shelves capacity, Bin allocations)
│   └── Delivery Dispatch Board (Routings tracking, Delivery confirmations)
└── Support Center
    ├── Ticketing Grid (Priority assignments)
    └── Helpdesk Live Chat box
```

---

## 2. Navigation Flow & UI Sitemap

```mermaid
graph TD
    Landing[Landing Page] --> Login[Authentication Page]
    Login --> RoleSelect{Role Selection}
    
    RoleSelect -->|Admin| AdminPanel[Admin Control Tower]
    RoleSelect -->|Vendor| VendorPanel[Vendor Portal Dashboard]
    RoleSelect -->|Customer| BuyerStore[Customer Storefront Catalog]
    RoleSelect -->|Warehouse| WarehouseBoard[Logistics Shelf Board]
    RoleSelect -->|Delivery| DeliveryBoard[Dispatch Routes Board]
    RoleSelect -->|Support| SupportBoard[Support Ticket Helpdesk]
    
    AdminPanel --> AuditLogs[System Audit Logs]
    AdminPanel --> AnalyticsView[Sales & Revenue Graphs]
    
    VendorPanel --> CatalogEditor[Catalog SKU Editor]
    VendorPanel --> OrdersFulfill[Fulfillment Queue]
    
    BuyerStore --> CartCheckout[Checkout Address Form]
    BuyerStore --> Recommendations[Personalization Picks]
```

---

## 3. Screen Flow Sequence

1. **Visitor Entry**: Visitor hits `Landing Page` -> Clicks `Get Started` -> Redirects to `Authentication`.
2. **Identity Lock**: User inputs email and password credentials -> System checks JWT token -> Redirects to respective role dashboard layout.
3. **Buyer Checkout**: Buyer browses product catalog -> Adds product to checkout holdings -> Opens checkout address form modal -> Submits order -> Receives invoice order confirmation.
4. **Vendor Ship**: Vendor receives alert event -> Navigates to fulfillment orders queue -> Updates tracking state (Processing -> Shipped -> Delivered).

---

## 4. Module Dependency Diagram

```mermaid
graph LR
    Auth[Auth Module] -->|Injects JWT Token| API[API Gateway Service]
    API -->|Resolves SKU details| Catalog[Catalog Module]
    API -->|Updates stock reserves| Inventory[Inventory Module]
    API -->|Aggregates transactions| Sales[Sales Analytics Module]
    API -->|Feeds forecasting model| AI[AI Forecasting Engine]
    API -->|Validates matching indices| Recommendation[Personalization Engine]
```
