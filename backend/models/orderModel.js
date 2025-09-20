import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  shippingInfo: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
    pinCode: { type: Number, required: true },
    phoneNo: { type: Number, required: true },
  },

  orderItems: [
    {
      name: { type: String, required: true },
      price: { type: Number, required: true },
      quantity: { type: Number, required: true },
      image: { type: String, required: true },
      product: {
        type: mongoose.Schema.ObjectId,
        ref: "Product",
        required: true,
      },
      size: {
        type: String,
        enum: ["S", "M", "L", "XL", "XXL", "XXXL", "XXXXL"],
        required: true,
      },
      color: { type: String },
      // Optionally, you can keep item-level returnInfo, but for app logic, use the separate returnRequests array
    },
  ],

  orderStatus: {
    type: String,
    required: true,
    default: "Processing",
  },

  user: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },

  paymentInfo: {
    id: { type: String, required: true },
    status: { type: String, required: true },
  },

  paidAt: {
    type: Date,
    required: true,
  },

  itemsPrice: {    // was "itemPrice" in some versions!
    type: Number,
    required: true,
    default: 0,
  },

  taxPrice: {
    type: Number,
    required: true,
    default: 0,
  },

  shippingPrice: {
    type: Number,
    required: true,
    default: 0,
  },

  totalPrice: {
    type: Number,
    required: true,
    default: 0,
  },

  deliveredAt: {
    type: Date,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },

  // THIS IS ESSENTIAL FOR RETURN/EXCHANGE TRACKING
 returnRequests: [
    {
      productId: { type: mongoose.Schema.ObjectId, ref: "Product", required: true },
      type: { type: String, enum: ["return", "exchange"], required: true },
      reason: { type: String, required: true },
      status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
      requestedAt: { type: Date, default: Date.now },
      resolvedAt: { type: Date }
    }
  ],
});

export default mongoose.model("Order", orderSchema);
