import { Router } from "express";
import Booking from "../models/Booking.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();

router.get("/organiser", protect, allowRoles("organiser", "admin"), async (req, res) => {
  const match = req.user.role === "admin" ? { status: "confirmed" } : {
    status: "confirmed",
    "eventDoc.organiser": req.user.id
  };

  const data = await Booking.aggregate([
    { $match: { status: "confirmed" } },
    { $lookup: { from: "events", localField: "event", foreignField: "_id", as: "eventDoc" } },
    { $unwind: "$eventDoc" },
    ...(req.user.role === "admin" ? [] : [{ $match: { "eventDoc.organiser": req.user.id } }]),
    {
      $group: {
        _id: "$event",
        eventTitle: { $first: "$eventDoc.title" },
        ticketsSold: { $sum: "$quantity" },
        revenue: { $sum: "$totalAmount" }
      }
    },
    { $sort: { revenue: -1 } }
  ]);

  const totals = data.reduce((a, x) => ({
    ticketsSold: a.ticketsSold + x.ticketsSold,
    revenue: a.revenue + x.revenue
  }), { ticketsSold: 0, revenue: 0 });

  res.json({ events: data, totals });
});

export default router;