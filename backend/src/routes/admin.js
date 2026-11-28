import { Router } from "express";
import User from "../models/User.js";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();

router.get("/overview", protect, allowRoles("admin"), async (req, res) => {
  const [users, events, bookings, revenue] = await Promise.all([
    User.countDocuments(),
    Event.countDocuments(),
    Booking.countDocuments({ status: "confirmed" }),
    Booking.aggregate([
      { $match: { status: "confirmed" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } }
    ])
  ]);
  res.json({
    users,
    events,
    confirmedBookings: bookings,
    revenue: revenue[0]?.total || 0
  });
});

export default router;