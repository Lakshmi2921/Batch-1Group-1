import { createSlice } from '@reduxjs/toolkit';

const productSlice = createSlice({
  name: 'product',
  initialState: {
    products: [],
    currentProduct: null,
    loading: false,
    error: null,
  },
  reducers: {
    fetchStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchSuccess: (state, action) => {
      state.loading = false;
      state.products = action.payload;
    },
    fetchProductSuccess: (state, action) => {
      state.loading = false;
      state.currentProduct = action.payload;
    },
    actionFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const { fetchStart, fetchSuccess, fetchProductSuccess, actionFailure } = productSlice.actions;
export default productSlice.reducer;
