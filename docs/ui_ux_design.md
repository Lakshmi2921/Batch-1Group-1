# UI/UX Design - ShopSense

This document establishes the UI/UX design specifications, component definitions, layout rules, state conditions, and accessibility parameters for all key interfaces of the ShopSense Multi-Vendor E-Commerce Analytics Platform.

---

## 1. Global Visual Design System

- **Color Palette**:
  - Primary Accent: Teal (`#14b8a6`, `#0d9488`)
  - Secondary Accent: Indigo (`#6366f1`, `#4f46e5`)
  - Background (Dark Theme): Dark Blue-Gray (`#0b0f19`, card background `rgba(22, 28, 45, 0.7)`)
  - Background (Light Theme): Slate-Light (`#f8fafc`, card background `rgba(255, 255, 255, 0.8)`)
- **Typography**: Outfit (headings) + Inter (body text)
- **Icons Library**: Lucide Icons
- **Glassmorphism Spec**: Backdrop blur `16px`, thin translucent borders (`rgba(255, 255, 255, 0.05)` for dark, `rgba(255, 255, 255, 0.2)` for light).
- **Core Micro-Animations**: Smooth hover transitions (`transition-all duration-300`), focus state rings (`ring-2 ring-teal-500`), and loading spinners (animate-spin).

---

## 2. Page & Screen Specifications

### 2.1 Landing Page
- **Purpose**: Introduce the platform to prospective vendor partners and buyers, highlighting analytics dashboards.
- **Key Components**:
  - **Cards**: Feature grids (Vendor Analytics, Inventory AI, Personalization Engines).
  - **Buttons**: Glowing "Get Started" call-to-action button, "Book Demo", "Learn More".
  - **Animations**: Soft background gradient shifts (`premium-gradient` anim).
- **Layouts**:
  - *Mobile*: Single column stack, hidden nav links (hamburger toggle menu).
  - *Desktop*: Three-column key features grid, floating navbar.

### 2.2 Authentication (Login & Register)
- **Purpose**: Authenticating users and redirecting them to their respective dashboards.
- **Key Components**:
  - **Forms**: Email field, password input with toggle show/hide, remember me checkbox.
  - **Buttons**: "Sign In", "Google Sign-In", role selector tabs.
  - **States**: Red borders on validation failure, inline help texts.

### 2.3 Admin Dashboard (Control Tower)
- **Purpose**: Provide central oversight over the marketplace's vendors, sales performance, and audit trails.
- **Key Components**:
  - **Cards**: 4 KPI cards (Gross revenue, Active vendors count, low stock alert counter, settled orders).
  - **Charts**: Line graph showing daily GMV sales, pie chart showing category shares.
  - **Tables**: List of pending vendor registration approvals.
- **UX Improvements**: Row approval actions update immediately with a checkmark indicator.

### 2.4 Vendor Dashboard (Seller Central)
- **Purpose**: Track local inventory turnovers, catalog products, and fulfill orders.
- **Key Components**:
  - **Charts**: Dual-line chart plotting historical sales against AI-generated 30-day forecast projections.
  - **Tables**: Fulfillment queue showing customer details, amount, status, and status adjustment actions.

### 2.5 Customer Storefront (Marketplace Catalog)
- **Purpose**: Search, filter, and buy items with express checkouts.
- **Key Components**:
  - **Filters**: Category toggle pills, minimum/maximum price filters.
  - **Modals**: Checkout address form and payment selector drawer.

### 2.6 Warehouse Logistics Console
- **Purpose**: Assist warehouse managers in monitoring shelf counts and bin locations.
- **Key Components**:
  - **Cards**: Warehouse capacity meter, reserved stock holds.
  - **Tables**: SKU inventory catalog indicating exact zone bins (e.g., Zone A - Bin 14).

### 2.7 Support Helpdesk Panel
- **Purpose**: Handle customer complaints and modifications logs.
- **Key Components**:
  - **Forms**: Support staff message response input box.
  - **Interactions**: Scrollable live support chat thread.

---

## 3. Global Interface States Spec

### 3.1 Loading States
- Renders glowing placeholder cards (**Loading Skeletons**) instead of blank screens to maintain layout continuity.

### 3.2 Empty States
- Displays a clean visual indicator with a helpful call-to-action button (e.g., "Add your first product to get started").

### 3.3 Error States
- Full-screen or inline error messages (e.g., "Verification token expired") with a primary action button to retry.

---

## 4. Accessibility (A11y) Constraints

1. **Color Contrast**: Verify all layout elements have a minimum contrast ratio of `4.5:1` against their backgrounds.
2. **Keyboard Traps**: Ensure modally rendered overlays (such as Checkout or Adjustment Forms) lock focus boundaries so users can navigate all options using `Tab` and exit using `Esc`.
3. **Alt Attributes**: All catalog imagery requires descriptive alt text parameters.
