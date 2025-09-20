import express from 'express';
import {
  createProducts,
  deleteProduct,
  getAdminProducts,
  getAllProducts,
  updateProduct,
  createReviewForProduct,
  getProductReviews,
  deleteReview,
  getSingleProduct
} from '../controllers/productController.js';
import { roleBasedAccess, isAuthenticated } from '../middleware/userAuth.js';

const router = express.Router();

// 🛒 Public Routes
router.route("/products").get(getAllProducts);
router.route("/product/:id").get(getSingleProduct); // 🔄 Using getSingleProduct only

// 🛠️ Admin Routes
router.route("/admin/products")
  .get(isAuthenticated, roleBasedAccess("admin"), getAdminProducts)
  .post(isAuthenticated, roleBasedAccess("admin"), createProducts);

router.route("/admin/product/:id")
  .put(isAuthenticated, roleBasedAccess("admin"), updateProduct)
  .delete(isAuthenticated, roleBasedAccess("admin"), deleteProduct);

// ⭐ Review Routes
router.route("/review")
  .put(isAuthenticated, createReviewForProduct);

router.route("/admin/reviews")
  .get(isAuthenticated, roleBasedAccess("admin"), getProductReviews)
  .delete(isAuthenticated, roleBasedAccess("admin"), deleteReview);

export default router;
