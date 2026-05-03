const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const crypto = require("crypto");
const { getDb } = require("../db/database");
const { generateToken, authenticate } = require("../middleware/auth");

router.post("/signup", async (req, res) => {
  try {
    const db = getDb();
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ error: "Name, email, and password are required" });

    if (password.length < 8)
      return res.status(400).json({ error: "Password must be at least 8 characters" });

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email))
      return res.status(400).json({ error: "Invalid email format" });

    const existing = db.get("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
    if (existing)
      return res.status(409).json({ error: "Email already registered" });

    const passwordHash = await bcrypt.hash(password, 12);
    const userId = uuidv4();

    db.run("INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)",
      [userId, name.trim(), email.toLowerCase(), passwordHash]);

    const token = generateToken(userId);
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const sessionId = uuidv4();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    db.run("INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)",
      [sessionId, userId, tokenHash, expiresAt]);

    db.run("UPDATE users SET last_login = datetime('now') WHERE id = ?", [userId]);

    const user = db.get("SELECT id, name, email, role, created_at FROM users WHERE id = ?", [userId]);

    res.status(201).json({ token, user });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const db = getDb();
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: "Email and password are required" });

    const user = db.get("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
    if (!user)
      return res.status(401).json({ error: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid)
      return res.status(401).json({ error: "Invalid credentials" });

    const token = generateToken(user.id);
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const sessionId = uuidv4();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    db.run("INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)",
      [sessionId, user.id, tokenHash, expiresAt]);

    db.run("UPDATE users SET last_login = datetime('now') WHERE id = ?", [user.id]);

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    };

    res.json({ token, user: safeUser });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/logout", authenticate, (req, res) => {
  try {
    const db = getDb();
    const tokenHash = crypto.createHash("sha256").update(req.token).digest("hex");
    db.run("DELETE FROM sessions WHERE token_hash = ?", [tokenHash]);
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;