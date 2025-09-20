import { configureStore } from '@reduxjs/toolkit';
import productReducer from '../features/products/productSlice';
import userReducer from '../features/user/userSlice';
import cartReducer from '../features/cart/cartSlice';
import orderReducer from '../features/order/orderSlice';
import adminReducer from '../features/admin/adminSlice';
import wishlistReducer from '../features/wishlist/wishlistslice.js';

const store = configureStore({
  reducer: {
    user: userReducer,
    cart: cartReducer,
    product: productReducer,
    order: orderReducer,
    admin: adminReducer,
    wishlist: wishlistReducer,
  },
});

export default store;