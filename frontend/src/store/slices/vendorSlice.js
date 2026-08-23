import { createSlice } from '@reduxjs/toolkit';

const vendorSlice = createSlice({
  name: 'vendor',
  initialState: {
    vendors: [],
    currentVendor: null,
    loading: false,
    error: null,
    pagination: { page: 1, total: 0, pages: 1 },
  },
  reducers: {
    fetchStart: (state) => { state.loading = true; state.error = null; },
    fetchVendorsSuccess: (state, action) => {
      state.loading = false;
      state.vendors = action.payload.vendors;
      state.pagination = action.payload.pagination || state.pagination;
    },
    fetchVendorSuccess: (state, action) => {
      state.loading = false;
      state.currentVendor = action.payload;
    },
    actionSuccess: (state) => { state.loading = false; },
    actionFailure: (state, action) => { state.loading = false; state.error = action.payload; },
    clearError: (state) => { state.error = null; },
  },
});

export const {
  fetchStart, fetchVendorsSuccess, fetchVendorSuccess,
  actionSuccess, actionFailure, clearError,
} = vendorSlice.actions;
export default vendorSlice.reducer;
