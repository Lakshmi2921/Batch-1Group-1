# ShopSense – Use Case Diagram

## Overview
This document describes the use cases for all three actors in the ShopSense platform: **Admin**, **Vendor**, and **Customer**.

---

## System Use Case Diagram

```mermaid
graph TD
    subgraph System["ShopSense Platform"]
        subgraph Auth["Authentication"]
            UC1[Register Account]
            UC2[Login]
            UC3[Verify Email]
            UC4[Reset Password]
            UC5[Logout]
        end

        subgraph VendorMgmt["Vendor Management"]
            UC10[Register as Vendor]
            UC11[Manage Business Profile]
            UC12[View Vendor Dashboard]
            UC13[Track Revenue & Analytics]
            UC14[Manage Commission Settings]
        end

        subgraph ProductMgmt["Product Management"]
            UC20[Add Product]
            UC21[Edit Product]
            UC22[Delete Product]
            UC23[Upload Product Images]
            UC24[Manage Product Variants]
            UC25[Set SKU & Barcode]
            UC26[Search & Filter Products]
        end

        subgraph InventoryMgmt["Inventory Management"]
            UC30[View Inventory Status]
            UC31[Update Stock Levels]
            UC32[View Stock History]
            UC33[Receive Low Stock Alerts]
            UC34[Trigger Restock]
            UC35[View AI Forecast]
        end

        subgraph OrderMgmt["Order Management"]
            UC40[Place Order]
            UC41[Track Order Status]
            UC42[Cancel Order]
            UC43[Request Refund]
            UC44[Process Order]
        end

        subgraph Analytics["Sales & Analytics"]
            UC50[View Revenue Dashboard]
            UC51[Export CSV Reports]
            UC52[Export PDF Reports]
            UC53[View GMV & KPIs]
            UC54[View Heatmap]
        end

        subgraph AI["AI/ML Features"]
            UC60[View Inventory Forecast]
            UC61[Trigger Customer Segmentation]
            UC62[View Customer CLV]
            UC63[Get Personalized Recommendations]
            UC64[View Churn Risk]
            UC65[Validate AI Models]
        end

        subgraph Admin["Admin Panel"]
            UC70[Approve/Reject Vendor]
            UC71[Suspend/Reactivate Vendor]
            UC72[View All Platform Analytics]
            UC73[Manage User Roles]
            UC74[View Audit Logs]
        end
    end

    ADMIN(("👤 Admin"))
    VENDOR(("👤 Vendor"))
    CUSTOMER(("👤 Customer"))

    ADMIN --> UC1
    ADMIN --> UC2
    ADMIN --> UC70
    ADMIN --> UC71
    ADMIN --> UC72
    ADMIN --> UC73
    ADMIN --> UC74
    ADMIN --> UC50
    ADMIN --> UC65

    VENDOR --> UC1
    VENDOR --> UC2
    VENDOR --> UC3
    VENDOR --> UC4
    VENDOR --> UC10
    VENDOR --> UC11
    VENDOR --> UC12
    VENDOR --> UC13
    VENDOR --> UC20
    VENDOR --> UC21
    VENDOR --> UC22
    VENDOR --> UC23
    VENDOR --> UC24
    VENDOR --> UC25
    VENDOR --> UC30
    VENDOR --> UC31
    VENDOR --> UC32
    VENDOR --> UC33
    VENDOR --> UC35
    VENDOR --> UC44
    VENDOR --> UC50
    VENDOR --> UC51
    VENDOR --> UC52
    VENDOR --> UC60

    CUSTOMER --> UC1
    CUSTOMER --> UC2
    CUSTOMER --> UC3
    CUSTOMER --> UC4
    CUSTOMER --> UC26
    CUSTOMER --> UC40
    CUSTOMER --> UC41
    CUSTOMER --> UC42
    CUSTOMER --> UC43
    CUSTOMER --> UC63
```

---

## Detailed Use Case Descriptions

### UC63: Get Personalized Recommendations
| Attribute | Detail |
|---|---|
| **Actor** | Customer |
| **Precondition** | Customer is authenticated and has browsing/purchase history |
| **Main Flow** | 1. Customer visits recommendations page → 2. System loads hybrid engine → 3. Content-Based: matches preferred categories → 4. Collaborative: finds similar customers → 5. Trending Boost: applies view/sales velocity → 6. Returns top 6 ranked recommendations |
| **Alternative** | If no history, returns trending products |
| **Postcondition** | Customer sees personalized product list with relevance scores |
| **Business Rule** | Relevance score must be ≥ 75% |

### UC60: View Inventory Forecast
| Attribute | Detail |
|---|---|
| **Actor** | Vendor, Admin |
| **Precondition** | Products exist with sales history or AI forecasting has been triggered |
| **Main Flow** | 1. User opens Forecast Dashboard → 2. System fetches AI-generated forecasts → 3. Displays predicted demand, safety stock, reorder point → 4. Shows confidence level and risk score |
| **Business Rule** | Forecast accuracy must be ≥ 80% |

### UC61: Trigger Customer Segmentation
| Attribute | Detail |
|---|---|
| **Actor** | Admin, Vendor |
| **Precondition** | Customers exist in database |
| **Main Flow** | 1. Trigger segmentation → 2. AI service runs K-Means clustering → 3. Customers assigned to 8 segments → 4. Results displayed in scatter chart |
| **Business Rule** | Clustering quality must be ≥ 85% |

### UC70: Approve/Reject Vendor
| Attribute | Detail |
|---|---|
| **Actor** | Admin |
| **Precondition** | Vendor has registered and is in 'pending' status |
| **Main Flow** | 1. Admin views pending vendors → 2. Reviews business details → 3. Approves (status → 'active') or Rejects (status → 'rejected') → 4. Vendor receives email notification |
| **Postcondition** | Vendor can (or cannot) access platform features |
