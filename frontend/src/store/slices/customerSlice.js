import { createSlice } from '@reduxjs/toolkit';

const customerSlice = createSlice({
  name: 'customer',
  initialState: {
    customers: [],
    currentCustomer: null,
    segments: {},
    clv: {},
    loading: false,
    error: null,
    pagination: { page: 1, total: 0, pages: 1 },
  },
  reducers: {
    fetchStart: (state) => { state.loading = true; state.error = null; },
    fetchCustomersSuccess: (state, action) => {
      state.loading = false;
      state.customers = action.payload.customers;
      state.pagination = action.payload.pagination || state.pagination;
    },
    fetchCustomerSuccess: (state, action) => {
      state.loading = false;
      state.currentCustomer = action.payload;
    },
    setSegments: (state, action) => { state.segments = action.payload; },
    actionSuccess: (state) => { state.loading = false; },
    actionFailure: (state, action) => { state.loading = false; state.error = action.payload; },
    clearError: (state) => { state.error = null; },
  },
});

export const {
  fetchStart, fetchCustomersSuccess, fetchCustomerSuccess,
  setSegments, actionSuccess, actionFailure, clearError,
} = customerSlice.actions;
export default customerSlice.reducer;
