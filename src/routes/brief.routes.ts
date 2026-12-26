import { Router } from "express";
import { z } from "zod";
import { generateBrief } from "../services/brief.service";

const router = Router();

const dateSchema = z.string().regex(
  /^\d{4}-\d{2}-\d{2}$/,
  "Date must be in YYYY-MM-DD format"
);

// GET /api/brief
// GET /api/brief?date=2026-12-11

router.get("/", async (req, res) => {
  try {
    const dateValue = req.query.date;

    if (dateValue !== undefined) {
      const parsed = dateSchema.safeParse(dateValue);

      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid date. Use YYYY-MM-DD format.",
        });
      }

      const date = new Date(`${parsed.data}T00:00:00.000Z`);

      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== parsed.data
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid calendar date.",
        });
      }
    }

    const result = await generateBrief(
      dateValue as string | undefined
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Brief API error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate market brief",
    });
  }
});

export default router;