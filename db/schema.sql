-- Student s6752410005. Every table name ends in _005.
-- There is no customer account, so the name for pickup is a column on the order.
-- food_name and unit_price_baht are the snapshot written once, in the same
-- transaction as the order. They are not updated when the menu price changes.
--
-- Indexes and the query each one serves:
-- uq_order_005_no: open one order by the number given to the customer
-- idx_order_005_status_created: kitchen queue, optionally one status, oldest first
-- idx_item_005_order: line items for those orders
-- idx_food_005_category_available_sort: menu, optionally one category

CREATE TABLE IF NOT EXISTS category_005_tb (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_category_005_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS food_005_tb (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NOT NULL,
  price_baht DECIMAL(10,2) NOT NULL,
  image_key VARCHAR(40) NOT NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_food_005_name (name),
  CONSTRAINT fk_food_005_category FOREIGN KEY (category_id) REFERENCES category_005_tb (id) ON DELETE RESTRICT,
  CONSTRAINT chk_food_005_price CHECK (price_baht >= 0),
  CONSTRAINT chk_food_005_available CHECK (is_available IN (0, 1)),
  KEY idx_food_005_category_available_sort (category_id, is_available, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_005_tb (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_no VARCHAR(40) NOT NULL,
  customer_name VARCHAR(80) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  total_baht DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_order_005_no (order_no),
  CONSTRAINT chk_order_005_status CHECK (status IN ('pending', 'preparing', 'ready', 'completed')),
  CONSTRAINT chk_order_005_total CHECK (total_baht >= 0),
  KEY idx_order_005_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_item_005_tb (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  food_id BIGINT UNSIGNED NOT NULL,
  food_name VARCHAR(120) NOT NULL,
  unit_price_baht DECIMAL(10,2) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  line_total_baht DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_item_005_order FOREIGN KEY (order_id) REFERENCES order_005_tb (id) ON DELETE RESTRICT,
  CONSTRAINT fk_item_005_food FOREIGN KEY (food_id) REFERENCES food_005_tb (id) ON DELETE RESTRICT,
  CONSTRAINT chk_item_005_qty CHECK (quantity >= 1),
  CONSTRAINT chk_item_005_price CHECK (unit_price_baht >= 0 AND line_total_baht >= 0),
  KEY idx_item_005_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
