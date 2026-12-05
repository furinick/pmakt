/**
 * Bulk operations on a manufacturer's catalogue entries.
 * Mounted in server.js under /api/manufacturers.
 *
 *   DELETE /api/manufacturers/:id/products  delete every product of a
 *                                           manufacturer, and their offers
 */

const express = require("express");
const { get, run } = require("../db");

const router = express.Router();

/**
 * DELETE /api/manufacturers/:id/products
 * Offers reference products with ON DELETE RESTRICT, so the offers must go
 * first, then the products. The manufacturer itself is kept.
 * Responds 200 with how many offers and products were deleted,
 * 400 on a bad id, or 404 if the manufacturer does not exist.
 */
router.delete("/:id/products", async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ error: "id must be a number" });
  }
  const id = Number(req.params.id);
  if (!(await get("SELECT id FROM manufacturers WHERE id = ?", [id]))) {
    return res.status(404).json({ error: "Manufacturer not found" });
  }

  const offers = await run(
    `DELETE FROM offers
      WHERE product_id IN (SELECT id FROM products WHERE manufacturer_id = ?)`,
    [id],
  );
  const products = await run("DELETE FROM products WHERE manufacturer_id = ?", [
    id,
  ]);

  res.json({
    deletedOffers: offers.changes,
    deletedProducts: products.changes,
  });
});

module.exports = router;
