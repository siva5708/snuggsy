import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Add item to cart
export const addItemsToCart = createAsyncThunk(
  "cart/addItemsToCart",
  async ({ productId, quantity, size, colour }, { rejectWithValue }) => {
    try {
      if (!productId) throw new Error("Missing productId");

      const { data } = await axios.get(`/api/v1/product/${productId}`);

      return {
        productId: data.product._id, // canonical ID for matching
        name: data.product.name,
        price: data.product.price,
        image: data.product.images?.[0]?.url || "/images/placeholder.png",
        stock: data.product.stock,
        quantity,
        size,
        colour,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: "Failed to add to cart" }
      );
    }
  }
);

const initialState = {
  cartItems: JSON.parse(localStorage.getItem("cartItems")) || [],
  shippingInfo: JSON.parse(localStorage.getItem("shippingInfo")) || {},
  loading: false,
  error: null,
  success: false,
  message: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    removeErrors: (state) => {
      state.error = null;
    },
    removeMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    removeItemFromCart: (state, action) => {
      const { productId, size, colour } = action.payload;
      state.cartItems = state.cartItems.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.size === size &&
            item.colour === colour
          )
      );
      localStorage.setItem("cartItems", JSON.stringify(state.cartItems));
    },
    saveShippingInfo: (state, action) => {
      state.shippingInfo = action.payload;
      localStorage.setItem("shippingInfo", JSON.stringify(action.payload));
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.shippingInfo = {};
      localStorage.removeItem("cartItems");
      localStorage.removeItem("shippingInfo");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addItemsToCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addItemsToCart.fulfilled, (state, action) => {
        const item = action.payload;
        const exists = state.cartItems.find(
          (i) =>
            i.productId === item.productId &&
            i.size === item.size &&
            i.colour === item.colour
        );

        if (exists) {
          exists.quantity = item.quantity;
          state.message = `Updated quantity for ${item.name}`;
        } else {
          state.cartItems.push(item);
          state.message = `${item.name} added to cart`;
        }

        state.loading = false;
        state.success = true;
        localStorage.setItem("cartItems", JSON.stringify(state.cartItems));
      })
      .addCase(addItemsToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "An error occurred";
      });
  },
});

export const {
  removeErrors,
  removeMessage,
  removeItemFromCart,
  saveShippingInfo,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
