import express from "express";

const cors = require("cors");
import instrumentRoutes from "./routes/instrument.routes";
import watchlistRoutes from "./routes/watchlist.routes";
import briefRoutes from "./routes/brief.routes";

const app = express();

// Render/HTTPS proxy ke peeche correct protocol detect karne ke liye


const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
];

app.use(cors({
  origin: (origin, callback) => {
    const isVercel = origin && /^https:\/\/mini-morning-frontend-[a-z0-9-]+-ashish28saxena\.vercel\.app$/.test(origin);

    if (!origin || allowedOrigins.includes(origin) || isVercel) {
      callback(null, true);
    } else {
      callback(new Error("CORS blocked: " + origin));
    }
  },
  credentials: true
}));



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