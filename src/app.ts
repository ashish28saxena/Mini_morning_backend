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
  // Apna Vercel production domain yahan add karo:
  // "https://mini-morning-frontend.vercel.app",
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Postman / server-to-server requests (no Origin header)
      if (!origin) {
        return callback(null, true);
      }

      console.log("Incoming Origin:", origin);

      const isAllowed =
        allowedOrigins.includes(origin) ||
        // Vercel preview URLs (random suffix) allow karo
        /^https:\/\/mini-morning-frontend[a-z0-9-]*\.vercel\.app$/.test(origin);

      if (isAllowed) {
        return callback(null, true);
      }

      console.warn("Blocked by CORS:", origin);
      return callback(null, false); // clean CORS error, 500 nahi
    },

    credentials: true, // agar frontend withCredentials/credentials: "include" bhej raha hai

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization", "x-api-key", "Accept"],

    maxAge: 86400,
  })
);

// Preflight requests explicitly handle karo
// Express 4:
app.options("*", cors());
// Express 5 use kar rahe ho to upar wali line hata ke ye use karo:
// app.options("/*splat", cors());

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