import handleAsyncError from '../middleware/handleAsyncError.js';
import Product from '../models/productModel.js';
import HandleError from '../utils/handleError.js';
import { v2 as cloudinary } from 'cloudinary';


export const createProducts = async (req, res, next) => {
  try {
    const {
      name,
      price,
      description,
      category,
      stock,
      colours,
      variants,
    } = req.body;

    const parsedColours = JSON.parse(colours);
    const parsedVariants = JSON.parse(variants);

    let files = [];

    if (req.files && req.files.length > 0) {
      files = req.files;
    } else if (req.body.images) {
      files = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    // Upload all images to Cloudinary
    const uploadedImages = await Promise.all(
      files.map(async (file) => {
        const result = await cloudinary.v2.uploader.upload(file, {
          folder: "products",
        });
        return {
          public_id: result.public_id,
          url: result.secure_url,
        };
      })
    );

    // Divide uploaded images across variants (or assign all to each variant for now)
    const variantsArray = parsedColours.map((colour) => ({
      colour,
      sizeStock: parsedVariants[colour],
      images: uploadedImages, // Optional: filter per color if needed
    }));

    const product = await Product.create({
      name,
      price,
      description,
      category,
      variants: variantsArray,
      stock: stock || 0,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Product creation failed" });
  }
};
// 2️⃣ Get All Products with Color/Size Filtering
export const getAllProducts = handleAsyncError(async (req, res, next) => {
  const resultsPerPage = 15;
  const page = Number(req.query.page) || 1;

  const queryObj = {};

  if (req.query.keyword) {
    queryObj.name = { $regex: req.query.keyword, $options: 'i' };
  }

  if (req.query.category) {
    queryObj.category = { $regex: req.query.category, $options: 'i' };
  }

  if (req.query.minPrice || req.query.maxPrice) {
    queryObj.price = {};
    if (req.query.minPrice) queryObj.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) queryObj.price.$lte = Number(req.query.maxPrice);
  }

  // Color filter
  if (req.query.colour) {
    queryObj['variants.colour'] = req.query.colour;
  }

  // Size filter
  if (req.query.size) {
    queryObj[`variants.sizeStock.${req.query.size}`] = { $gt: 0 };
  }

  const totalFilteredProducts = await Product.countDocuments(queryObj);
  const totalPages = Math.ceil(totalFilteredProducts / resultsPerPage);

  if (totalFilteredProducts > 0 && page > totalPages) {
    return next(new HandleError("This page doesn't exist", 404));
  }

  const products = await Product.find(queryObj)
    .skip(resultsPerPage * (page - 1))
    .limit(resultsPerPage);

  res.status(200).json({
    success: true,
    products,
    totalFilteredProducts,
    resultsPerPage,
    currentPage: page,
    totalPages,
  });
});

// 3️⃣ Get Single Product
export const getSingleProduct = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new HandleError("Product not found", 404));

  res.status(200).json({ success: true, product });
});

// 4️⃣ Update Product (basic fields only)
export const updateProduct = handleAsyncError(async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) return next(new HandleError("Product not found", 404));

  res.status(200).json({ success: true, product });
});

// 5️⃣ Delete Product
export const deleteProduct = handleAsyncError(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return next(new HandleError("Product not found", 404));

  res.status(200).json({ success: true, message: "Product deleted successfully" });
});

// 6️⃣ Create or Update Review
export const createReviewForProduct = handleAsyncError(async (req, res, next) => {
  const { rating, comment, productId } = req.body;

  const product = await Product.findById(productId);
  if (!product) return next(new HandleError("Product not found", 404));

  const reviewIndex = product.reviews.findIndex(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (reviewIndex !== -1) {
    product.reviews[reviewIndex].rating = rating;
    product.reviews[reviewIndex].comment = comment;
  } else {
    product.reviews.push({
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    });
  }

  product.numOfReviews = product.reviews.length;
  product.ratings =
    product.reviews.reduce((sum, r) => sum + r.rating, 0) /
    product.numOfReviews;

  await product.save({ validateBeforeSave: false });

  res.status(200).json({ success: true, product });
});

// 7️⃣ Get Reviews
export const getProductReviews = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.query.id);
  if (!product) return next(new HandleError("Product not found", 404));

  res.status(200).json({ success: true, reviews: product.reviews });
});

// 8️⃣ Delete Review
export const deleteReview = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.query.productId);
  if (!product) return next(new HandleError("Product not found", 404));

  const updatedReviews = product.reviews.filter(
    (r) => r._id.toString() !== req.query.id.toString()
  );

  product.reviews = updatedReviews;
  product.numOfReviews = updatedReviews.length;
  product.ratings =
    updatedReviews.reduce((sum, r) => sum + r.rating, 0) /
      (updatedReviews.length || 1);

  await product.save({ validateBeforeSave: false });

  res.status(200).json({ success: true, message: "Review deleted successfully" });
});

// 9️⃣ Admin: Get All Products
export const getAdminProducts = handleAsyncError(async (req, res, next) => {
  const products = await Product.find();
  res.status(200).json({ success: true, products });
});
