import express from "express";
import cors from "cors";

import instrumentRoutes from "./routes/instrument.routes";
import watchlistRoutes from "./routes/watchlist.routes";
import briefRoutes from "./routes/brief.routes";

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://mini-morning-frontend-pmmo-kwwxeo4mm-ashish28saxena.vercel.app",
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow Postman/server-to-server requests without Origin
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],

    maxAge: 86400,
  })
);

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Mini Morning Brief API is running" });
});

app.use("/api/instruments", instrumentRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/brief", briefRoutes);

// Optional: 404 handler (sab routes ke baad)
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Not Found" });
});

export default app;