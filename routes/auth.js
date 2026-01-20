const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();
const SECRET_KEY = "secret123";

/* Register */
router.post("/register", async (req, res) => {
  const { username, password, role, department } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const sql =
    "INSERT INTO users (username, password, role, department) VALUES (?, ?, ?, ?)";

  db.query(sql, [username, hashedPassword, role, department], (err) => {
    if (err) {
      return res.status(400).json({ message: "Username already exists" });
    }
    res.json({ message: "User registered" });
  });
});

/* Login */
router.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, result) => {
      if (result.length === 0) {
        return res.status(401).json({ message: "Wrong credentials" });
      }

      const user = result[0];
      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.status(401).json({ message: "Wrong credentials" });
      }

      const token = jwt.sign(
        {
          id: user.id,
          role: user.role,
          department: user.department
        },
        SECRET_KEY,
        { expiresIn: "1h" }
      );

      res.json({ token });
    }
  );
});

module.exports = router;
