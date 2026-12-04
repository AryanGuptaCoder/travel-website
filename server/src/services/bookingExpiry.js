import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Package from "../models/Package.js";

// Cancels advance-plan bookings whose 24-hour deposit deadline has passed.
// The conditional status update and seat restoration share one transaction,
// so repeated scheduler runs cannot restore the same seats twice.
export async function expireUnpaidAdvanceBookings() {
  const now = new Date();
  const expired = await Booking.find({
    paymentPlan: "advance",
    bookingStatus: "pending",
    paymentStatus: { $in: ["pending", "partially_paid"] },
    $expr: { $lt: ["$paidAmount", "$depositAmount"] },
    advanceDueAt: { $lte: now },
  }).select("_id");

  let cancelled = 0;

  for (const candidate of expired) {
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const booking = await Booking.findOneAndUpdate(
          {
            _id: candidate._id,
            paymentPlan: "advance",
            bookingStatus: "pending",
            paymentStatus: { $in: ["pending", "partially_paid"] },
            $expr: { $lt: ["$paidAmount", "$depositAmount"] },
            advanceDueAt: { $lte: now },
          },
          { $set: { bookingStatus: "cancelled" } },
          { new: true, session },
        );

        if (!booking) return;

        const seatUpdate = await Package.updateOne(
          { _id: booking.package },
          { $inc: { availableSeats: booking.travelers } },
          { session },
        );

        if (seatUpdate.matchedCount !== 1) {
          throw new Error(`Could not restore seats for expired booking ${booking.bookingCode}`);
        }

        cancelled += 1;
      });
    } finally {
      await session.endSession();
    }
  }

  return cancelled;
}
