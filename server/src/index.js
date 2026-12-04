import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import api from "./routes/api.js";
import { expireUnpaidAdvanceBookings } from "./services/bookingExpiry.js";
const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_URL?.split(",") || true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", service: "Wanderly Travel API" }),
);
app.use("/api", api);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error" });
});
const port = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected");
    const runBookingExpiry = async () => {
      try {
        const count = await expireUnpaidAdvanceBookings();
        if (count > 0) console.log(`Expired ${count} unpaid advance booking(s) and restored their seats`);
      } catch (error) {
        console.error("Unpaid booking expiry job failed:", error.message);
      }
    };
    // Run once at startup and then every minute. The database update is
    // conditional and transactional, so repeated runs are safe.
    await runBookingExpiry();
    setInterval(runBookingExpiry, 60 * 1000);
    app.listen(port, () => console.log(`API running on ${port}`));
  })
  .catch((e) => {
    console.error("MongoDB connection failed:", e.message);
    process.exit(1);
  });
