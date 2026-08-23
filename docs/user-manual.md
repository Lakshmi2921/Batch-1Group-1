# ShopSense – User Manual

## Welcome to ShopSense

ShopSense is a multi-vendor e-commerce analytics platform. This guide covers the features available to **Customers** and **Vendors**.

---

## Part 1: Getting Started

### 1.1 Registration
1. Visit the platform and click **Get Started** or navigate to `/register`
2. Fill in your details:
   - **Full Name** (required)
   - **Email Address** (required, must be unique)
   - **Password** (minimum 8 characters)
   - **Account Type**: Customer or Vendor
3. Click **Create Account**
4. Check your email for a verification link
5. Click the verification link to activate your account

### 1.2 Login
1. Navigate to `/login`
2. Enter your email and password
3. Click **Sign In**
4. You'll be redirected to your dashboard based on your role

### 1.3 Password Reset
1. Click **Forgot Password** on the login page
2. Enter your registered email
3. Click the reset link sent to your email
4. Enter and confirm your new password

---

## Part 2: Customer Features

### 2.1 Customer Dashboard
The Customer Dashboard displays your personal analytics:
- **Recent Orders**: Track current and past orders
- **Recommended Products**: AI-powered personalized recommendations
- **Order Statistics**: Total orders, spending, loyalty score
- **Wishlist**: Products saved for later

### 2.2 Product Discovery
- **Search**: Use the search bar to find products by name or keyword
- **Filter**: Filter by category, price range, brand, or rating
- **Sort**: Sort by price (low/high), rating, newest, or popularity

### 2.3 Shopping Features
| Feature | How to Use |
|---|---|
| **Add to Cart** | Click 🛒 on any product |
| **Wishlist** | Click ♡ to save for later |
| **Place Order** | Checkout from cart, select payment method |
| **Track Order** | Go to My Orders → select order |
| **Cancel Order** | My Orders → Cancel (within processing window) |
| **Request Refund** | My Orders → Request Refund (post-delivery) |

### 2.4 Personalized Recommendations
ShopSense's AI engine provides recommendations based on:
- **Your purchase history** – products in your preferred categories
- **Customers like you** – what similar customer segments buy
- **Trending products** – currently popular items

Navigate to `/recommendations` to see:
- **Top Picks** – Your personalized recommendations
- **Trending Now** – Platform-wide popular products
- **Frequently Bought Together** – Products often paired with your views

### 2.5 Customer Profile
- **Edit Profile**: Update name, address, payment preference
- **View CLV**: See your Customer Lifetime Value and loyalty score
- **Segment**: Know your customer segment (Premium, Regular, etc.)
- **Privacy**: Manage data preferences

---

## Part 3: Vendor Features

### 3.1 Vendor Registration
1. Register with **Account Type = Vendor**
2. After email verification, complete your business profile:
   - Business Name & Type (individual/company/LLC)
   - Business Address
   - Tax ID & Bank Details
3. Submit for **Admin Approval** (status: Pending → Active)

### 3.2 Vendor Dashboard
Your dashboard shows:
- **Revenue KPIs**: Total revenue, GMV, profit margin
- **Recent Orders**: New orders requiring attention
- **Inventory Status**: Low stock alerts
- **Top Products**: Best-selling items
- **Revenue Chart**: Daily/weekly/monthly trends

### 3.3 Product Management
#### Adding a Product
1. Go to **Products** → **Add Product**
2. Fill in:
   - Product name, description, SKU
   - Category, brand, tags
   - Price, stock, low-stock threshold
3. Upload product images (multiple supported)
4. Add variants (size, color, etc.) if needed
5. Set status: **Draft** (not visible) or **Active** (live)
6. Click **Save Product**

#### Managing Products
| Action | Steps |
|---|---|
| Edit | Products → Click product → Edit |
| Delete | Products → Click product → Delete |
| Change Status | Products → Click product → Status dropdown |
| View Reviews | Products → Click product → Reviews tab |

### 3.4 Inventory Management
Navigate to `/inventory` to:
- **View current stock** for all products
- **Update stock** (inbound, outbound, adjustment)
- **View movement history** with audit trail
- **See low-stock alerts** (real-time notifications)
- **View AI risk scores** per product

#### Stock Update
1. Go to **Inventory** → click product
2. Select movement type: **Inbound** / **Outbound** / **Adjustment**
3. Enter quantity
4. Click **Update Stock**

### 3.5 AI Inventory Forecasting
Navigate to `/forecast` to view:

| Forecast | Period | Description |
|---|---|---|
| **Next Week** | 7 days | Short-term demand |
| **Next Month** | 30 days | Medium-term planning |
| **Next Quarter** | 90 days | Long-term purchasing |

**Reading the Forecast:**
- 📈 **Predicted Demand**: Expected units needed
- 🎯 **Confidence Level**: Model confidence %
- ⚠️ **Safety Stock**: Buffer to prevent stockouts
- 🔄 **Reorder Point**: Trigger level for restocking
- 🔴 **Risk Score**: 0–100 inventory risk

### 3.6 Analytics & Reports

#### Sales Analytics
- **Revenue Dashboard**: Total revenue, GMV, profit
- **Sales Charts**: Line, bar, area charts by time period
- **Top Products**: Best performers by revenue
- **Regional Analysis**: Sales by geography

#### Exporting Reports
1. Navigate to **Reports**
2. Select date range
3. Choose format: **PDF** or **CSV**
4. Click **Export**

---

## Part 4: Notifications

Real-time notifications appear in the 🔔 bell icon:
- 🛍️ New order received
- ⚠️ Low stock alert
- ✅ Payment confirmed
- 📦 Order shipped
- ❌ Order cancelled

Navigate to `/notifications` to see all past notifications.

---

## Part 5: Account Settings

Navigate to `/settings` to manage:
- **Profile**: Name, email, avatar
- **Security**: Change password, 2FA
- **Notifications**: Configure alert preferences
- **Dark Mode**: Toggle light/dark theme
- **Language**: Interface language preference
