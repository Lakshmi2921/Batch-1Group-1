# High-Level Design (HLD)

This document outlines the high-level architecture, subsystem partition, database designs, and third-party integrations of the ShopSense Multi-Vendor E-Commerce Analytics Platform.

---

## 1. System Context & Boundary

```mermaid
graph LR
    User[Buyer / Vendor / Admin] -->|HTTPS / WSS| GW[ShopSense Gateway Node.js]
    GW -->|ORM Driver| DB[(MongoDB database)]
    GW -->|REST Call| AIService[Python AI Analytics Engine]
    AIService -->|Driver| DB
```

- **Client Layer**: Single Page App built using React.js, Tailwind CSS, and Redux Toolkit.
- **Service Layer**: Node.js microservice handling REST endpoints, security controls, token verifications, and real-time Socket.io transmissions.
- **AI Analytics Layer**: Python service analyzing historical orders for customer clustering, recommenders, and ARIMA/Prophet forecasting.
- **Data Persistence**: MongoDB containing 17 schemas tracking catalog lists, orders, transactions, and audit records.

---

## 2. Shared Data Models & Flow Patterns

### Checkout & Stock Deduct Sequence

```mermaid
sequenceDiagram
    autonumber
    Customer ->> Gateway: Submit order checkout payload (POST /api/orders)
    Gateway ->> Database: Query items inventory & reserve stock
    Database -->> Gateway: Stocks confirmed
    Gateway ->> Database: Create Order + Transaction + Sales logs
    Gateway ->> Socket: Emit "order_placed" event to Vendor console
    Gateway -->> Customer: Checkout confirmation (201 Created)
```

### AI Forecasting & Optimization Sequence

```mermaid
sequenceDiagram
    autonumber
    Admin ->> Gateway: Trigger forecast run (POST /api/forecast/trigger)
    Gateway ->> AI Service: Proxy compute request (POST /api/ai/forecast)
    AI Service ->> Database: Extract historical daily sales metrics
    Database -->> AI Service: Sales entries returned
    AI Service ->> AI Service: Train Prophet & Random Forest models
    AI Service ->> Database: Upsert Forecast document
    AI Service -->> Gateway: Completed stats response
    Gateway -->> Admin: AI forecast execution summary (200 OK)
```
