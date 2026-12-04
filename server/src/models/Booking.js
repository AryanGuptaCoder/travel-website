import mongoose from "mongoose";
const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      required: true,
    },
    travelDate: { type: Date, required: true },
    travelers: { type: Number, min: 1, required: true },
    travelerDetails: [{ name: String, age: Number }],
    contactPhone: String,
    specialRequests: String,
    totalAmount: { type: Number, default: 0, min: 0 },
    depositAmount: { type: Number, default: 0, min: 0 },
    paymentPlan: {
      type: String,
      enum: ["full", "advance"],
      default: "advance",
    },
    paidAmount: { type: Number, default: 0, min: 0 },
    balanceAmount: { type: Number, default: 0, min: 0 },
    advanceDueAt: Date,
    paymentStatus: {
      type: String,
      enum: ["pending", "partially_paid", "paid", "refunded"],
      default: "pending",
    },
    bookingStatus: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
  },
  { timestamps: true },
);
export default mongoose.model("Booking", bookingSchema);
