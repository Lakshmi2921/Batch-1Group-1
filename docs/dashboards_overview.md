# Dashboards Overview Documentation - ShopSense

This document summarizes the built dashboards, KPI metrics, chart configurations, and interaction flows across all 6 roles of the ShopSense E-Commerce Analytics Platform.

---

## 1. Role-Based Dashboards

### 1.1 Admin Control Tower Dashboard
- **Key KPIs**:
  - Gross Merchandise Value (GMV): Calculated platform-wide revenue.
  - Active Vendors count.
  - Settle Orders volume.
  - Low Stock alert levels.
- **Visualizations**:
  - Revenue Curve: Chart.js Line chart plotting GMV sales trends.
  - Category Share: Pie chart highlighting revenue percentage splits.
  - Heatmap: Stacked bars representing hourly/daily traffic patterns.

### 1.2 Vendor Portal Dashboard
- **Key KPIs**:
  - Store Sales Revenue.
  - Pending Shipments count.
  - Catalog SKU items count.
- **Visualizations**:
  - Stock turnovers: Linear regression / Random Forest predictions curves.
  - Sales volume: Daily sales totals bar charts.

### 1.3 Customer Storefront & Catalog
- **Interactions**:
  - Global catalog search with text queries filters.
  - Fast Category navigation pills.
  - Add to Cart checkout drawer form.

### 1.4 Warehouse Logistics Dashboard
- **Key KPIs**:
  - Warehouse capacity percentage meter.
  - Incoming shipments index logs.
- **Visualizations**:
  - Inventory layout mapping exact Zone Shelf Bin positions.

### 1.5 Delivery & Support Panels
- **Delivery**: Assigned routings dispatch queues with status change triggers.
- **Support**: Priority ticket boxes and live helpdesk chat thread simulators.
