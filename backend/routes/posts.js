const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const { getDb } = require("../db/database");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/", (req, res) => {
  const db = getDb();
  const posts = db.all("SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC", [req.user.id]);
  res.json({ posts });
});

router.post("/", (req, res) => {
  const db = getDb();
  const { title, content } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });

  const id = uuidv4();
  db.run("INSERT INTO posts (id, user_id, title, content) VALUES (?, ?, ?, ?)",
    [id, req.user.id, title.trim(), content || ""]);

  const post = db.get("SELECT * FROM posts WHERE id = ?", [id]);
  res.status(201).json({ post });
});

router.put("/:id", (req, res) => {
  const db = getDb();
  const post = db.get("SELECT * FROM posts WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id]);

  if (!post) return res.status(404).json({ error: "Post not found" });

  const { title, content } = req.body;
  db.run("UPDATE posts SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?",
    [title || post.title, content !== undefined ? content : post.content, post.id]);

  const updated = db.get("SELECT * FROM posts WHERE id = ?", [post.id]);
  res.json({ post: updated });
});

router.delete("/:id", (req, res) => {
  const db = getDb();
  const post = db.get("SELECT * FROM posts WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id]);

  if (!post) return res.status(404).json({ error: "Post not found" });

  db.run("DELETE FROM posts WHERE id = ?", [post.id]);
  res.json({ message: "Post deleted" });
});

module.exports = router;