const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const Admin = require("../models/Admin");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/login", loginLimiter, async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const submittedEmail = String(email).trim().toLowerCase();
  const envEmail = process.env.ADMIN_EMAIL;
  const envHash = process.env.ADMIN_PASSWORD_HASH;

  // The primary admin lives in env vars; any additional admins live in the DB.
  let account = null;
  if (envEmail && envHash && submittedEmail === envEmail.toLowerCase()) {
    account = { email: envEmail, hash: envHash };
  } else {
    const admin = await Admin.findOne({ email: submittedEmail });
    if (admin) account = { email: admin.email, hash: admin.passwordHash };
  }

  if (!account) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const valid = await bcrypt.compare(password, account.hash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = jwt.sign({ email: account.email, role: "admin" }, process.env.JWT_SECRET, {
    expiresIn: "12h",
  });

  res.json({ token, email: account.email });
});

module.exports = router;
