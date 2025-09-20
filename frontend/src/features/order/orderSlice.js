import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Create New Order
export const createOrder = createAsyncThunk(
  'order/createOrder',
  async (orderData, thunkAPI) => {
    try {
      const { data } = await axios.post(
        '/api/v1/order/order/new',
        orderData,
        { withCredentials: true }
      );
      return data.order;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Something went wrong'
      );
    }
  }
);

// Get My Orders
export const getAllMyOrders = createAsyncThunk(
  'order/getAllMyOrders',
  async (_, thunkAPI) => {
    try {
      const { data } = await axios.get('/api/v1/order/orders/me', {
        withCredentials: true,
      });
      return data.orders;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Something went wrong'
      );
    }
  }
);

// Get Order Details by ID
export const getOrderDetails = createAsyncThunk(
  'order/getOrderDetails',
  async (id, thunkAPI) => {
    try {
      const { data } = await axios.get(`/api/v1/order/order/${id}`, {
        withCredentials: true,
      });
      return data.order;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Something went wrong'
      );
    }
  }
);

// Submit Return/Exchange Request
export const submitReturnRequest = createAsyncThunk(
  'order/submitReturnRequest',
  async ({ orderId, itemId, type, reason }, thunkAPI) => {
    try {
      const { data } = await axios.post(
        `/api/v1/order/request-return/${orderId}`,
        { itemId, type, reason },
        { withCredentials: true }
      );
      return data.message;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Return/exchange request failed'
      );
    }
  }
);

// Slice
const orderSlice = createSlice({
  name: 'order',
  initialState: {
    loading: false,
    success: false,
    error: null,
    orders: [],
    order: {},
  },
  reducers: {
    removeSuccess: (state) => {
      state.success = false;
    },
    removeErrors: (state) => {
      state.error = null;
    },
    clearOrder: (state) => {
      state.order = {};
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Order
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get All My Orders
      .addCase(getAllMyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(getAllMyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get Order Details
      .addCase(getOrderDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOrderDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.order = action.payload;
      })
      .addCase(getOrderDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Submit Return/Exchange Request
      .addCase(submitReturnRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitReturnRequest.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(submitReturnRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { removeSuccess, removeErrors, clearOrder } = orderSlice.actions;
export default orderSlice.reducer;
