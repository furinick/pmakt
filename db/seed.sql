/*
 * Sample data. Order follows the schema: parents before children.
 * Ids are assigned in insert order, so the comments note them for the foreign keys.
 * very much ai generated if this comment is still up
 */

INSERT INTO categories (name, description) VALUES
  ('GPU', 'Graphics cards'),  -- id 1
  ('CPU', 'Processors');      -- id 2

INSERT INTO manufacturers (name, description) VALUES
  ('NVIDIA', 'Designs GPUs and sells its own Founders Edition cards'),  -- id 1
  ('AMD',    'Designs CPUs and GPUs'),                                  -- id 2
  ('Intel',  'Designs and sells CPUs'),                                 -- id 3
  ('ASUS',   'Builds graphics cards, motherboards and more'),           -- id 4
  ('MSI',    'Builds graphics cards, motherboards and more');           -- id 5

INSERT INTO users (name, username, email, city) VALUES
  ('Ana Souza',   'anasouza',  'ana@example.com',   'Uberlândia'),  -- id 1
  ('Bruno Lima',  'brunol',    'bruno@example.com', 'Uberaba'),     -- id 2
  ('Carla Mendes','carlam',    'carla@example.com', 'Araguari');    -- id 3

INSERT INTO lines (manufacturer_id, name, description) VALUES
  (4, 'ROG Strix',  'ASUS premium gaming line'),    -- id 1
  (4, 'TUF Gaming', 'ASUS durable mid-range line'), -- id 2
  (5, 'Lightning',  'MSI basic no-frills line');    -- id 3

INSERT INTO models (name, category_id, designer_id) VALUES
  ('RTX 5090',       1, 1),    -- id 1
  ('RX 7900 XTX',    1, 2),    -- id 2
  ('Core i7-12700K', 2, 3);    -- id 3

INSERT INTO products (name, model_id, manufacturer_id, line_id, release_year) VALUES
  ('Founders Edition', 1, 1, NULL, 2025),  -- id 1: RTX 5090, NVIDIA
  ('OC Edition',       1, 4, 1,    2025),  -- id 2: RTX 5090, ASUS ROG Strix
  ('Standard',         1, 5, 3,    2025),  -- id 3: RTX 5090, MSI Gaming X Trio
  ('Reference',        2, 2, NULL, 2022),  -- id 4: RX 7900 XTX, AMD
  ('OC Edition',       2, 4, 2,    2023),  -- id 5: RX 7900 XTX, ASUS TUF Gaming
  ('Standard',         3, 3, NULL, 2021);  -- id 6: i7-12700K, Intel

-- Prices are in cents (1999900 = R$ 19.999,00)
INSERT INTO offers (type, product_id, user_id, condition, price_cents, description) VALUES
  ('sell', 1, 1, 'new',       1999900, 'Sealed box, invoice included'),
  ('sell', 2, 2, 'like new',  2249900, 'Used for two weeks, original box'),
  ('sell', 2, 3, 'used',      1850000, 'One year of use, never mined'),
  ('sell', 3, 1, 'open box',  1799900, 'Opened to test, never installed'),
  ('sell', 4, 2, 'used',       380000, 'Light gaming use, clean card'),
  ('sell', 5, 3, 'used',       420000, 'Runs cool, small scratch on the backplate'),
  ('sell', 5, 1, 'for parts',   90000, 'No video output, sold for parts'),
  ('sell', 6, 2, 'used',        70000, 'Works perfectly, cooler not included'),
  ('sell', 6, 3, 'new',        105000, 'Boxed, sealed'),
  ('buy',  1, 3, 'used',      1500000, 'Looking for a used 5090 at a discount'),
  ('buy',  4, 1, 'used',       300000, 'Want a reference card, any condition above for parts'),
  ('buy',  6, 1, 'used',        55000, 'Need a cheap CPU for a spare build');
