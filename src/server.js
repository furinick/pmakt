/**
 * Entry point. Creates the Express app, wires the middleware and routes,
 * serves the frontend from public/, and starts listening.
 */

const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json()); // parses JSON request bodies into req.body
app.use(express.static(path.join(__dirname, "..", "public")));

// Offer api
app.use("/api/offers", require("./routes/offers"));

// Catalogue api
app.use("/api", require("./routes/catalogue"));

// Unknown API route -> JSON 404 (not Express' default HTML page)
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler: four arguments is how Express recognizes it
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () =>
  console.log(`pmakt running on http://localhost:${PORT}`),
);
