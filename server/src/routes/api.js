import { Router } from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Package from "../models/Package.js";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import Inquiry from "../models/Inquiry.js";
import { protect, allow } from "../middleware/auth.js";
const r = Router();
const tokenFor = (u) =>
  jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const safe = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  phone: u.phone,
});
r.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password || password.length < 8)
      return res
        .status(400)
        .json({
          message:
            "Name, email and a password of at least 8 characters are required",
        });
    if (await User.findOne({ email }))
      return res
        .status(409)
        .json({ message: "An account with this email already exists" });
    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
      phone,
    });
    res.status(201).json({ token: tokenFor(user), user: safe(user) });
  } catch (e) {
    res.status(500).json({ message: "Could not create account" });
  }
});
r.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password || "", user.password)))
    return res.status(401).json({ message: "Incorrect email or password" });
  res.json({ token: tokenFor(user), user: safe(user) });
});
r.get("/auth/me", protect, (req, res) => res.json({ user: safe(req.user) }));
r.get("/packages", async (req, res) => {
  const { q, category, sort, min, max, minDays, maxDays, departureCity, travelMonth, hotelCategory, withFlights, groupType } = req.query;
  const filter = { active: true };
  const escapeRegex = (value) => String(value).replace(/[.*+?^\${}()|[\]\\]/g, "\\  const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\\]\\\\]/g, "\\r.get("/packages", async (req, res) => {");
  const { q, category, sort, min, max } = req.query;
  const filter = { active: true };
  if (q)
    filter.$or = [
      { title: new RegExp(q, "i") },
      { destination: new RegExp(q, "i") },
      { category: new RegExp(q, "i") },
    ];
  if (category && category !== "All") filter.category = category;
  if (min || max)
    filter.price = {
      $gte: Number(min) || 0,
      ...(max ? { $lte: Number(max) } : {}),
    };
  const order =
    sort === "price-asc"
      ? { price: 1 }
      : sort === "price-desc"
        ? { price: -1 }
        : sort === "rating"
          ? { rating: -1 }
          : { featured: -1, createdAt: -1 };
  res.json(await Package.find(filter).sort(order));
});");
  if (q) {
    const search = new RegExp(escapeRegex(q.trim()), "i");
    filter.$or = [{ title: search }, { destination: search }, { category: search }, { departureCity: search }];
  }
  if (category && category !== "All") filter.category = category;
  if (min !== undefined || max !== undefined) {
    filter.price = {};
    if (min !== undefined && min !== "") filter.price.$gte = Math.max(0, Number(min) || 0);
    if (max !== undefined && max !== "") filter.price.$lte = Math.max(0, Number(max) || 0);
  }
  if (minDays || maxDays) {
    filter.days = {};
    if (minDays) filter.days.$gte = Math.max(1, Number(minDays) || 1);
    if (maxDays) filter.days.$lte = Math.max(1, Number(maxDays) || 1);
  }
  if (departureCity) filter.departureCity = new RegExp(escapeRegex(departureCity.trim()), "i");
  if (travelMonth) filter.availableMonths = travelMonth;
  if (hotelCategory && hotelCategory !== "All") filter.hotelCategory = hotelCategory;
  if (withFlights === "true") filter.withFlights = true;
  if (withFlights === "false") filter.withFlights = false;
  if (groupType && groupType !== "All") filter.groupType = groupType;
  const order =
    sort === "price-asc" ? { price: 1 } :
    sort === "price-desc" ? { price: -1 } :
    sort === "rating" ? { rating: -1 } :
    sort === "duration" ? { days: 1 } :
    { featured: -1, createdAt: -1 };
  res.json(await Package.find(filter).sort(order));
});
r.get("/packages/:id", async (req, res) => {
  const p = await Package.findOne({
    $or: [
      { _id: req.params.id.match(/^[0-9a-f]{24}$/i) ? req.params.id : null },
      { slug: req.params.id },
    ],
  });
  if (!p || !p.active)
    return res.status(404).json({ message: "Tour package not found" });
  res.json(p);
});
r.post("/inquiries", async (req, res) => {
  try {
    const item = await Inquiry.create(req.body);
    res
      .status(201)
      .json({
        message:
          "Your trip request has been received. Our travel expert will contact you soon.",
        inquiry: item,
      });
  } catch (e) {
    res
      .status(400)
      .json({ message: "Please provide your name and a valid email address" });
  }
});
r.post("/bookings", protect, async (req, res) => {
  let session;
  try {
    const {
      packageId,
      travelDate,
      travelers,
      travelerDetails,
      contactPhone,
      specialRequests,
      paymentPlan = "advance",
    } = req.body || {};
    const travelerCount = Number(travelers);
    const parsedTravelDate = new Date(travelDate);

    if (!travelDate || Number.isNaN(parsedTravelDate.getTime()) || parsedTravelDate <= new Date())
      return res.status(400).json({ message: "Choose a valid future travel date" });
    if (!Number.isInteger(travelerCount) || travelerCount < 1)
      return res.status(400).json({ message: "Choose at least 1 traveler" });
    if (!["full", "advance"].includes(paymentPlan))
      return res.status(400).json({ message: "Choose full payment or 25% advance" });

    session = await mongoose.startSession();
    let booking;

    await session.withTransaction(async () => {
      const packageInfo = await Package.findById(packageId).session(session);
      if (!packageInfo || !packageInfo.active) {
        const error = new Error("Package unavailable");
        error.status = 404;
        throw error;
      }
      if (travelerCount > packageInfo.maxGroupSize) {
        const error = new Error(`Choose between 1 and ${packageInfo.maxGroupSize} travelers`);
        error.status = 400;
        throw error;
      }

      // Conditional atomic decrement prevents concurrent bookings from overselling seats.
      const updatedPackage = await Package.findOneAndUpdate(
        {
          _id: packageInfo._id,
          active: true,
          availableSeats: { $gte: travelerCount },
        },
        { $inc: { availableSeats: -travelerCount } },
        { new: true, session },
      );
      if (!updatedPackage) {
        const error = new Error("Not enough seats available");
        error.status = 409;
        throw error;
      }

      const total = updatedPackage.price * travelerCount;
      booking = new Booking({
        bookingCode: "WW" + Date.now().toString().slice(-8),
        user: req.user._id,
        package: updatedPackage._id,
        travelDate: parsedTravelDate,
        travelers: travelerCount,
        travelerDetails,
        contactPhone,
        specialRequests,
        totalAmount: total,
        depositAmount: Math.ceil(total * 0.25),
        paymentPlan,
        paidAmount: 0,
        balanceAmount: total,
        advanceDueAt: paymentPlan === "advance" ? new Date(Date.now() + 24 * 60 * 60 * 1000) : undefined,
      });
      await booking.save({ session });
    });

    await booking.populate("package");
    return res.status(201).json({
      message: "Booking request created. Submit payment for admin verification.",
      booking,
    });
  } catch (e) {
    return res.status(e.status || 400).json({
      message: e.message || "Could not create booking",
    });
  } finally {
    if (session) await session.endSession();
  }
});
r.post("/payments/manual/:bookingId", protect, async (req, res) => {
  try {
    const { amount, method, transactionReference, proofUrl } = req.body || {};
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0)
      return res.status(400).json({ message: "Enter a valid payment amount" });
    if (!["upi", "bank_transfer", "cash"].includes(method))
      return res.status(400).json({ message: "Choose a supported manual payment method" });
    if (!transactionReference || typeof transactionReference !== "string" || !transactionReference.trim())
      return res.status(400).json({ message: "A transaction or receipt reference is required" });

    const booking = await Booking.findOne({ _id: req.params.bookingId, user: req.user._id });
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (["cancelled", "completed"].includes(booking.bookingStatus))
      return res.status(400).json({ message: "This booking cannot accept payments" });
    const pendingPayments = await Payment.find({
      booking: booking._id,
      status: "submitted",
    }).select("_id");
    if (pendingPayments.length)
      return res.status(409).json({ message: "A payment is already awaiting admin review. Wait for it to be reviewed before submitting another payment." });

    const outstanding = Math.max(0, booking.totalAmount - booking.paidAmount);
    if (value > outstanding)
      return res.status(400).json({ message: "Payment exceeds the outstanding booking balance" });

    if (booking.paidAmount === 0 && booking.paymentPlan === "advance" && value !== booking.depositAmount)
      return res.status(400).json({ message: "The first advance payment must equal the required 25% deposit" });

    if (booking.paidAmount === 0 && booking.paymentPlan === "full" && value !== booking.totalAmount)
      return res.status(400).json({ message: "The full-payment plan requires payment of the complete booking amount" });

    const payment = await Payment.create({
      booking: booking._id,
      user: req.user._id,
      amount: value,
      method,
      transactionReference: transactionReference.trim(),
      proofUrl: typeof proofUrl === "string" ? proofUrl.trim() : undefined,
    });
    return res.status(201).json({
      message: "Payment submitted. It will remain pending until the agency verifies it.",
      payment,
    });
  } catch (e) {
    return res.status(400).json({ message: e.message || "Could not submit payment" });
  }
});
r.get("/payments/mine", protect, async (req, res) =>
  res.json(await Payment.find({ user: req.user._id }).populate("booking", "bookingCode totalAmount travelDate").sort({ createdAt: -1 })),
);
r.get("/bookings/mine", protect, async (req, res) =>
  res.json(
    await Booking.find({ user: req.user._id })
      .populate("package")
      .sort({ createdAt: -1 }),
  ),
);
r.patch("/bookings/:id/cancel", protect, async (req, res) => {
  let session;
  try {
    session = await mongoose.startSession();
    let booking;

    await session.withTransaction(async () => {
      // Only the request that changes the status can restore the reserved seats.
      booking = await Booking.findOneAndUpdate(
        {
          _id: req.params.id,
          user: req.user._id,
          bookingStatus: { $nin: ["cancelled", "completed"] },
        },
        { $set: { bookingStatus: "cancelled" } },
        { new: true, session },
      );

      if (!booking) {
        const existing = await Booking.findOne({
          _id: req.params.id,
          user: req.user._id,
        }).session(session);
        const error = new Error(
          existing ? "This booking cannot be cancelled" : "Booking not found",
        );
        error.status = existing ? 400 : 404;
        throw error;
      }

      const seatUpdate = await Package.updateOne(
        { _id: booking.package },
        { $inc: { availableSeats: booking.travelers } },
        { session },
      );
      if (seatUpdate.matchedCount !== 1) {
        throw new Error("Could not restore package availability");
      }
    });

    await booking.populate("package");
    return res.json({
      message:
        "Cancellation request recorded. Refunds are subject to the cancellation policy.",
      booking,
    });
  } catch (e) {
    return res.status(e.status || 400).json({
      message: e.message || "Could not cancel booking",
    });
  } finally {
    if (session) await session.endSession();
  }
});
r.get("/wishlist", protect, async (req, res) =>
  res.json(
    await Package.find({ _id: { $in: req.user.wishlist }, active: true }),
  ),
);
r.post("/wishlist/:id", protect, async (req, res) => {
  const id = req.params.id;
  const exists = req.user.wishlist.some((x) => x.toString() === id);
  req.user.wishlist = exists
    ? req.user.wishlist.filter((x) => x.toString() !== id)
    : [...req.user.wishlist, id];
  await req.user.save();
  res.json({ saved: !exists });
});
r.patch("/admin/change-password", protect, allow("admin"), async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: "Current and new passwords are required" });
    if (typeof newPassword !== "string" || newPassword.length < 12)
      return res.status(400).json({ message: "New password must be at least 12 characters" });
    if (currentPassword === newPassword)
      return res.status(400).json({ message: "New password must be different from the current password" });

    const admin = await User.findById(req.user._id).select("+password");
    if (!admin || !(await bcrypt.compare(currentPassword, admin.password)))
      return res.status( currentPassword ? 401 : 400).json({ message: "Current password is incorrect" });

    admin.password = await bcrypt.hash(newPassword, 12);
    await admin.save();
    return res.json({ message: "Admin password updated successfully" });
  } catch (e) {
    return res.status(500).json({ message: "Could not update admin password" });
  }
});
r.get("/admin/overview", protect, allow("admin"), async (req, res) => {
  const [users, packages, bookings, inquiries, revenue] = await Promise.all([
    User.countDocuments(),
    Package.countDocuments(),
    Booking.countDocuments(),
    Inquiry.countDocuments(),
    Booking.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
  ]);
  res.json({
    users,
    packages,
    bookings,
    inquiries,
    revenue: revenue[0]?.total || 0,
  });
});
r.get("/admin/packages", protect, allow("admin"), async (req, res) =>
  res.json(await Package.find().sort({ createdAt: -1 })),
);
r.post("/admin/packages", protect, allow("admin"), async (req, res) => {
  try {
    const slug =
      (req.body.title || "tour").toLowerCase().replace(/[^a-z0-9]+/g, "-") +
      "-" +
      Date.now().toString().slice(-5);
    res.status(201).json(await Package.create({ ...req.body, slug }));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
r.put("/admin/packages/:id", protect, allow("admin"), async (req, res) => {
  try {
    res.json(
      await Package.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      }),
    );
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
r.delete("/admin/packages/:id", protect, allow("admin"), async (req, res) => {
  await Package.findByIdAndUpdate(req.params.id, { active: false });
  res.json({ message: "Package unpublished" });
});
r.get("/admin/bookings", protect, allow("admin"), async (req, res) =>
  res.json(
    await Booking.find()
      .populate("user", "name email phone")
      .populate("package", "title destination price")
      .sort({ createdAt: -1 }),
  ),
);
r.patch("/admin/bookings/:id", protect, allow("admin"), async (req, res) => {
  const updates = {};
  if (["pending", "confirmed", "cancelled", "completed"].includes(req.body.bookingStatus))
    updates.bookingStatus = req.body.bookingStatus;
  const b = await Booking.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true })
    .populate("user", "name email")
    .populate("package", "title");
  if (!b) return res.status(404).json({ message: "Booking not found" });
  res.json(b);
});
r.get("/admin/payments", protect, allow("admin"), async (req, res) =>
  res.json(await Payment.find().populate("user", "name email").populate("booking", "bookingCode totalAmount paidAmount balanceAmount paymentStatus").sort({ createdAt: -1 })),
);
r.patch("/admin/payments/:id", protect, allow("admin"), async (req, res) => {
  const { decision, adminNote } = req.body || {};
  if (!["verify", "reject"].includes(decision))
    return res.status(400).json({ message: "Choose verify or reject" });
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const payment = await Payment.findOne({ _id: req.params.id, status: "submitted" }).session(session);
      if (!payment) {
        const error = new Error("Payment not found or already reviewed");
        error.status = 404;
        throw error;
      }
      const booking = await Booking.findById(payment.booking).session(session);
      if (!booking || ["cancelled", "completed"].includes(booking.bookingStatus)) {
        const error = new Error("The related booking cannot be updated");
        error.status = 400;
        throw error;
      }
      payment.status = decision === "verify" ? "verified" : "rejected";
      payment.adminNote = typeof adminNote === "string" ? adminNote.trim().slice(0, 500) : "";
      if (decision === "verify") {
        if (booking.paidAmount + payment.amount > booking.totalAmount) {
          const error = new Error("Verified amount would exceed the booking total");
          error.status = 400;
          throw error;
        }
        booking.paidAmount += payment.amount;
        booking.balanceAmount = Math.max(0, booking.totalAmount - booking.paidAmount);
        booking.paymentStatus = booking.balanceAmount === 0 ? "paid" : "partially_paid";
        payment.verifiedBy = req.user._id;
        payment.verifiedAt = new Date();
        if ((booking.paymentPlan === "full" && booking.paidAmount >= booking.totalAmount) || (booking.paymentPlan === "advance" && booking.paidAmount >= booking.depositAmount))
          booking.bookingStatus = "confirmed";
        await booking.save({ session });
      }
      await payment.save({ session });
      result = payment;
    });
    await result.populate("user", "name email");
    await result.populate("booking", "bookingCode totalAmount paidAmount balanceAmount paymentStatus");
    return res.json({ message: decision === "verify" ? "Payment verified" : "Payment rejected", payment: result });
  } catch (e) {
    return res.status(e.status || 400).json({ message: e.message || "Could not review payment" });
  } finally {
    await session.endSession();
  }
});
r.get("/admin/inquiries", protect, allow("admin"), async (req, res) =>
  res.json(await Inquiry.find().sort({ createdAt: -1 })),
);
r.patch("/admin/inquiries/:id", protect, allow("admin"), async (req, res) =>
  res.json(
    await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true },
    ),
  ),
);
r.get("/admin/users", protect, allow("admin"), async (req, res) =>
  res.json(await User.find().select("-password").sort({ createdAt: -1 })),
);
export default r;
