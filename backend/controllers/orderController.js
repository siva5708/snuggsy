import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import HandleError from "../utils/handleError.js";
import handleAsyncError from '../middleware/handleAsyncError.js';
import mongoose from 'mongoose';

// Create new order
export const createNewOrder = handleAsyncError(async (req, res, next) => {
  const { shippingInfo, orderItems, paymentInfo, itemsPrice, shippingPrice, totalPrice } = req.body;

  const order = await Order.create({
    shippingInfo,
    orderItems,
    paymentInfo,
    itemsPrice,
    shippingPrice,
    totalPrice,
    paidAt: Date.now(),
    user: req.user._id,
    orderStatus: "Processing"
  });

  res.status(201).json({ success: true, order });
});

// Get single order
export const getSingleOrder = handleAsyncError(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new HandleError("Invalid order ID", 400));
  }
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) return next(new HandleError("No order found", 404));
  res.status(200).json({ success: true, order });
});

// All my orders
export const allMyOrders = handleAsyncError(async (req, res) => {
  const orders = await Order.find({ user: req.user._id });
  res.status(200).json({ success: true, orders });
});

// Get all orders (admin)
export const getAllOrders = handleAsyncError(async (req, res) => {
  const orders = await Order.find();
  const totalAmount = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  res.status(200).json({ success: true, orders, totalAmount });
});

// Track order
export const trackOrder = handleAsyncError(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.orderId, user: req.user._id });
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });
  res.status(200).json({ success: true, orderStatus: order.orderStatus, trackingDetails: order.trackingDetails });
});

// Request return/exchange (user)
export const requestReturn = handleAsyncError(async (req, res, next) => {
  const { type, reason, productId } = req.body;
  const order = await Order.findById(req.params.orderId);
  if (!order) return next(new HandleError("Order not found", 404));

  const orderItem = order.orderItems.find(item => item.product.toString() === productId);
  if (!orderItem) return next(new HandleError("Product not found in order", 404));

  if (!order.returnRequests) order.returnRequests = [];
  const existingRequest = order.returnRequests.find(r => r.productId.toString() === productId);
  if (existingRequest) return next(new HandleError("Request already exists for this product", 400));

  order.returnRequests.push({ productId, type, reason, status: 'pending', requestedAt: Date.now() });
  await order.save();

  res.status(200).json({ success: true, message: "Return/Exchange request submitted successfully" });
});

// Get all return requests (admin)
export const getAllReturnRequests = handleAsyncError(async (req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .populate('orderItems.product', 'name');

  const requests = [];
  orders.forEach(order => {
    (order.returnRequests || []).forEach(request => {
      // Safely check both sides before .toString()
      const matchedItem = order.orderItems.find(item =>
        item.product && request.productId &&
        item.product.toString() === request.productId.toString()
      );
      // Allow if matchedItem is missing, but only use productDetails if present
      requests.push({
        orderId: order._id,
        productId: request.productId,
        user: order.user,
        productDetails: matchedItem?.product || null,
        type: request.type,
        reason: request.reason,
        status: request.status,
        requestedAt: request.requestedAt,
      });
    });
  });

  res.status(200).json({ success: true, returnRequests: requests });
});
// Update return request status (admin)
export const updateReturnRequestStatus = handleAsyncError(async (req, res) => {
  const { orderId, productId } = req.params;
  const { status } = req.body;

  if (!status) return res.status(400).json({ message: "Status is required" });

  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (!order.returnRequests) order.returnRequests = [];

  // Safely check both sides before .toString()
  const request = order.returnRequests.find(r =>
    r.productId && productId &&
    r.productId.toString() === productId.toString()
  );
  if (!request) return res.status(404).json({ message: 'Request not found for this product' });

  request.status = status;
  request.resolvedAt = Date.now();

  await order.save();

  res.status(200).json({ success: true, message: `Return request ${status} successfully` });
});

// Update Order Status (Admin)
export const updateOrderStatus = handleAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new HandleError("No order found", 404));
  }

  if (order.orderStatus === 'Delivered') {
    return next(new HandleError("This order is already delivered", 400));
  }

  await Promise.all(order.orderItems.map(item =>
    updateQuantity(item.product, item.quantity)
  ));

  order.orderStatus = req.body.status;

  if (order.orderStatus === 'Delivered') {
    order.deliveredAt = Date.now();
  }

  await order.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    order
  });
});

async function updateQuantity(id, quantity) {
  const product = await Product.findById(id);
  if (!product) {
    throw new Error("Product not found");
  }
  product.stock -= quantity;
  await product.save({ validateBeforeSave: false });
}

// Delete Order (Admin)
export const deleteOrder = handleAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new HandleError("No order found", 404));
  }

  if (order.orderStatus !== 'Delivered') {
    return next(new HandleError("This order is under processing and cannot be deleted", 400));
  }

  await Order.deleteOne({ _id: req.params.id });

  res.status(200).json({
    success: true,
    message: "Order Deleted successfully"
  });
});
