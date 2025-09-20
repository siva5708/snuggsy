import express from "express";
import { addToWishlist, removeFromWishlist, getWishlist } from "../controllers/wishlistController.js";
import { isAuthenticated } from "../middleware/userAuth.js";

const router = express.Router();

router.route("/wishlist").get(isAuthenticated, getWishlist);
router.route("/wishlist").post(isAuthenticated, addToWishlist);
router.route("/wishlist/:id").delete(isAuthenticated, removeFromWishlist);

export default router;