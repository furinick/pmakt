/**
 * Read-only catalogue routes. Mounted in server.js under /api.
 *
 *   GET /api/categories
 *   GET /api/manufacturers[?category=id]   only manufacturers with products in that category
 *   GET /api/users
 *   GET /api/products[?category=id&manufacturer=id]
 *   GET /api/products/:id                  one product with model, designer, line, category
 *   GET /api/products/:id/prices[?condition=used]
 *                                          lowest active sell and highest active buy price
 */

const express = require("express");
const { all, get } = require("../db");

const router = express.Router();

const CONDITIONS = ["new", "open box", "like new", "used", "for parts"];
const isId = (value) => /^\d+$/.test(String(value));

router.get("/categories", async (req, res) => {
  res.json(await all("SELECT id, name FROM categories ORDER BY name"));
});

router.get("/users", async (req, res) => {
  res.json(
    await all("SELECT id, name, username, city FROM users ORDER BY name"),
  );
});

router.get("/manufacturers", async (req, res) => {
  const { category } = req.query;
  if (category === undefined) {
    return res.json(
      await all(
        "SELECT id, name, description FROM manufacturers ORDER BY name",
      ),
    );
  }
  if (!isId(category)) {
    return res.status(400).json({ error: "category must be a number" });
  }
  res.json(
    await all(
      `SELECT DISTINCT mf.id, mf.name, mf.description
         FROM manufacturers mf
         JOIN products p ON p.manufacturer_id = mf.id
         JOIN models m   ON m.id = p.model_id
        WHERE m.category_id = ?
        ORDER BY mf.name`,
      [Number(category)],
    ),
  );
});

router.get("/products", async (req, res) => {
  const { category, manufacturer } = req.query;
  const where = [];
  const params = [];

  if (category !== undefined) {
    if (!isId(category)) {
      return res.status(400).json({ error: "category must be a number" });
    }
    where.push("m.category_id = ?");
    params.push(Number(category));
  }
  if (manufacturer !== undefined) {
    if (!isId(manufacturer)) {
      return res.status(400).json({ error: "manufacturer must be a number" });
    }
    where.push("p.manufacturer_id = ?");
    params.push(Number(manufacturer));
  }

  res.json(
    await all(
      `SELECT p.id, p.name, p.release_year,
              m.name AS model_name, mf.name AS manufacturer_name,
              l.name AS line_name
         FROM products p
         JOIN models m         ON m.id = p.model_id
         JOIN manufacturers mf ON mf.id = p.manufacturer_id
         LEFT JOIN lines l     ON l.id = p.line_id
        ${where.length ? "WHERE " + where.join(" AND ") : ""}
        ORDER BY m.name, mf.name, p.name`,
      params,
    ),
  );
});

router.get("/products/:id", async (req, res) => {
  if (!isId(req.params.id)) {
    return res.status(400).json({ error: "id must be a number" });
  }
  const product = await get(
    `SELECT p.id, p.name, p.release_year,
            m.id AS model_id, m.name AS model_name,
            c.id AS category_id, c.name AS category_name,
            d.name AS designer_name,
            mf.id AS manufacturer_id, mf.name AS manufacturer_name,
            l.name AS line_name
       FROM products p
       JOIN models m         ON m.id = p.model_id
       JOIN categories c     ON c.id = m.category_id
       JOIN manufacturers d  ON d.id = m.designer_id
       JOIN manufacturers mf ON mf.id = p.manufacturer_id
       LEFT JOIN lines l     ON l.id = p.line_id
      WHERE p.id = ?`,
    [Number(req.params.id)],
  );
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

router.get("/products/:id/prices", async (req, res) => {
  if (!isId(req.params.id)) {
    return res.status(400).json({ error: "id must be a number" });
  }
  const { condition } = req.query;
  if (condition !== undefined && !CONDITIONS.includes(condition)) {
    return res
      .status(400)
      .json({ error: `condition must be one of: ${CONDITIONS.join(", ")}` });
  }
  const id = Number(req.params.id);
  const cond = condition ?? null; // null means "any condition"

  const prices = await get(
    `SELECT
       (SELECT MIN(price_cents) FROM offers
         WHERE product_id = ? AND type = 'sell' AND status = 'active'
           AND (? IS NULL OR condition = ?)) AS lowest_sell,
       (SELECT MAX(price_cents) FROM offers
         WHERE product_id = ? AND type = 'buy' AND status = 'active'
           AND (? IS NULL OR condition = ?)) AS highest_buy`,
    [id, cond, cond, id, cond, cond],
  );
  res.json(prices); // each value is null when there is no matching offer
});

module.exports = router;
