const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const router = express.Router();

/* Admin only */
router.get("/admin", authenticate, allowRoles("admin"), (req, res) => {
  res.json({ message: "Admin access" });
});

/* Department check */
router.get("/finance", authenticate, (req, res) => {
  if (req.user.department !== "finance") {
    return res.status(403).json({ message: "Finance only" });
  }
  res.json({ message: "Finance data" });
});

/* Ownership */
router.get("/:id", authenticate, (req, res) => {
  const userId = parseInt(req.params.id);

  if (req.user.id !== userId && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not allowed" });
  }

  res.json({ message: "User data accessed" });
});

/* Update user */
router.put("/:id", authenticate, (req, res) => {
  const userId = parseInt(req.params.id);
  const { username, department, role } = req.body;

  if (req.user.id !== userId && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not allowed" });
  }

  const sql = "UPDATE users SET username = ?, department = ?, role = ? WHERE id = ?";
  
  const db = require("../db");
  db.query(sql, [username, department, role, userId], (err) => {
    if (err) {
      return res.status(400).json({ message: "Update failed" });
    }
    res.json({ message: "User updated successfully" });
  });
});

/* Delete user */
router.delete("/:id", authenticate, allowRoles("admin"), (req, res) => {
  const userId = parseInt(req.params.id);

  const sql = "DELETE FROM users WHERE id = ?";
  
  const db = require("../db");
  db.query(sql, [userId], (err) => {
    if (err) {
      return res.status(400).json({ message: "Delete failed" });
    }
    res.json({ message: "User deleted successfully" });
  });
});

module.exports = router;
