require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const { Pool } = require("pg");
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
   AUTH MIDDLEWARE
======================= */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: "Missing token" });
  }

  const [type, token] = authHeader.split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ message: "Invalid token format" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { user_id, role }
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

/* =======================
   ADMIN: CREATE REGISTRATION
   - user_id resolved by email
======================= */
app.post("/registrations", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin only" });
  }

  const { workshop_name, participant_name, participant_email, user_id } = req.body;

  if (!workshop_name || !participant_name || !participant_email || !user_id) {
    return res.status(400).json({ message: "Missing fields" });
  }

  try {
    await pool.query(
      `INSERT INTO registrations
       (workshop_name, participant_name, participant_email, user_id)
       VALUES ($1, $2, $3, $4)`,
      [workshop_name, participant_name, participant_email, user_id]
    );

    res.status(201).json({ message: "Registration created" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Workshop service error" });
  }
});

/* =======================
   READ REGISTRATIONS
   - Admin: all
   - User: own only
======================= */
app.get("/registrations", authMiddleware, async (req, res) => {
  try {
    let result;

    if (req.user.role === "admin") {
      result = await pool.query(
        "SELECT * FROM registrations ORDER BY id"
      );
    } else {
      result = await pool.query(
        "SELECT * FROM registrations WHERE user_id = $1 ORDER BY id",
        [req.user.user_id]
      );
    }

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Workshop service error" });
  }
});

/* =======================
   UPDATE REGISTRATION
   - Admin: any
   - User: own only
======================= */
app.put("/registrations/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { workshop_name, participant_name, participant_email } = req.body;

  try {
    let result;

    if (req.user.role === "admin") {
      result = await pool.query(
        `UPDATE registrations
         SET workshop_name = $1,
             participant_name = $2,
             participant_email = $3
         WHERE id = $4`,
        [workshop_name, participant_name, participant_email, id]
      );
    } else {
      result = await pool.query(
        `UPDATE registrations
         SET workshop_name = $1,
             participant_name = $2,
             participant_email = $3
         WHERE id = $4 AND user_id = $5`,
        [workshop_name, participant_name, participant_email, id, req.user.user_id]
      );
    }

    if (result.rowCount === 0) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.json({ message: "Registration updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Workshop service error" });
  }
});

/* =======================
   ADMIN: DELETE REGISTRATION
======================= */
app.delete("/registrations/:id", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin only" });
  }

  try {
    const result = await pool.query(
      "DELETE FROM registrations WHERE id = $1",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Data not found" });
    }

    res.json({ message: "Registration deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Workshop service error" });
  }
});

/* =======================
   START SERVER
======================= */
app.listen(3000, () => {
  console.log("Workshop Service running on port 3000");
});
