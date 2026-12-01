import bcrypt from "bcryptjs";
import User from "../models/User.js";

export const ensureDefaultAdmin = async () => {
  try {
    const adminEmail = "admin@civicpulse.com";
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      await User.create({
        name: "Maintenance Admin",
        email: adminEmail,
        password: "admin123",
        role: "admin",
      });
      console.log(`Default admin created -> ${adminEmail} / admin123`);
    }
  } catch (error) {
    console.error("Failed to seed default admin:", error.message);
  }
};