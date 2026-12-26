import pool from "../config/db";

type Flag = {
  level: "Critical" | "Caution" | "Info";
  type: string;
  message: string;
};

type BriefCard = {
  symbol: string;
  name: string;
  sector: string;
  date: string;
  close: number | null;
  dayChangePercent: number | null;
  volumeRatio: number | null;
  previous20DayHigh: number | null;
  previous20DayLow: number | null;
  flags: Flag[];
  summary: string;
  insufficientHistory?: boolean;
};

const round = (value: number, decimals = 2) =>
  Number(value.toFixed(decimals));

export async function generateBrief(requestedDate?: string) {
  // Latest available trading date, unless a date was requested.
  let briefDate = requestedDate;

  if (!briefDate) {
    const latest = await pool.query(`
      SELECT MAX(price_date) AS latest_date
      FROM daily_prices
    `);

    briefDate = latest.rows[0].latest_date;

    if (!briefDate) {
      return { date: null, cards: [] };
    }
  }

  const watchlist = await pool.query(`
    SELECT
      i.id,
      i.symbol,
      i.name,
      i.sector
    FROM watchlist w
    INNER JOIN instruments i
      ON i.id = w.instrument_id
  `);

  const cards: BriefCard[] = [];

  for (const stock of watchlist.rows) {
    const prices = await pool.query(
      `
      SELECT
        price_date,
        close,
        volume
      FROM daily_prices
      WHERE instrument_id = $1
        AND price_date <= $2
      ORDER BY price_date DESC
      LIMIT 21
      `,
      [stock.id, briefDate]
    );

    const rows = prices.rows;

    if (rows.length < 21) {
      cards.push({
        symbol: stock.symbol,
        name: stock.name,
        sector: stock.sector,
        date: String(briefDate),
        close: rows.length ? Number(rows[0].close) : null,
        dayChangePercent: null,
        volumeRatio: null,
        previous20DayHigh: null,
        previous20DayLow: null,
        flags: [],
        summary: "Not enough history to calculate the daily brief.",
        insufficientHistory: true,
      });

      continue;
    }

    const current = rows[0];
    const previous = rows[1];
    const previous20 = rows.slice(1, 21);

    const close = Number(current.close);
    const previousClose = Number(previous.close);
    const currentVolume = Number(current.volume);

    const dayChangePercent =
      previousClose !== 0
        ? ((close - previousClose) / previousClose) * 100
        : 0;

    const averageVolume =
      previous20.reduce(
        (total: number, row: any) => total + Number(row.volume),
        0
      ) / 20;

    const volumeRatio =
      averageVolume > 0 ? currentVolume / averageVolume : 0;

    const previous20DayHigh = Math.max(
      ...previous20.map((row: any) => Number(row.close))
    );

    const previous20DayLow = Math.min(
      ...previous20.map((row: any) => Number(row.close))
    );

    const flags: Flag[] = [];

    // Large move: Critical
    if (Math.abs(dayChangePercent) >= 5) {
      flags.push({
        level: "Critical",
        type: "Large move",
        message: `Price moved ${round(Math.abs(dayChangePercent))}% compared with the previous trading day.`,
      });
    } else if (Math.abs(dayChangePercent) >= 2) {
      flags.push({
        level: "Caution",
        type: "Notable move",
        message: `Price moved ${round(Math.abs(dayChangePercent))}% compared with the previous trading day.`,
      });
    }

    // Volume spike
    if (volumeRatio >= 2) {
      flags.push({
        level: "Caution",
        type: "Volume spike",
        message: `Trading volume was ${round(volumeRatio)} times its previous 20-day average.`,
      });
    }

    // 20-day high
    if (close > previous20DayHigh) {
      flags.push({
        level: "Info",
        type: "New 20-day high",
        message: `Close was above the previous 20-day closing high of ${previous20DayHigh}.`,
      });
    }

    // 20-day low
    if (close < previous20DayLow) {
      flags.push({
        level: "Info",
        type: "New 20-day low",
        message: `Close was below the previous 20-day closing low of ${previous20DayLow}.`,
      });
    }

    const direction =
      dayChangePercent > 0
        ? "increased"
        : dayChangePercent < 0
        ? "decreased"
        : "was unchanged";

    cards.push({
      symbol: stock.symbol,
      name: stock.name,
      sector: stock.sector,
      date: String(current.price_date),
      close: round(close),
      dayChangePercent: round(dayChangePercent),
      volumeRatio: round(volumeRatio),
      previous20DayHigh: round(previous20DayHigh),
      previous20DayLow: round(previous20DayLow),
      flags,
      summary: `${stock.name} closed at ${round(close)} and ${direction} ${round(Math.abs(dayChangePercent))}% versus its previous trading day.`,
    });
  }

  const priority = {
    Critical: 3,
    Caution: 2,
    Info: 1,
  };

  cards.sort((a, b) => {
    const aPriority = Math.max(
      0,
      ...a.flags.map((flag) => priority[flag.level])
    );

    const bPriority = Math.max(
      0,
      ...b.flags.map((flag) => priority[flag.level])
    );

    if (aPriority !== bPriority) {
      return bPriority - aPriority;
    }

    return (
      Math.abs(b.dayChangePercent ?? 0) -
      Math.abs(a.dayChangePercent ?? 0)
    );
  });

  return {
    date: briefDate,
    count: cards.length,
    cards,
  };
}