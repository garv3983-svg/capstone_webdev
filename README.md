# EventPass – Event Ticket Booking Platform

Full-stack event ticket booking platform using:
- Backend: Node.js, Express, MongoDB/Mongoose, dotenv, bcrypt, jsonwebtoken, Socket.IO
- Frontend: React + Vite, react-router-dom, Fetch API, Context API, socket.io-client
- Booking codes: Node.js `crypto`

## Roles
- Attendee: browse events, book/cancel tickets, view bookings
- Organiser: create/update/delete events, manage ticket categories, view sales/revenue dashboard
- Admin: view platform users/events/bookings

## Setup

1. Install Node.js and MongoDB.
2. Open a terminal in this folder.
3. Run:
   npm run install:all
4. Copy `backend/.env.example` to `backend/.env`.
5. Set `MONGO_URI` and `JWT_SECRET`.
6. Run:
   npm run dev

Frontend: http://localhost:5173
Backend: http://localhost:5000

## Test users
Register through the app. To create an organiser/admin for testing, use the backend seed script:

npm --prefix backend run seed

Seed credentials:
organiser@example.com / Organiser@123
admin@example.com / Admin@123

The seed command creates accounts only if they do not already exist.
