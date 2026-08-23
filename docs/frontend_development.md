# Frontend Development Documentation - ShopSense

This document summarizes the frontend structure, state stores layout, design principles, reusable components, and routing patterns.

---

## 1. Directory Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── axios.js           (Axios instance with JWT interceptors)
│   ├── components/
│   │   ├── charts/            (Chart.js chart wrappers)
│   │   └── common/            (Navbar, Sidebar, KPICard layout blocks)
│   ├── pages/
│   │   ├── auth/              (Login & Register screens)
│   │   ├── dashboard/         (Admin, Vendor, Customer dashboards)
│   │   ├── inventory/         (Stock lists & Forecast graphs)
│   │   ├── analytics/         (Customer Segmentation radars)
│   │   └── reports/           (PDF/CSV report download cards)
│   ├── store/
│   │   ├── slices/            (Auth, Product, Inventory, Order, Analytics slices)
│   │   └── store.js           (Central Redux store configurator)
│   ├── App.jsx                (Main shell container & routing paths)
│   ├── index.css              (Global CSS theme variables)
│   └── main.jsx               (Vite project mount entry point)
├── tailwind.config.js         (Tailwind glassmorphic colors config)
└── vite.config.js             (Vite project proxy configurations)
```

---

## 2. Redux Store Slices

The global state is managed using Redux Toolkit, split into 5 core slices:
- **`auth`**: Handles authentication states, stores current active user credentials, role validations, and JWT tokens cached inside local storage.
- **`product`**: Handles catalog lists and view counts.
- **`inventory`**: Logs warehouse shelf counts and reorder alerts.
- **`order`**: Manages customer cart transactions and processing sequences.
- **`analytics`**: Caches calculated KPIs summaries and sales tables.

---

## 3. Reusable Visual Elements

- **`KPICard`**: Translucent glass card containing title, amount value, positive/negative percentage trends, and contextual icons.
- **`LoadingSkeleton`**: Animating pulse loader placeholders mimicking table rows or charts layout bounds.
- **`DarkModeToggle`**: Global class-based system theme toggler.
