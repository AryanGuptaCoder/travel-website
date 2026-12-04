import mongoose from "mongoose";
const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    destination: String,
    travelMonth: String,
    adults: { type: Number, default: 2 },
    children: { type: Number, default: 0 },
    budget: String,
    hotelCategory: String,
    transport: String,
    interests: [String],
    message: String,
    status: {
      type: String,
      enum: ["new", "contacted", "quoted", "converted", "lost"],
      default: "new",
    },
    assignedTo: String,
  },
  { timestamps: true },
);
export default mongoose.model("Inquiry", inquirySchema);
