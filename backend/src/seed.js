import "dotenv/config";
import bcrypt from "bcrypt";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";

await connectDB();

const users = [
  ["Organiser Demo", "organiser@example.com", "Organiser@123", "organiser"],
  ["Admin Demo", "admin@example.com", "Admin@123", "admin"]
];

for (const [name, email, password, role] of users) {
  const exists = await User.findOne({ email });
  if (!exists) {
    await User.create({ name, email, password: await bcrypt.hash(password, 12), role });
    console.log(`Created ${role}: ${email}`);
  } else {
    console.log(`Already exists: ${email}`);
  }
}

process.exit(0);