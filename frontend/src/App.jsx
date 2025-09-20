import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from './features/user/userSlice';

// Import page components...
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import Products from './pages/Products';
import About from './pages/About-Us';
import Contact from './pages/Contact-Us';
import TrackOrder from './pages/TrackOrder';
import Wishlist from './pages/Wishlist';
import Register from './User/Register';
import Login from './User/Login';
import UserDashboard from './User/UserDashboard';
import Profile from './User/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import UpdateProfile from './User/UpdateProfile';
import UpdatePassword from './User/UpdatePassword';
import ForgotPassword from './User/ForgotPassword';
import ResetPassword from './User/ResetPassword';
import Cart from './Cart/Cart';
import Shipping from './Cart/Shipping';
import OrderConfirm from './Cart/OrderConfirm';
import Payment from './Cart/Payment';
import PaymentSuccess from './Cart/PaymentSuccess';
import MyOrders from './Orders/MyOrders';
import ReturnRequest from './Orders/ReturnRequest';
import OrderDetails from './Orders/OrderDetails';
import Dashboard from './Admin/Dashboard';
import ProductsList from './Admin/ProductsList';
import CreateProduct from './Admin/CreateProduct';
import UpdateProduct from './Admin/UpdateProduct';
import UsersList from './Admin/UsersList';
import UpdateRole from './Admin/UpdateRole';
import OrdersList from './Admin/OrdersList';
import UpdateOrder from './Admin/UpdateOrder';
import ReviewsList from './Admin/ReviewsList';
import ReturnRequests from './Admin/ReturnRequests';
import Navbar from './components/Navbar';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


console.log({
  Home,
  ProductDetails,
  Products,
  About,
  Contact,
  TrackOrder,
  Wishlist,
  Register,
  Login,
  UserDashboard,
  Profile,
  UpdateProfile,
  UpdatePassword,
  ForgotPassword,
  ResetPassword,
  Cart,
  Shipping,
  OrderConfirm,
  Payment,
  PaymentSuccess,
  MyOrders,
  ReturnRequest,
  OrderDetails,
  Dashboard,
  ProductsList,
  CreateProduct,
  UpdateProduct,
  UsersList,
  UpdateRole,
  OrdersList,
  UpdateOrder,
  ReviewsList,
  ReturnRequests,
});

const App = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.user);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !isAuthenticated) {
      dispatch(loadUser());
    }
  }, [dispatch, isAuthenticated]);

  return (
    <Router>
      <Navbar />
      <ToastContainer position="top-center" autoClose={3000} />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:keyword" element={<Products />} />
        <Route path="/about-us" element={<About />} />
        <Route path="/contact-us" element={<Contact />} />
        <Route path="/track-order" element={<TrackOrder />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/password/forgot" element={<ForgotPassword />} />
        <Route path="/reset/:token" element={<ResetPassword />} />
        <Route path="/cart" element={<Cart />} />

        {/* Protected User Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/update"
          element={
            <ProtectedRoute>
              <UpdateProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/password/update"
          element={
            <ProtectedRoute>
              <UpdatePassword />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shipping"
          element={
            <ProtectedRoute>
              <Shipping />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order/confirm"
          element={
            <ProtectedRoute>
              <OrderConfirm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/process/payment"
          element={
            <ProtectedRoute>
              <Payment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/paymentsuccess"
          element={
            <ProtectedRoute>
              <PaymentSuccess />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/user"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order/:orderId"
          element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/return-request/:orderId"
          element={
            <ProtectedRoute>
              <ReturnRequest />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute adminOnly>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute adminOnly>
              <ProductsList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/product/create"
          element={
            <ProtectedRoute adminOnly>
              <CreateProduct />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/product/:updateId"
          element={
            <ProtectedRoute adminOnly>
              <UpdateProduct />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute adminOnly>
              <UsersList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/user/:userId"
          element={
            <ProtectedRoute adminOnly>
              <UpdateRole />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute adminOnly>
              <OrdersList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/order/:orderId"
          element={
            <ProtectedRoute adminOnly>
              <UpdateOrder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reviews"
          element={
            <ProtectedRoute adminOnly>
              <ReviewsList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/return-requests"
          element={
            <ProtectedRoute adminOnly>
              <ReturnRequests />
            </ProtectedRoute>
          }
        />
      </Routes>

      {isAuthenticated && <UserDashboard user={user} />}
    </Router>
  );
};

export default App;
