import express from "express";
import cors from "cors";

import instrumentRoutes from "./routes/instrument.routes";
import watchlistRoutes from "./routes/watchlist.routes";
import briefRoutes from "./routes/brief.routes";

const app = express();

// Render/HTTPS proxy ke peeche correct protocol detect karne ke liye
app.set("trust proxy", 1);

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://mini-morning-frontend-pmmo-kwwxeo4mm-ashish28saxena.vercel.app",
  // "https://mini-morning-frontend.vercel.app", // production domain add karo
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) {
        return callback(null, true); // Postman / server-to-server
      }

      console.log("Incoming Origin:", origin);

      const isAllowed =
        allowedOrigins.includes(origin) ||
        /^https:\/\/mini-morning-frontend[a-z0-9-]*\.vercel\.app$/.test(origin);

      if (isAllowed) {
        return callback(null, true);
      }

      console.warn("Blocked by CORS:", origin);
      return callback(null, false);
    },

    credentials: true,

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization", "x-api-key", "Accept"],

    maxAge: 86400,
  })
);

// Express 5: named wildcard use karo, "*" nahi
app.options("/*splat", cors());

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