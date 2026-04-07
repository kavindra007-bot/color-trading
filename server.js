require("dotenv").config();

const express = require("express");
const axios = require("axios");
const cors = require("cors");
const path = require("path");
const app = express();
app.use(cors());
app.use(express.json());

// 🔐 ENV VARIABLES
const PIXEL_ID = process.env.PIXEL_ID;
const ACCESS_TOKEN = process.env.ACCESS_TOKEN;
app.use(express.static(path.join(__dirname, "public")));
// ✅ ROUTE
app.post("/track-subscribe", async (req, res) => {
  try {
    const { userAgent, fbp, fbc, eventID } = req.body;

    // ✅ Get real IP (important for match quality)
    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0] ||
      req.socket.remoteAddress;

    const payload = {
      data: [
        {
          event_name: "Subscribe",
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventID, // 🔥 deduplication
          action_source: "website",
          user_data: {
            client_user_agent: userAgent,
            client_ip_address: ip, // 🔥 improves score
            fbp: fbp,
            fbc: fbc
          }
        }
      ]
    };

    const response = await axios.post(
      `https://graph.facebook.com/v18.0/${PIXEL_ID}/events`,
      payload,
      {
        params: { access_token: ACCESS_TOKEN }
      }
    );

    console.log("✅ SUCCESS:", response.data);

    res.json({
      success: true,
      message: "Event tracked successfully"
    });

  } catch (err) {
    console.log("❌ ERROR:", err.response?.data || err.message);

    res.status(500).json({
      success: false,
      error: err.response?.data || err.message
    });
  }
});

// ✅ TEST ROUTE
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// 🚀 START SERVER
app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});