import express from "express";
import cors from "cors";

import instrumentRoutes from "./routes/instrument.routes";
import watchlistRoutes from "./routes/watchlist.routes";
import briefRoutes from "./routes/brief.routes";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://mini-morning-frontend-pmmo-jvvrjbr8e-ashish28saxena.vercel.app"
];

const corsOptions = {
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      /^https:\/\/mini-morning-frontend-[a-z0-9-]+-ashish28saxena\.vercel\.app$/.test(origin)
    ) {
      callback(null, true);
    } else {
      console.error("Blocked by CORS:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
};

app.use(cors(corsOptions));

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Mini Morning Brief API is running"
  });
});

app.use("/api/instruments", instrumentRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/brief", briefRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Not Found"
  });
});

export default app;