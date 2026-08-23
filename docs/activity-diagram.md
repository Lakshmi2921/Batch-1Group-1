# ShopSense – Activity Diagrams

## Overview
Activity diagrams illustrating the main business process flows in ShopSense.

---

## 1. Vendor Onboarding Process

```mermaid
flowchart TD
    Start([Start: Vendor Visits Platform]) --> Register[Fill Registration Form]
    Register --> Validate{Form Valid?}
    Validate -->|No| Register
    Validate -->|Yes| CreateAccount[Create Vendor Account]
    CreateAccount --> SendEmail[Send Verification Email]
    SendEmail --> VerifyEmail{Email Verified?}
    VerifyEmail -->|No - Resend| SendEmail
    VerifyEmail -->|Yes| PendingStatus[Status: Pending]
    PendingStatus --> AdminReview[Admin Reviews Application]
    AdminReview --> Decision{Admin Decision}
    Decision -->|Approve| ActiveStatus[Status: Active]
    Decision -->|Reject| RejectedStatus[Status: Rejected]
    ActiveStatus --> VendorDashboard[Access Vendor Dashboard]
    VendorDashboard --> End([End])
    RejectedStatus --> NotifyVendor[Send Rejection Email]
    NotifyVendor --> End
```

---

## 2. AI Inventory Forecasting Workflow

```mermaid
flowchart TD
    Start([Trigger: Scheduled/Manual]) --> FetchProducts[Fetch Active Products from DB]
    FetchProducts --> HasProducts{Products Found?}
    HasProducts -->|No| End([End: No products])
    HasProducts -->|Yes| ForEachProduct[Process Each Product]

    ForEachProduct --> FetchSales[Fetch Sales History]
    FetchSales --> HasSales{Enough Data?}
    HasSales -->|< 5 records| UseSimData[Generate Synthetic Baseline]
    HasSales -->|>= 5 records| UseRealData[Use Historical Sales Data]

    UseSimData --> EngineerFeatures[Feature Engineering]
    UseRealData --> EngineerFeatures

    EngineerFeatures --> TrainModels[Train Linear Regression + Random Forest]
    TrainModels --> Ensemble[Ensemble: 40% LR + 60% RF]
    Ensemble --> PredictDemand[Predict Next 7 Days Demand]
    PredictDemand --> CalcMetrics[Calculate RMSE, MAE, MAPE, Accuracy]
    CalcMetrics --> MeetsTarget{Accuracy >= 80%?}
    MeetsTarget -->|Yes| SaveForecast[Save Forecast to DB: PASS]
    MeetsTarget -->|No| SaveForecast[Save Forecast to DB: WARNING]
    SaveForecast --> CalcRisk[Calculate Safety Stock, Reorder Point, Risk Score]
    CalcRisk --> MoreProducts{More Products?}
    MoreProducts -->|Yes| ForEachProduct
    MoreProducts -->|No| AggregateResults[Aggregate Validation Results]
    AggregateResults --> ReturnReport[Return Validation Report]
    ReturnReport --> End2([End])
```

---

## 3. Customer Segmentation & Recommendation Pipeline

```mermaid
flowchart TD
    Start([Trigger Segmentation]) --> FetchCustomers[Fetch All Customers from DB]
    FetchCustomers --> HasCustomers{Customers Found?}
    HasCustomers -->|No| End([End])
    HasCustomers -->|Yes| ExtractFeatures[Extract Features: CLV, Loyalty, AOV, Frequency]

    ExtractFeatures --> Normalize[Normalize Features - StandardScaler]
    Normalize --> KMeans[Run K-Means Clustering]
    KMeans --> CalcSilhouette[Calculate Silhouette Score]
    CalcSilhouette --> QualityCheck{Quality >= 85%?}

    QualityCheck -->|No| AdjustK[Adjust K / Try Hierarchical] --> KMeans
    QualityCheck -->|Yes| MapSegments[Map Cluster → Segment Name]

    MapSegments --> UpdateDB[Update Customer.segment in DB]
    UpdateDB --> TriggerRec[Trigger Recommendation Engine]

    TriggerRec --> FetchProducts[Fetch Active Products]
    FetchProducts --> ForEachCustomer[Process Each Customer]

    ForEachCustomer --> ContentBased[Layer 1: Content-Based TF-IDF]
    ContentBased --> Collaborative[Layer 2: Collaborative Filtering by Segment]
    Collaborative --> TrendingBoost[Layer 3: Trending Boost by viewCount + salesCount]
    TrendingBoost --> PriceFilter[Price Range Filter - AOV ± 50%]
    PriceFilter --> RankResults[Rank by Composite Score]
    RankResults --> Top6[Select Top 6 Recommendations]
    Top6 --> SaveRec[Save to recommendations Collection]
    SaveRec --> MoreCustomers{More Customers?}
    MoreCustomers -->|Yes| ForEachCustomer
    MoreCustomers -->|No| ValidateRec[Validate: Relevance >= 75%]
    ValidateRec --> Done([End: Complete])
```

---

## 4. Order-to-Fulfillment Activity

```mermaid
flowchart TD
    Start([Customer Places Order]) --> CheckStock{Stock Available?}
    CheckStock -->|No| NotifyOOS[Notify: Out of Stock]
    NotifyOOS --> End([End])
    CheckStock -->|Yes| CreateOrder[Create Order: status=pending]
    CreateOrder --> ProcessPayment[Process Payment]
    ProcessPayment --> PaymentResult{Payment Successful?}
    PaymentResult -->|Fail| UpdateFail[Update paymentStatus=failed]
    UpdateFail --> NotifyFail[Notify Customer of Failure]
    NotifyFail --> End
    PaymentResult -->|Success| ConfirmOrder[status=confirmed, paymentStatus=paid]
    ConfirmOrder --> DecrementStock[Decrement Product Stock]
    DecrementStock --> NotifyVendor[Real-time Socket Event to Vendor]
    NotifyVendor --> PrepareOrder[Vendor: status=processing]
    PrepareOrder --> ShipOrder[Vendor Ships: status=shipped]
    ShipOrder --> UpdateTracking[Update Tracking Number & Carrier]
    UpdateTracking --> DeliveryCheck{Delivered?}
    DeliveryCheck -->|No| WaitDelivery[Wait]
    WaitDelivery --> DeliveryCheck
    DeliveryCheck -->|Yes| CompleteOrder[status=delivered]
    CompleteOrder --> RecordSales[Record Sales Transaction]
    RecordSales --> PromptReview[Prompt Customer for Review]
    PromptReview --> End2([End])
```
