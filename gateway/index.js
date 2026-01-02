require("dotenv").config();
const express = require("express");
const axios = require("axios");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

/* ==========================
   AUTH SERVICE PROXY
========================== */

// Login (user & admin)
app.post("/api/login", async (req, res) => {
  try {
    const response = await axios.post(
      "http://auth-service:3000/login",
      req.body
    );
    res.json(response.data);
  } catch (err) {
    res
      .status(err.response?.status || 500)
      .json(err.response?.data || { message: "Auth service error" });
  }
});

// Register (user only)
app.post("/api/register", async (req, res) => {
  try {
    const response = await axios.post(
      "http://auth-service:3000/register",
      req.body
    );
    res.json(response.data);
  } catch (err) {
    res
      .status(err.response?.status || 500)
      .json(err.response?.data || { message: "Auth service error" });
  }
});

/* ==========================
   WORKSHOP SERVICE PROXY
========================== */

// READ registrations
app.get("/api/registrations", async (req, res) => {
  try {
    const response = await axios.get(
      "http://workshop-service:3000/registrations",
      {
        headers: {
          Authorization: req.headers.authorization,
        },
      }
    );
    res.json(response.data);
  } catch (err) {
    res
      .status(err.response?.status || 500)
      .json(err.response?.data || { message: "Workshop service error" });
  }
});

// CREATE registration (admin only)
app.post("/api/registrations", async (req, res) => {
  try {
    const token = req.headers.authorization;

    // resolve user_id from auth-service using email
    const userRes = await axios.get(
      `http://auth-service:3000/users/by-email/${req.body.participant_email}`
    );

    const payload = {
      workshop_name: req.body.workshop_name,
      participant_name: req.body.participant_name,
      participant_email: req.body.participant_email,
      user_id: userRes.data.user_id
    };

    const r = await axios.post(
      "http://workshop-service:3000/registrations",
      payload,
      { headers: { Authorization: token } }
    );

    res.json(r.data);
  } catch (e) {
    console.error(e.response?.data || e.message);
    res.status(500).json({ message: "Workshop service error" });
  }
});


// UPDATE registration
app.put("/api/registrations/:id", async (req, res) => {
  try {
    const response = await axios.put(
      `http://workshop-service:3000/registrations/${req.params.id}`,
      req.body,
      {
        headers: {
          Authorization: req.headers.authorization,
        },
      }
    );
    res.json(response.data);
  } catch (err) {
    res
      .status(err.response?.status || 500)
      .json(err.response?.data || { message: "Workshop service error" });
  }
});

// DELETE registration (admin only)
app.delete("/api/registrations/:id", async (req, res) => {
  try {
    const response = await axios.delete(
      `http://workshop-service:3000/registrations/${req.params.id}`,
      {
        headers: {
          Authorization: req.headers.authorization,
        },
      }
    );
    res.json(response.data);
  } catch (err) {
    res
      .status(err.response?.status || 500)
      .json(err.response?.data || { message: "Workshop service error" });
  }
});

/* ==========================
   FALLBACK UI ROUTE
========================== */

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

/* ==========================
   START SERVER
========================== */

app.listen(3000, () => {
  console.log("Gateway running on port 3000");
});
