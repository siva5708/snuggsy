import express from 'express';
import {
  createNewOrder,
  getSingleOrder,
  allMyOrders,
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
  trackOrder,
  requestReturn,
  getAllReturnRequests,
  updateReturnRequestStatus,
} from '../controllers/orderController.js';

import { isAuthenticated, roleBasedAccess } from '../middleware/userAuth.js';

const router = express.Router();

// 🛒 User Routes
router.post('/order/new', isAuthenticated, createNewOrder);
router.get('/order/track/:orderId', isAuthenticated, trackOrder);
router.get('/order/:id', isAuthenticated, getSingleOrder);
router.get('/orders/me', isAuthenticated, allMyOrders);

// 🔁 Return/Exchange Request (User)
router.post('/request-return/:orderId', isAuthenticated, requestReturn);

// 🛠️ Admin Routes
router.get('/admin/orders', isAuthenticated, roleBasedAccess('admin'), getAllOrders);
router.put('/admin/order/:id', isAuthenticated, roleBasedAccess('admin'), updateOrderStatus);
router.delete('/admin/order/:id', isAuthenticated, roleBasedAccess('admin'), deleteOrder);

// 🔁 Return/Exchange Management (Admin)
router.get('/admin/return-requests', isAuthenticated, roleBasedAccess('admin'), getAllReturnRequests);
router.put('/admin/return-requests/:orderId/:productId', isAuthenticated, roleBasedAccess('admin'), updateReturnRequestStatus);

export default router;

