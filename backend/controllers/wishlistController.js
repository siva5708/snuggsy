import User from "../models/userModel.js";
import Product from "../models/productModel.js";
import handleAsyncError from "../middleware/handleAsyncError.js";
import HandleError from "../utils/handleError.js";

// Add product to wishlist
export const addToWishlist = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.body.productId);
  if (!product) return next(new HandleError("Product not found", 404));

  const user = await User.findById(req.user._id);
  if (!user.wishlist.includes(product._id)) {
    user.wishlist.push(product._id);
    await user.save();
  }

  res.status(200).json({ success: true, wishlist: user.wishlist });
});

// Remove product from wishlist
export const removeFromWishlist = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  user.wishlist = user.wishlist.filter((id) => id.toString() !== req.params.id);
  await user.save();

  res.status(200).json({ success: true, wishlist: user.wishlist });
});

// Get user's wishlist
export const getWishlist = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.user._id).populate("wishlist");
  res.status(200).json({ success: true, wishlist: user.wishlist });
});