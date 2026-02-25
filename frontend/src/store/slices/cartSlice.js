import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [], // Array of test items
  totalAmount: 0,
  itemCount: 0,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const test = action.payload;
      const existingItem = state.items.find(item => item._id === test._id || item.testId === test._id);

      if (existingItem) {
        // Item already in cart, don't add duplicate
        return;
      }

      // Add new item to cart
      const cartItem = {
        _id: test._id,
        testId: test._id, // For booking API
        testName: test.testName || test.name || test.fullName || 'Unnamed Test',
        name: test.testName || test.name || test.fullName || 'Unnamed Test', // For display
        price: test.price || 0,
        category: test.category || test.testType || 'Diagnostic Test',
        reportTime: test.reportedOn || test.reportTime || '24 Hours',
        fastingRequired: test.fastingRequired || false,
        method: test.method || '',
        sampleQuantity: test.sampleQuantity || '',
      };

      state.items.push(cartItem);
      state.itemCount = state.items.length;
      state.totalAmount = state.items.reduce((sum, item) => sum + (item.price || 0), 0);
    },

    removeFromCart: (state, action) => {
      const testId = action.payload;
      state.items = state.items.filter(item => item._id !== testId && item.testId !== testId);
      state.itemCount = state.items.length;
      state.totalAmount = state.items.reduce((sum, item) => sum + (item.price || 0), 0);
    },

    clearCart: (state) => {
      state.items = [];
      state.itemCount = 0;
      state.totalAmount = 0;
    },

    updateCartItem: (state, action) => {
      const { testId, updates } = action.payload;
      const item = state.items.find(item => item._id === testId || item.testId === testId);
      if (item) {
        Object.assign(item, updates);
        state.totalAmount = state.items.reduce((sum, item) => sum + (item.price || 0), 0);
      }
    },
  },
});

export const { addToCart, removeFromCart, clearCart, updateCartItem } = cartSlice.actions;

// Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectCartTotal = (state) => state.cart.totalAmount;
export const selectCartItemCount = (state) => state.cart.itemCount;

export default cartSlice.reducer;
