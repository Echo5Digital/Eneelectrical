// Usage: ADMIN_NEW_PASSWORD='...' node scripts/createAdmin.js someone@example.com
// Creates the admin, or resets its password if the email already exists.
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../src/models/Admin");

async function run() {
  const email = (process.argv[2] || "").trim().toLowerCase();
  const password = process.env.ADMIN_NEW_PASSWORD;

  if (!email || !password) {
    console.error("Usage: ADMIN_NEW_PASSWORD='...' node scripts/createAdmin.js <email>");
    process.exit(1);
  }
  if (password.length < 12) {
    console.error("Password must be at least 12 characters.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await Admin.findOne({ email });

  if (existing) {
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`Updated password for existing admin: ${email}`);
  } else {
    await Admin.create({ email, passwordHash });
    console.log(`Created admin: ${email}`);
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
