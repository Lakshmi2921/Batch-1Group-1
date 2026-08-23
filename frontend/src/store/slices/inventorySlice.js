import { createSlice } from '@reduxjs/toolkit';

const inventorySlice = createSlice({
  name: 'inventory',
  initialState: {
    inventory: [],
    suggestions: [],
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
      state.inventory = action.payload;
    },
    fetchSuggestionsSuccess: (state, action) => {
      state.loading = false;
      state.suggestions = action.payload;
    },
    actionFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const { fetchStart, fetchSuccess, fetchSuggestionsSuccess, actionFailure } = inventorySlice.actions;
export default inventorySlice.reducer;
