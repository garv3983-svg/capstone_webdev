
import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import { connectDB } from "./config/db.js";

import authRoutes from "./routes/auth.js";
import eventRoutes from "./routes/events.js";
import bookingRoutes from "./routes/bookings.js";
import dashboardRoutes from "./routes/dashboard.js";
import adminRoutes from "./routes/admin.js";

const app = express();
const server = http.createServer(app);

const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

const io = new Server(server, {
  cors: {
    origin: allowedOrigin,
    methods: ["GET", "POST"]
  },
  transports: ["websocket"]
});

app.set("io", io);

app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "EventPass API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);

io.on("connection", socket => {
  socket.on("joinEvent", eventId => {
    socket.join(`event:${eventId}`);
  });

  socket.on("leaveEvent", eventId => {
    socket.leave(`event:${eventId}`);
  });
});

await connectDB();

if (!process.env.VERCEL) {
  const port = process.env.PORT || 5000;

  server.listen(port, () => {
    console.log(`EventPass API running on port ${port}`);
  });
}

export default server;
