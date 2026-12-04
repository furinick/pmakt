/**
 * Routes for /api/offers.
 *
 * Routes only read the request, run SQL through the db helpers, and send
 * JSON back. Mounted in server.js under /api/offers.
 *
 *   GET /api/offers   list offers (joined with product, manufacturer and seller),
 *                     newest first; filterable by query parameters
 */

const express = require("express");
const { all, get } = require("../db");

const router = express.Router();

const TYPES = ["sell", "buy"];
const STATUSES = ["active", "closed"];

/**
 * GET /api/offers
 * Query parameters (all optional, combined with AND):
 *   type         'sell' | 'buy'
 *   status       'active' | 'closed'
 *   manufacturer id of the manufacturer that built the product
 *   year         release year of the product
 * Responds 200 with an array of offers ([] when nothing matches),
 * or 400 if a parameter has an invalid value.
 */
router.get("/", async (req, res) => {
  const { type, status, manufacturer, year } = req.query;
  const where = [];
  const params = [];

  if (type !== undefined) {
    if (!TYPES.includes(type)) {
      return res.status(400).json({ error: "type must be 'sell' or 'buy'" });
    }
    where.push("o.type = ?");
    params.push(type);
  }

  if (status !== undefined) {
    if (!STATUSES.includes(status)) {
      return res
        .status(400)
        .json({ error: "status must be 'active' or 'closed'" });
    }
    where.push("o.status = ?");
    params.push(status);
  }

  if (manufacturer !== undefined) {
    if (!/^\d+$/.test(manufacturer)) {
      return res.status(400).json({ error: "manufacturer must be a number" });
    }
    where.push("p.manufacturer_id = ?");
    params.push(Number(manufacturer));
  }

  if (year !== undefined) {
    if (!/^\d{4}$/.test(year)) {
      return res.status(400).json({ error: "year must be a 4-digit number" });
    }
    where.push("p.release_year = ?");
    params.push(Number(year));
  }

  const offers = await all(
    `SELECT o.id, o.type, o.condition, o.price_cents, o.description,
            o.status, o.created_at,
            p.id AS product_id, p.name AS product_name, p.release_year,
            m.name AS model_name,
            mf.id AS manufacturer_id, mf.name AS manufacturer_name,
            u.username AS seller, u.city
       FROM offers o
       JOIN products p       ON p.id = o.product_id
       JOIN models m         ON m.id = p.model_id
       JOIN manufacturers mf ON mf.id = p.manufacturer_id
       JOIN users u          ON u.id = o.user_id
      ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY o.created_at DESC, o.id DESC`,
    params,
  );
  res.json(offers);
});

/**
 * GET /api/offers/:id
 * Responds 200 with one offer (same fields as the list), 400 if the id is
 * not a number, or 404 if no offer has that id.
 */
router.get("/:id", async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ error: "id must be a number" });
  }
  const offer = await get(
    `SELECT o.id, o.type, o.condition, o.price_cents, o.description,
            o.status, o.created_at,
            p.id AS product_id, p.name AS product_name, p.release_year,
            m.name AS model_name,
            mf.id AS manufacturer_id, mf.name AS manufacturer_name,
            u.id AS user_id, u.username AS seller, u.city
       FROM offers o
       JOIN products p       ON p.id = o.product_id
       JOIN models m         ON m.id = p.model_id
       JOIN manufacturers mf ON mf.id = p.manufacturer_id
       JOIN users u          ON u.id = o.user_id
      WHERE o.id = ?`,
    [Number(req.params.id)],
  );
  if (!offer) return res.status(404).json({ error: "Offer not found" });
  res.json(offer);
});

module.exports = router;
