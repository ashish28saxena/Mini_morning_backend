import { Router } from "express";
import pool from "../config/db";
import { z } from "zod";

const router = Router();

const watchlistSchema = z.object({
  symbol: z.string().trim().min(1).max(20),
});

// GET /api/watchlist
router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        i.id,
        i.symbol,
        i.name,
        i.sector,
        w.created_at
      FROM watchlist w
      INNER JOIN instruments i
        ON i.id = w.instrument_id
      ORDER BY w.created_at DESC
    `);

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Watchlist error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch watchlist",
    });
  }
});

// POST /api/watchlist
router.post("/", async (req, res) => {
  try {
    const parsed = watchlistSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Valid stock symbol is required",
      });
    }

    const symbol = parsed.data.symbol.toUpperCase();

    const instrument = await pool.query(
      `SELECT id, symbol, name, sector
       FROM instruments
       WHERE UPPER(symbol) = $1`,
      [symbol]
    );

    if (instrument.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Stock symbol not found",
      });
    }

    const result = await pool.query(
      `INSERT INTO watchlist (instrument_id)
       VALUES ($1)
       ON CONFLICT (instrument_id) DO NOTHING
       RETURNING id, instrument_id, created_at`,
      [instrument.rows[0].id]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: "Stock already exists in watchlist",
      });
    }

    res.status(201).json({
      success: true,
      message: "Stock added to watchlist",
      data: {
        ...instrument.rows[0],
        ...result.rows[0],
      },
    });
  } catch (error) {
    console.error("Add watchlist error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add stock",
    });
  }
});

// DELETE /api/watchlist/:symbol
router.delete("/:symbol", async (req, res) => {
  try {
    const symbol = req.params.symbol.trim().toUpperCase();

    const result = await pool.query(
      `DELETE FROM watchlist w
       USING instruments i
       WHERE w.instrument_id = i.id
       AND UPPER(i.symbol) = $1
       RETURNING i.symbol`,
      [symbol]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Stock not found in watchlist",
      });
    }

    res.json({
      success: true,
      message: `${symbol} removed from watchlist`,
    });
  } catch (error) {
    console.error("Remove watchlist error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to remove stock",
    });
  }
});

export default router;