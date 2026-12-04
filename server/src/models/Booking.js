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
    totalAmount: Number,
    depositAmount: Number,
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded"],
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
