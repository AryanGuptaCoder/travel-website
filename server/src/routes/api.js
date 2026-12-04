import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Package from "../models/Package.js";
import Booking from "../models/Booking.js";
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
r.post("/admin/change-password", protect, allow("admin"), async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res
        .status(400)
        .json({ message: "Current and new passwords are required" });
    if (typeof newPassword !== "string" || newPassword.length < 12)
      return res
        .status(400)
        .json({ message: "New password must be at least 12 characters" });
    if (newPassword.length > 128)
      return res.status(400).json({ message: "New password is too long" });
    const user = await User.findById(req.user._id).select("+password");
    if (!user || !(await bcrypt.compare(currentPassword, user.password)))
      return res.status(400).json({ message: "Current password is incorrect" });
    if (await bcrypt.compare(newPassword, user.password))
      return res
        .status(400)
        .json({
          message: "Choose a password different from your current password",
        });
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.json({
      message: "Administrator password changed successfully",
      token: tokenFor(user),
    });
  } catch (e) {
    console.error("Admin password update failed:", e);
    res.status(500).json({ message: "Could not update password" });
  }
});
r.get("/packages", async (req, res) => {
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
  try {
    const {
      packageId,
      travelDate,
      travelers,
      travelerDetails,
      contactPhone,
      specialRequests,
    } = req.body;
    const p = await Package.findById(packageId);
    if (!p || !p.active)
      return res.status(404).json({ message: "Package unavailable" });
    if (new Date(travelDate) <= new Date())
      return res.status(400).json({ message: "Choose a future travel date" });
    if (
      !Number.isInteger(Number(travelers)) ||
      travelers < 1 ||
      travelers > p.maxGroupSize
    )
      return res
        .status(400)
        .json({ message: `Choose between 1 and ${p.maxGroupSize} travelers` });
    if (p.availableSeats < Number(travelers))
      return res.status(409).json({ message: "Not enough seats available" });
    p.availableSeats -= Number(travelers);
    await p.save();
    const total = p.price * Number(travelers);
    const b = await Booking.create({
      bookingCode: "WW" + Date.now().toString().slice(-8),
      user: req.user._id,
      package: p._id,
      travelDate,
      travelers,
      travelerDetails,
      contactPhone,
      specialRequests,
      totalAmount: total,
      depositAmount: Math.ceil(total * 0.25),
    });
    res
      .status(201)
      .json({
        message:
          "Booking request created. Pay the deposit to confirm your trip.",
        booking: await b.populate("package"),
      });
  } catch (e) {
    res.status(400).json({ message: e.message || "Could not create booking" });
  }
});
r.get("/bookings/mine", protect, async (req, res) =>
  res.json(
    await Booking.find({ user: req.user._id })
      .populate("package")
      .sort({ createdAt: -1 }),
  ),
);
r.patch("/bookings/:id/cancel", protect, async (req, res) => {
  const b = await Booking.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate("package");
  if (!b) return res.status(404).json({ message: "Booking not found" });
  if (["cancelled", "completed"].includes(b.bookingStatus))
    return res
      .status(400)
      .json({ message: "This booking cannot be cancelled" });
  b.bookingStatus = "cancelled";
  await b.save();
  await Package.findByIdAndUpdate(b.package._id, {
    $inc: { availableSeats: b.travelers },
  });
  res.json({
    message:
      "Cancellation request recorded. Refunds are subject to the cancellation policy.",
    booking: b,
  });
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
  const b = await Booking.findByIdAndUpdate(
    req.params.id,
    {
      bookingStatus: req.body.bookingStatus,
      paymentStatus: req.body.paymentStatus,
    },
    { new: true },
  )
    .populate("user", "name email")
    .populate("package", "title");
  res.json(b);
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
