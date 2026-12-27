// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";

// import pool from "./config/db";
// import instrumentRoutes from "./routes/instrument.routes";
// import watchlistRoutes from "./routes/watchlist.routes";
// import briefRoutes from "./routes/brief.routes";

// dotenv.config();

// const app = express();

// app.use(cors());
// app.use(express.json());

// app.get("/", (_req, res) => {
//   res.json({
//     success: true,
//     message: "Mini Morning Brief API is running",
//   });
// });

// app.use("/api/instruments", instrumentRoutes);
// app.use("/api/watchlist", watchlistRoutes);
// app.use("/api/brief", briefRoutes);

// const PORT = Number(process.env.PORT || 5000);

// async function startServer() {
//   try {
//     await pool.query("SELECT 1");
//     console.log("PostgreSQL connected successfully");

//     app.listen(PORT, () => {
//       console.log(`Server running on http://localhost:${PORT}`);
//     });
//   } catch (error) {
//     console.error("Database connection failed:", error);
//     process.exit(1);
//   }
// }

// startServer();


import app from "./app";

// Vercel serverless ke liye app export karein
export default app;

// Local development ke liye listen (production mein skip)
if (process.env.NODE_ENV !== "production") {
  const PORT = Number(process.env.PORT || 5000);
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}