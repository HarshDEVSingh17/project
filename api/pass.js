const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

mongoose.connect("mongodb://localhost:27017/booking-app");

const User = mongoose.model(
  "User",
  new mongoose.Schema({}, { strict: false })
);

async function makeAdmin() {
  const result = await User.findOneAndUpdate(
    { email: "admin@example.com" },
    { $set: { role: "admin" } },
    { new: true } // return updated document
  );

  if (!result) {
    console.log("❌ User not found. No update done.");
  } else {
    console.log("✅ User updated to admin:");
    console.log({
      email: result.email,
      role: result.role
    });
  }

  mongoose.disconnect();
}

makeAdmin();
