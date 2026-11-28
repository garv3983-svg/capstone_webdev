import mongoose from "mongoose";

const ticketCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 1 },
    available: { type: Number, required: true, min: 0 }
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    venue: { type: String, required: true },
    date: { type: Date, required: true },
    organiser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ticketCategories: { type: [ticketCategorySchema], required: true },
    status: { type: String, enum: ["published", "draft"], default: "published" }
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);