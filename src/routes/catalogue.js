/**
 * Read-only lists used to fill the form dropdowns and filters.
 * Mounted in server.js under /api.
 *
 *   GET /api/categories     categories of products
 *   GET /api/products       products with model and manufacturer names
 *   GET /api/manufacturers  all manufacturers
 *   GET /api/users          all users (id, name, username, city; no email)
 */

const express = require("express");
const { all } = require("../db");

const router = express.Router();

router.get("/products", async (req, res) => {
  res.json(
    await all(
      `SELECT p.id, p.name, p.release_year,
              m.name AS model_name, mf.name AS manufacturer_name,
              l.name AS line_name
         FROM products p
         JOIN models m         ON m.id = p.model_id
         JOIN manufacturers mf ON mf.id = p.manufacturer_id
         LEFT JOIN lines l     ON l.id = p.line_id
        ORDER BY m.name, mf.name, p.name`,
    ),
  );
});

router.get("/categories", async (req, res) => {
  res.json(await all("SELECT id, name FROM categories ORDER BY name"));
});

router.get("/manufacturers", async (req, res) => {
  res.json(
    await all("SELECT id, name, description FROM manufacturers ORDER BY name"),
  );
});

router.get("/users", async (req, res) => {
  res.json(
    await all("SELECT id, name, username, city FROM users ORDER BY name"),
  );
});

module.exports = router;
