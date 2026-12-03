/*
* Defines all tables
*/

-- User uses the system
CREATE TABLE users (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  username    TEXT NOT NULL UNIQUE,
  email       TEXT NOT NULL UNIQUE COLLATE NOCASE,
  city        TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Product stuff
/*
*   Due to how the market is meant to have products be hard-coded the DB has to
* accommodate for that, especially with GPUs there may be multiple manufacturers
* involved. Therefore each product category will have to be catalogued before
* anyone can put up offers.
*/

-- Categories for products
CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name        TEXT UNIQUE NOT NULL,
  description TEXT
);

-- Manufacturer is a company that sells things
CREATE TABLE manufacturers (
  id INTEGER PRIMARY KEY,
  name        TEXT UNIQUE NOT NULL,
  description TEXT
  -- idk what else
);

-- Line of products, like ASUS "ROG strix"
CREATE TABLE lines (
  id              INTEGER PRIMARY KEY,
  manufacturer_id INTEGER NOT NULL,
  name            TEXT NOT NULL,
  description     TEXT,
  FOREIGN KEY (manufacturer_id) REFERENCES manufacturers(id) ON DELETE RESTRICT,
  UNIQUE (manufacturer_id, name)
);

-- Model of a product, like an rtx 5090, or a cpu
CREATE TABLE models (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL, -- For some reason amd decided to copy nvidia names
  category_id INTEGER NOT NULL,
  designer_id INTEGER NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  FOREIGN KEY (designer_id) REFERENCES manufacturers(id) ON DELETE RESTRICT,
  UNIQUE (designer_id, name)
);

-- A specific card/part: one model, built by one manufacturer, optionally in a line
CREATE TABLE products (
  id              INTEGER PRIMARY KEY,
  name            TEXT    NOT NULL,  -- the variant, like "OC Edition"
  model_id        INTEGER NOT NULL,
  manufacturer_id INTEGER NOT NULL,
  line_id         INTEGER,        -- nullable on purpose: Founders Editions have no line
  release_year    INTEGER CHECK (release_year BETWEEN 1945 AND 2026),
  FOREIGN KEY (model_id) REFERENCES models(id) ON DELETE RESTRICT,
  FOREIGN KEY (manufacturer_id) REFERENCES manufacturers(id) ON DELETE RESTRICT,
  FOREIGN KEY (line_id) REFERENCES lines(id) ON DELETE SET NULL,
  UNIQUE (model_id, manufacturer_id, line_id, name)
);

-- Specific offer of a physical item for sale
CREATE TABLE offers (
  id          INTEGER PRIMARY KEY,
  type        TEXT    NOT NULL CHECK (type IN ('sell', 'buy')),
  product_id  INTEGER NOT NULL,
  user_id     INTEGER NOT NULL,
  condition   TEXT    NOT NULL CHECK (condition IN ('new', 'open box', 'like new', 'used', 'for parts')),
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  description TEXT,
  status      TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  created_at  TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE
);

CREATE INDEX idx_offers_lookup ON offers (product_id, type, status);
