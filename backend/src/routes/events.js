import { Router } from "express";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const events = await Event.find({ status: "published" })
      .populate("organiser", "name email")
      .sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("organiser", "name");
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (error) {
    res.status(400).json({ message: "Invalid event ID" });
  }
});

router.post("/", protect, allowRoles("organiser", "admin"), async (req, res) => {
  try {
    const categories = (req.body.ticketCategories || []).map(c => ({
      name: c.name,
      price: Number(c.price),
      capacity: Number(c.capacity),
      available: Number(c.capacity)
    }));

    const event = await Event.create({
      title: req.body.title,
      description: req.body.description,
      venue: req.body.venue,
      date: req.body.date,
      organiser: req.user.id,
      ticketCategories: categories,
      status: req.body.status || "published"
    });
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put("/:id", protect, allowRoles("organiser", "admin"), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (req.user.role === "organiser" && event.organiser.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can edit only your events" });
    }

    if (req.body.title !== undefined) event.title = req.body.title;
    if (req.body.description !== undefined) event.description = req.body.description;
    if (req.body.venue !== undefined) event.venue = req.body.venue;
    if (req.body.date !== undefined) event.date = req.body.date;
    if (req.body.status !== undefined) event.status = req.body.status;

    if (Array.isArray(req.body.ticketCategories)) {
      const booked = await Booking.aggregate([
        { $match: { event: event._id, status: "confirmed" } },
        { $group: { _id: "$ticketCategory", quantity: { $sum: "$quantity" } } }
      ]);
      const bookedMap = new Map(booked.map(x => [x._id.toString(), x.quantity]));

      event.ticketCategories = req.body.ticketCategories.map(c => {
        const old = event.ticketCategories.id(c._id);
        const bookedCount = c._id ? (bookedMap.get(c._id) || 0) : 0;
        const capacity = Number(c.capacity);
        if (capacity < bookedCount) throw new Error(`Capacity for ${c.name} is below already booked seats`);
        return {
          _id: c._id,
          name: c.name,
          price: Number(c.price),
          capacity,
          available: capacity - bookedCount
        };
      });
    }

    await event.save();
    res.json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", protect, allowRoles("organiser", "admin"), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (req.user.role === "organiser" && event.organiser.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can delete only your events" });
    }
    const activeBookings = await Booking.countDocuments({ event: event._id, status: "confirmed" });
    if (activeBookings) return res.status(400).json({ message: "Cannot delete an event with confirmed bookings" });
    await event.deleteOne();
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;