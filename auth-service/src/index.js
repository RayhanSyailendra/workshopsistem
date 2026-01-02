require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const { Pool } = require("pg");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
app.use(bodyParser.json());

/* =======================
   DATABASE CONNECTION
======================= */
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

/* =======================
   REGISTER (USER ONLY)
======================= */
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const exists = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email]
  );

  if (exists.rowCount > 0) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const hash = await bcrypt.hash(password, 10);

  await pool.query(
    "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, 'user')",
    [name, email, hash]
  );

  res.status(201).json({ message: "User registered" });
});

/* =======================
   LOGIN (USER + ADMIN)
======================= */
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  if (result.rowCount === 0) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const user = result.rows[0];
  const valid = await bcrypt.compare(password, user.password);

  if (!valid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign(
    { user_id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ token });
});

/* =======================
   INTERNAL: GET USER BY EMAIL
   (used by workshop-service)
======================= */
app.get("/users/by-email/:email", async (req, res) => {
  const { email } = req.params;

  const result = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json({ user_id: result.rows[0].id });
});

/* =======================
   START SERVER
======================= */
app.listen(3000, () => {
  console.log("Auth Service running on port 3000");
});
