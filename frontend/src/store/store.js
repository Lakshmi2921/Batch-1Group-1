import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import productReducer from './slices/productSlice';
import inventoryReducer from './slices/inventorySlice';
import orderReducer from './slices/orderSlice';
import analyticsReducer from './slices/analyticsSlice';
import uiReducer from './slices/uiSlice';
import vendorReducer from './slices/vendorSlice';
import customerReducer from './slices/customerSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    product: productReducer,
    inventory: inventoryReducer,
    order: orderReducer,
    analytics: analyticsReducer,
    ui: uiReducer,
    vendor: vendorReducer,
    customer: customerReducer,
  },
});
export default store;
