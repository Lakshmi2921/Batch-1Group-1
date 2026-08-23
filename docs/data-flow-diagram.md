# ShopSense – Data Flow Diagrams (DFD)

## Overview
This document presents Data Flow Diagrams at Level 0, Level 1, and Level 2 for the ShopSense platform.

---

## DFD Level 0 – Context Diagram

The Context Diagram shows ShopSense as a single system with external entities.

```mermaid
graph LR
    ADMIN(["👤 Admin"])
    VENDOR(["👤 Vendor"])
    CUSTOMER(["👤 Customer"])
    AI(["🤖 AI/ML Service"])
    EMAIL(["📧 Email Service"])

    subgraph SS["ShopSense System"]
        SYS[("🏪 ShopSense\nPlatform")]
    end

    ADMIN -->|"Manage vendors, view analytics, audit logs"| SYS
    VENDOR -->|"Register, list products, manage inventory"| SYS
    CUSTOMER -->|"Browse, purchase, review"| SYS
    SYS -->|"KPIs, reports, alerts"| ADMIN
    SYS -->|"Dashboard, orders, revenue"| VENDOR
    SYS -->|"Recommendations, order status"| CUSTOMER
    SYS -->|"Customer data, product data, sales history"| AI
    AI -->|"Forecasts, segments, recommendations"| SYS
    SYS -->|"Verification, reset, alerts"| EMAIL
```

---

## DFD Level 1 – Main Sub-Systems

```mermaid
graph TD
    VENDOR(["👤 Vendor"])
    CUSTOMER(["👤 Customer"])
    ADMIN(["👤 Admin"])
    AI(["🤖 AI Service"])

    subgraph P1["1. Auth & User Mgmt"]
        A1[Register/Login]
        A2[JWT Generation]
        A3[Email Verification]
    end

    subgraph P2["2. Marketplace"]
        B1[Product Catalogue]
        B2[Order Processing]
        B3[Payment Handling]
    end

    subgraph P3["3. Inventory Intelligence"]
        C1[Stock Management]
        C2[Forecast Engine]
        C3[Alert System]
    end

    subgraph P4["4. Customer Analytics"]
        D1[Behaviour Tracking]
        D2[Segmentation Engine]
        D3[CLV & Churn]
    end

    subgraph P5["5. Recommendation Engine"]
        E1[Content-Based Filtering]
        E2[Collaborative Filtering]
        E3[Trending Boost]
    end

    subgraph P6["6. Analytics & Reports"]
        F1[Sales Analytics]
        F2[Revenue Reports]
        F3[Export PDF/CSV]
    end

    DS1[("📦 MongoDB")]
    DS2[("⚡ Redis Cache")]

    VENDOR --> P1 --> DS1
    CUSTOMER --> P1
    ADMIN --> P1
    VENDOR --> P2 --> DS1
    CUSTOMER --> P2
    VENDOR --> P3 --> DS1
    P3 <--> AI
    CUSTOMER --> P4 --> DS1
    P4 <--> AI
    CUSTOMER --> P5 --> DS1
    P5 <--> AI
    ADMIN --> P6 --> DS2
    VENDOR --> P6
    DS1 <--> DS2
```

---

## DFD Level 2 – Inventory Intelligence Sub-System

```mermaid
graph TD
    VENDOR(["👤 Vendor"])
    AI(["🤖 AI/ML Flask"])

    subgraph L2["Inventory Intelligence System"]
        P31[/"3.1 Receive Stock Update"/]
        P32[/"3.2 Validate Movement"/]
        P33[/"3.3 Update Inventory Record"/]
        P34[/"3.4 Calculate Available Stock"/]
        P35[/"3.5 Check Alert Thresholds"/]
        P36[/"3.6 Trigger AI Forecast"/]
        P37[/"3.7 Store Forecast Results"/]
        P38[/"3.8 Generate Risk Score"/]
        P39[/"3.9 Send Low Stock Alert"/]
    end

    DS_INV[("Inventory Collection")]
    DS_FORE[("Forecast Collection")]
    DS_PROD[("Products Collection")]
    DS_SALES[("Sales Collection")]
    SOCKET[("Socket.io")]

    VENDOR -->|"quantity, type"| P31
    P31 --> P32
    P32 -->|"valid movement"| P33
    P33 --> DS_INV
    P33 --> P34
    P34 -->|"available = current - reserved"| DS_INV
    P34 --> P35
    P35 -->|"stock < threshold"| P39
    P39 --> SOCKET
    SOCKET -->|"🔔 Low Stock Alert"| VENDOR

    P35 -->|"schedule trigger"| P36
    DS_PROD -->|"product list"| P36
    DS_SALES -->|"sales history"| P36
    P36 --> AI
    AI -->|"predicted demand, confidence"| P37
    P37 --> DS_FORE
    P37 --> P38
    P38 -->|"risk_score = f(confidence, stock, demand)"| DS_FORE
```

---

## DFD Level 2 – Customer Analytics Sub-System

```mermaid
graph TD
    CUSTOMER(["👤 Customer"])
    AI(["🤖 AI/ML Flask"])
    ADMIN(["👤 Admin"])

    subgraph L2["Customer Analytics System"]
        P41[/"4.1 Track Browsing Activity"/]
        P42[/"4.2 Track Purchase Activity"/]
        P43[/"4.3 Compute CLV"/]
        P44[/"4.4 Extract Features"/]
        P45[/"4.5 Run K-Means Clustering"/]
        P46[/"4.6 Assign Segment Labels"/]
        P47[/"4.7 Run Churn Prediction"/]
        P48[/"4.8 Generate Recommendations"/]
    end

    DS_CUST[("Customers Collection")]
    DS_ORDERS[("Orders Collection")]
    DS_REC[("Recommendations Collection")]

    CUSTOMER -->|"product views, searches"| P41
    P41 --> DS_CUST
    CUSTOMER -->|"purchases"| P42
    P42 --> DS_ORDERS
    DS_ORDERS -->|"purchase history"| P43
    P43 -->|"CLV = AOV × Frequency × Lifespan"| DS_CUST
    DS_CUST -->|"CLV, Loyalty, AOV, Frequency"| P44
    ADMIN -->|"trigger segmentation"| P45
    P44 --> P45
    P45 --> AI
    AI -->|"cluster labels, silhouette score"| P46
    P46 --> DS_CUST
    P46 --> P47
    P47 --> AI
    AI -->|"churn probabilities"| DS_CUST
    DS_CUST -->|"segments + preferences"| P48
    P48 --> AI
    AI -->|"ranked recommendations"| DS_REC
```

---

## Data Stores Summary

| Data Store | Technology | Key Collections/Tables |
|---|---|---|
| Primary DB | MongoDB | All 16 collections |
| Cache Layer | Redis | Sessions, analytics, rate limits |
| File Storage | Local/S3 | Product images, PDF reports |
| Message Queue | Socket.io | Real-time events |
