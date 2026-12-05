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

-- ===========================================================================
-- moar data!
-- ===========================================================================

INSERT INTO categories (id, name, description) VALUES
(3, 'RAM', 'Random access memory modules for desktop and workstation computers.'),
(4, 'SSD', 'Solid state drives for high-speed data storage.'),
(5, 'Motherboard', 'Computer mainboards supporting CPUs, memory, and expansion devices.');

INSERT INTO manufacturers (id, name, description) VALUES
(6, 'Corsair', 'American manufacturer of computer memory, storage, and gaming hardware.'),
(7, 'Kingston', 'American manufacturer of memory and storage products.'),
(8, 'Samsung', 'South Korean manufacturer of semiconductor and computer storage products.'),
(9, 'Gigabyte', 'Taiwanese manufacturer of motherboards, graphics cards, and computer hardware.'),
(10, 'Western Digital', 'American manufacturer of data storage products.');

INSERT INTO users (id, name, username, email, city) VALUES
(4, 'Lucas Ferreira', 'lucas_fmg', 'lucas.ferreira@example.com', 'Belo Horizonte'),
(5, 'Mariana Oliveira', 'mariana_oliveira', 'mariana.oliveira@example.com', 'Uberlandia'),
(6, 'Pedro Almeida', 'pedro_almeida', 'pedro.almeida@example.com', 'Juiz de Fora');

INSERT INTO lines (id, manufacturer_id, name, description) VALUES
(4, 6, 'Vengeance', 'Corsair performance memory product line.'),
(5, 7, 'FURY', 'Kingston gaming memory and storage product line.'),
(6, 8, '990 PRO', 'Samsung high-performance NVMe SSD product line.'),
(7, 9, 'AORUS', 'Gigabyte premium gaming motherboard and hardware product line.');

INSERT INTO models (id, name, category_id, designer_id) VALUES
(4, 'Ryzen 7 7800X3D', 2, 2),
(5, 'Core i5-14600K', 2, 3),
(6, 'DDR5-6000', 3, 6),
(7, 'DDR5-5600', 3, 7),
(8, 'Samsung 990 PRO', 4, 8),
(9, 'WD Black SN850X', 4, 10),
(10, 'X670E', 5, 2),
(11, 'Z790', 5, 3);

INSERT INTO products (id, name, model_id, manufacturer_id, line_id, release_year) VALUES
(7, 'Standard', 4, 2, NULL, 2023),
(8, 'Standard', 5, 3, NULL, 2023),
(9, 'Vengeance 32GB Kit', 6, 6, 4, 2022),
(10, 'Vengeance 64GB Kit', 6, 6, 4, 2023),
(11, 'FURY Beast 32GB Kit', 7, 7, 5, 2022),
(12, 'FURY Beast 64GB Kit', 7, 7, 5, 2023),
(13, 'Standard 1TB', 8, 8, 6, 2022),
(14, 'Standard 2TB', 8, 8, 6, 2023),
(15, 'Standard 1TB', 9, 10, NULL, 2022),
(16, 'Standard 2TB', 9, 10, NULL, 2023),
(17, 'ROG Crosshair X670E Hero', 10, 4, 1, 2022),
(18, 'AORUS X670E Master', 10, 9, 7, 2022),
(19, 'ROG Maximus Z790 Hero', 11, 4, 1, 2022),
(20, 'AORUS Z790 Master', 11, 9, 7, 2022);

INSERT INTO offers (type, product_id, user_id, condition, price_cents, description) VALUES
('sell', 1, 4, 'new', 14500000, 'Brand new RTX 5090 with original packaging and warranty.'),
('sell', 1, 5, 'like new', 13800000, 'RTX 5090 barely used for a few gaming sessions.'),
('sell', 2, 6, 'new', 14200000, 'Factory sealed RTX 5090 graphics card.'),
('sell', 2, 1, 'used', 13200000, 'RTX 5090 in excellent working condition.'),
('sell', 3, 2, 'open box', 14000000, 'RTX 5090 opened for inspection but never installed.'),
('sell', 4, 3, 'new', 6500000, 'Brand new RX 7900 XTX with full manufacturer warranty.'),
('sell', 4, 4, 'used', 5800000, 'RX 7900 XTX used for gaming and kept clean.'),
('sell', 5, 5, 'like new', 6100000, 'RX 7900 XTX with original accessories included.'),
('sell', 6, 6, 'new', 1800000, 'Intel Core i7-12700K sealed in retail packaging.'),
('sell', 6, 1, 'used', 1450000, 'Working Core i7-12700K removed from a gaming PC.'),
('sell', 7, 2, 'new', 2300000, 'Brand new Ryzen 7 7800X3D processor.'),
('sell', 7, 3, 'like new', 2150000, 'Ryzen 7 7800X3D with minimal usage.'),
('sell', 8, 4, 'new', 1900000, 'Factory sealed Intel Core i5-14600K processor.'),
('sell', 8, 5, 'used', 1550000, 'Core i5-14600K tested and fully functional.'),
('sell', 9, 6, 'new', 750000, 'Corsair Vengeance DDR5 32GB kit at 6000 MT/s.'),
('sell', 9, 1, 'like new', 680000, 'Corsair Vengeance DDR5 kit with original box.'),
('sell', 10, 2, 'new', 1350000, 'Corsair Vengeance DDR5 64GB kit sealed.'),
('sell', 10, 3, 'used', 1150000, 'Corsair Vengeance 64GB memory tested and working.'),
('sell', 11, 4, 'new', 650000, 'Kingston FURY Beast DDR5 32GB kit.'),
('sell', 11, 5, 'open box', 600000, 'Kingston FURY Beast memory opened but unused.'),
('sell', 12, 6, 'new', 1200000, 'Kingston FURY Beast DDR5 64GB kit in retail packaging.'),
('sell', 12, 1, 'like new', 1100000, 'Kingston FURY Beast 64GB kit lightly used.'),
('sell', 13, 2, 'new', 850000, 'Samsung 990 PRO 1TB NVMe SSD factory sealed.'),
('sell', 13, 3, 'used', 700000, 'Samsung 990 PRO 1TB with healthy SMART status.'),
('sell', 14, 4, 'new', 1450000, 'Samsung 990 PRO 2TB NVMe SSD brand new.'),
('sell', 14, 5, 'for parts', 250000, 'Samsung 990 PRO 2TB drive with intermittent detection.'),
('sell', 15, 6, 'new', 750000, 'WD Black SN850X 1TB SSD in original packaging.'),
('sell', 16, 1, 'like new', 1250000, 'WD Black SN850X 2TB with low usage hours.'),
('sell', 17, 2, 'new', 4800000, 'ASUS ROG Crosshair X670E Hero motherboard sealed.'),
('sell', 18, 3, 'used', 3900000, 'Gigabyte AORUS X670E Master tested and working.'),
('buy', 1, 6, 'used', 12500000, 'Looking for a used RTX 5090 in good condition.'),
('buy', 2, 5, 'like new', 13000000, 'Interested in a nearly new RTX 5090 with warranty.'),
('buy', 4, 4, 'used', 5200000, 'Seeking a used RX 7900 XTX for a workstation build.'),
('buy', 6, 3, 'new', 1600000, 'Looking for a sealed Core i7-12700K processor.'),
('buy', 7, 2, 'like new', 1950000, 'Want to purchase a lightly used Ryzen 7 7800X3D.'),
('buy', 9, 1, 'new', 600000, 'Seeking a new Corsair Vengeance DDR5 32GB kit.'),
('buy', 11, 6, 'used', 500000, 'Looking for a used Kingston FURY Beast 32GB kit.'),
('buy', 13, 5, 'new', 700000, 'Interested in a sealed Samsung 990 PRO 1TB SSD.'),
('buy', 15, 4, 'like new', 600000, 'Looking for a lightly used WD Black SN850X 1TB.'),
('buy', 17, 3, 'used', 3500000, 'Seeking a used ASUS ROG Crosshair X670E Hero motherboard.');
