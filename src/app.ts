import express from "express";

const cors = require("cors");
import instrumentRoutes from "./routes/instrument.routes";
import watchlistRoutes from "./routes/watchlist.routes";
import briefRoutes from "./routes/brief.routes";

const app = express();

// Render/HTTPS proxy ke peeche correct protocol detect karne ke liye


const express = require("express");
const cors = require("cors");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://mini-morning-frontend-pmmo-jvvrjbr8e-ashish28saxena.vercel.app"
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS: " + origin));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.use(express.json());

// Your API routes below



app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Mini Morning Brief API is running" });
});

app.use("/api/instruments", instrumentRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/brief", briefRoutes);

// 404 handler (sab routes ke baad)
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Not Found" });
});

export default app;