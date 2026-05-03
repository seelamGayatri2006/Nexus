const jwt = require("jsonwebtoken");
const { getDb } = require("../db/database");
const crypto = require("crypto");

const JWT_SECRET = process.env.JWT_SECRET || "change-this-secret-in-production";

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer "))
    return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDb();
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const session = db.get(
      "SELECT * FROM sessions WHERE user_id = ? AND token_hash = ? AND expires_at > datetime('now')",
      [decoded.userId, tokenHash]
    );

    if (!session)
      return res.status(401).json({ error: "Session expired or invalid" });

    const user = db.get(
      "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
      [decoded.userId]
    );

    if (!user)
      return res.status(401).json({ error: "User not found" });

    req.user = user;
    req.token = token;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

const generateToken = (userId) => {
  const jwt = require("jsonwebtoken");
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
};

module.exports = { authenticate, generateToken };