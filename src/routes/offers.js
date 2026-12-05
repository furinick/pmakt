/**
 * Routes for /api/offers.
 *
 * Routes only read the request, run SQL through the db helpers, and send
 * JSON back. Mounted in server.js under /api/offers.
 *
 *   GET    /api/offers      list offers, newest first; filterable
 *   GET    /api/offers/:id  one offer
 *   POST   /api/offers      create an offer
 *   PUT    /api/offers/:id  replace an offer's editable fields
 *   DELETE /api/offers/:id  delete an offer
 */

const express = require("express");
const { all, get, run } = require("../db");

const router = express.Router();

const TYPES = ["sell", "buy"];
const STATUSES = ["active", "closed"];
const CONDITIONS = ["new", "open box", "like new", "used", "for parts"];

// Shared by the list and detail routes; callers append WHERE / ORDER BY.
const OFFER_SELECT = `
  SELECT o.id, o.type, o.condition, o.price_cents, o.description,
         o.status, o.created_at,
         p.id AS product_id, p.name AS product_name, p.release_year,
         m.name AS model_name,
         c.id AS category_id, c.name AS category_name,
         mf.id AS manufacturer_id, mf.name AS manufacturer_name,
         u.id AS user_id, u.username AS seller, u.city
    FROM offers o
    JOIN products p       ON p.id = o.product_id
    JOIN models m         ON m.id = p.model_id
    JOIN categories c     ON c.id = m.category_id
    JOIN manufacturers mf ON mf.id = p.manufacturer_id
    JOIN users u          ON u.id = o.user_id`;

const isId = (value) => /^\d+$/.test(String(value));

/**
 * Checks an offer payload from the client.
 * @param {Object} body - parsed JSON body (may be undefined).
 * @returns {Promise<{errors: string[], data: Object}>} `errors` is empty when
 *   the payload is valid; `data` holds the cleaned values to store.
 */
async function validateOffer(body) {
  const b = body ?? {};
  const errors = [];

  if (!TYPES.includes(b.type)) errors.push("type must be 'sell' or 'buy'");
  if (!CONDITIONS.includes(b.condition)) {
    errors.push(`condition must be one of: ${CONDITIONS.join(", ")}`);
  }
  if (!Number.isInteger(b.price_cents) || b.price_cents <= 0) {
    errors.push("price_cents must be a positive whole number (cents)");
  }

  const status = b.status ?? "active";
  if (!STATUSES.includes(status))
    errors.push("status must be 'active' or 'closed'");

  let description = null;
  if (b.description !== undefined && b.description !== null) {
    if (typeof b.description !== "string" || b.description.length > 500) {
      errors.push("description must be text of at most 500 characters");
    } else {
      description = b.description.trim() || null;
    }
  }

  // The product and the user must exist, or the foreign key would fail later.
  if (!Number.isInteger(b.product_id)) {
    errors.push("product_id must be a number");
  } else if (
    !(await get("SELECT id FROM products WHERE id = ?", [b.product_id]))
  ) {
    errors.push("product_id does not match any product");
  }
  if (!Number.isInteger(b.user_id)) {
    errors.push("user_id must be a number");
  } else if (!(await get("SELECT id FROM users WHERE id = ?", [b.user_id]))) {
    errors.push("user_id does not match any user");
  }

  return {
    errors,
    data: {
      type: b.type,
      product_id: b.product_id,
      user_id: b.user_id,
      condition: b.condition,
      price_cents: b.price_cents,
      description,
      status,
    },
  };
}

/**
 * GET /api/offers
 * Query parameters (all optional, combined with AND):
 *   type         'sell' | 'buy'
 *   status       'active' | 'closed'
 *   category     id of the category (GPU, CPU, RAM, ...)
 *   manufacturer id of the manufacturer that built the product
 *   year         release year of the product
 * Responds 200 with an array of offers ([] when nothing matches),
 * or 400 if a parameter has an invalid value.
 */
router.get("/", async (req, res) => {
  const { type, status, manufacturer, year, category, product, condition } =
    req.query;
  const where = [];
  const params = [];

  // Type filter
  if (type !== undefined) {
    if (!TYPES.includes(type)) {
      return res.status(400).json({ error: "type must be 'sell' or 'buy'" });
    }
    where.push("o.type = ?");
    params.push(type);
  }

  // Status filter
  if (status !== undefined) {
    if (!STATUSES.includes(status)) {
      return res
        .status(400)
        .json({ error: "status must be 'active' or 'closed'" });
    }
    where.push("o.status = ?");
    params.push(status);
  }

  // Category filter
  if (category !== undefined) {
    if (!isId(category)) {
      return res.status(400).json({ error: "category must be a number" });
    }
    where.push("m.category_id = ?");
    params.push(Number(category));
  }

  // Manufacturer filter
  if (manufacturer !== undefined) {
    if (!isId(manufacturer)) {
      return res.status(400).json({ error: "manufacturer must be a number" });
    }
    where.push("p.manufacturer_id = ?");
    params.push(Number(manufacturer));
  }

  // Year filter
  if (year !== undefined) {
    if (!/^\d{4}$/.test(year)) {
      return res.status(400).json({ error: "year must be a 4-digit number" });
    }
    where.push("p.release_year = ?");
    params.push(Number(year));
  }

  // Product filter
  if (product !== undefined) {
    if (!isId(product)) {
      return res.status(400).json({ error: "product must be a number" });
    }
    where.push("o.product_id = ?");
    params.push(Number(product));
  }

  // Condition filter
  if (condition !== undefined) {
    if (!CONDITIONS.includes(condition)) {
      return res
        .status(400)
        .json({ error: `condition must be one of: ${CONDITIONS.join(", ")}` });
    }
    where.push("o.condition = ?");
    params.push(condition);
  }

  const offers = await all(
    `${OFFER_SELECT}
      ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY o.created_at DESC, o.id DESC`,
    params,
  );
  res.json(offers);
});

/**
 * GET /api/offers/:id
 * Responds 200 with one offer, 400 if the id is not a number,
 * or 404 if no offer has that id.
 */
router.get("/:id", async (req, res) => {
  if (!isId(req.params.id)) {
    return res.status(400).json({ error: "id must be a number" });
  }
  const offer = await get(`${OFFER_SELECT} WHERE o.id = ?`, [
    Number(req.params.id),
  ]);
  if (!offer) return res.status(404).json({ error: "Offer not found" });
  res.json(offer);
});

/**
 * POST /api/offers
 * JSON body: type, product_id, user_id, condition, price_cents,
 * and optionally description and status.
 * Responds 201 with the created offer, or 400 with a list of problems.
 */
router.post("/", async (req, res) => {
  const { errors, data } = await validateOffer(req.body);
  if (errors.length) {
    return res
      .status(400)
      .json({ error: "Validation failed", details: errors });
  }
  const result = await run(
    `INSERT INTO offers (type, product_id, user_id, condition, price_cents, description, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.type,
      data.product_id,
      data.user_id,
      data.condition,
      data.price_cents,
      data.description,
      data.status,
    ],
  );
  const created = await get(`${OFFER_SELECT} WHERE o.id = ?`, [result.lastID]);
  res.status(201).location(`/api/offers/${result.lastID}`).json(created);
});

/**
 * PUT /api/offers/:id
 * Same body as POST; replaces all editable fields.
 * Responds 200 with the updated offer, 400 on bad input, 404 if the id is unknown.
 */
router.put("/:id", async (req, res) => {
  if (!isId(req.params.id)) {
    return res.status(400).json({ error: "id must be a number" });
  }
  const id = Number(req.params.id);
  if (!(await get("SELECT id FROM offers WHERE id = ?", [id]))) {
    return res.status(404).json({ error: "Offer not found" });
  }
  const { errors, data } = await validateOffer(req.body);
  if (errors.length) {
    return res
      .status(400)
      .json({ error: "Validation failed", details: errors });
  }
  await run(
    `UPDATE offers
        SET type = ?, product_id = ?, user_id = ?, condition = ?,
            price_cents = ?, description = ?, status = ?
      WHERE id = ?`,
    [
      data.type,
      data.product_id,
      data.user_id,
      data.condition,
      data.price_cents,
      data.description,
      data.status,
      id,
    ],
  );
  res.json(await get(`${OFFER_SELECT} WHERE o.id = ?`, [id]));
});

/**
 * DELETE /api/offers/:id
 * Responds 204 (no body) on success, 400 on a bad id, 404 if nothing was deleted.
 */
router.delete("/:id", async (req, res) => {
  if (!isId(req.params.id)) {
    return res.status(400).json({ error: "id must be a number" });
  }
  const result = await run("DELETE FROM offers WHERE id = ?", [
    Number(req.params.id),
  ]);
  if (result.changes === 0)
    return res.status(404).json({ error: "Offer not found" });
  res.status(204).end();
});

module.exports = router;
