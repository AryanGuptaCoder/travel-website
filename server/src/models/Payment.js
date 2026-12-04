import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    amount: { type: Number, required: true, min: 1 },
    method: {
      type: String,
      enum: ["upi", "bank_transfer", "cash", "razorpay"],
      required: true,
    },
    status: {
      type: String,
      enum: ["submitted", "verified", "rejected"],
      default: "submitted",
      index: true,
    },
    transactionReference: { type: String, trim: true, maxlength: 120 },
    proofUrl: { type: String, trim: true, maxlength: 1000 },
    gatewayOrderId: { type: String, index: true, sparse: true },
    gatewayPaymentId: { type: String, index: true, sparse: true },
    gatewaySignature: { type: String, select: false },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    verifiedAt: Date,
    adminNote: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

export default mongoose.model("Payment", paymentSchema);
