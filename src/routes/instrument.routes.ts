import { Router } from "express";
import pool from "../config/db";

const router = Router();

// GET /api/instruments
router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        symbol,
        name,
        sector
      FROM instruments
      ORDER BY symbol ASC
    `);

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Instruments error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch instruments",
    });
  }
});

export default router;