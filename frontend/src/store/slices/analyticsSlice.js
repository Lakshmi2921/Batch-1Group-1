import { createSlice } from '@reduxjs/toolkit';

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState: {
    salesData: null,
    kpis: null,
    recentOrders: [],
    loading: false,
    error: null,
  },
  reducers: {
    fetchStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchSalesSuccess: (state, action) => {
      state.loading = false;
      state.salesData = action.payload;
    },
    fetchDashboardSuccess: (state, action) => {
      state.loading = false;
      state.kpis = action.payload.kpis;
      state.recentOrders = action.payload.recentOrders;
    },
    actionFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const { fetchStart, fetchSalesSuccess, fetchDashboardSuccess, actionFailure } = analyticsSlice.actions;
export default analyticsSlice.reducer;
