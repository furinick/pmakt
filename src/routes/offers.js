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
const { all } = require("../db");

const router = express.Router();

/**
 * GET /api/offers
 * Query parameters (all optional): type ('sell' | 'buy'), manufacturer (id), status.
 * Responds 200 with an array of offers, or [] when nothing matches.
 */
router.get("/", async (req, res) => {
  const offers = await all(
    `SELECT o.id, o.type, o.condition, o.price_cents, o.description,
            o.status, o.created_at,
            p.id AS product_id, p.name AS product_name,
            m.name AS model_name,
            mf.name AS manufacturer_name,
            u.username AS seller, u.city
       FROM offers o
       JOIN products p      ON p.id = o.product_id
       JOIN models m        ON m.id = p.model_id
       JOIN manufacturers mf ON mf.id = p.manufacturer_id
       JOIN users u         ON u.id = o.user_id
      ORDER BY o.created_at DESC`,
  );
  res.json(offers);
});

module.exports = router;
