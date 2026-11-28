import { Router } from "express";
import crypto from "crypto";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();

router.post("/", protect, allowRoles("attendee"), async (req, res) => {
  const session = await mongoose.startSession();
  try {
    let booking;
    await session.withTransaction(async () => {
      const event = await Event.findById(req.body.eventId).session(session);
      if (!event) throw new Error("Event not found");

      const category = event.ticketCategories.id(req.body.ticketCategoryId);
      const quantity = Number(req.body.quantity);

      if (!category) throw new Error("Ticket category not found");
      if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Quantity must be at least 1");
      if (category.available < quantity) throw new Error(`Only ${category.available} seats are available`);

      category.available -= quantity;
      await event.save({ session });

      booking = await Booking.create([{
        bookingCode: `EP-${crypto.randomBytes(6).toString("hex").toUpperCase()}`,
        attendee: req.user.id,
        event: event._id,
        ticketCategory: category._id,
        ticketCategoryName: category.name,
        quantity,
        unitPrice: category.price,
        totalAmount: category.price * quantity,
        status: "confirmed"
      }], { session });
      booking = booking[0];
    });

    const event = await Event.findById(req.body.eventId);
    req.app.get("io").to(`event:${event._id}`).emit("seatUpdate", {
      eventId: event._id.toString(),
      ticketCategories: event.ticketCategories
    });

    res.status(201).json(await Booking.findById(booking._id).populate("event", "title date venue"));
  } catch (error) {
    res.status(400).json({ message: error.message });
  } finally {
    await session.endSession();
  }
});

router.get("/mine", protect, allowRoles("attendee"), async (req, res) => {
  const bookings = await Booking.find({ attendee: req.user.id }).populate("event", "title date venue").sort({ createdAt: -1 });
  res.json(bookings);
});

router.patch("/:id/cancel", protect, allowRoles("attendee"), async (req, res) => {
  const session = await mongoose.startSession();
  try {
    let eventId;
    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);
      if (!booking) throw new Error("Booking not found");
      if (booking.attendee.toString() !== req.user.id) throw new Error("Access denied");
      if (booking.status === "cancelled") throw new Error("Booking already cancelled");

      const event = await Event.findById(booking.event).session(session);
      const category = event?.ticketCategories.id(booking.ticketCategory);
      if (!event || !category) throw new Error("Event or ticket category not found");

      category.available += booking.quantity;
      booking.status = "cancelled";
      await event.save({ session });
      await booking.save({ session });
      eventId = event._id.toString();
    });

    const event = await Event.findById(eventId);
    req.app.get("io").to(`event:${eventId}`).emit("seatUpdate", {
      eventId,
      ticketCategories: event.ticketCategories
    });

    res.json({ message: "Booking cancelled and seats restored" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  } finally {
    await session.endSession();
  }
});

export default router;