import express from 'express';
import {
  registerUser,
  loginUser,
  logout,
  getUserDetails,
  updateProfile,
  updatePassword,
  requestPasswordReset,
  resetPassword,
  getUsersList,
  getSingleUser,
  updateUserRole,
  deleteUser,
} from '../controllers/userController.js';

import { isAuthenticated, roleBasedAccess } from '../middleware/userAuth.js';

const router = express.Router();

// 🔓 Public Routes
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logout);
router.post('/password/forgot', requestPasswordReset);
router.put('/password/reset/:token', resetPassword);

// 🔐 Authenticated User Routes
router.route('/profile').get(isAuthenticated, getUserDetails);
router.put('/profile/update', isAuthenticated, updateProfile);
router.put('/password/update', isAuthenticated, updatePassword);

// 🔒 Admin Routes
router.get('/admin/users', isAuthenticated, roleBasedAccess('admin'), getUsersList);

router
  .route('/admin/user/:id')
  .get(isAuthenticated, roleBasedAccess('admin'), getSingleUser)
  .put(isAuthenticated, roleBasedAccess('admin'), updateUserRole)
  .delete(isAuthenticated, roleBasedAccess('admin'), deleteUser);

export default router;
