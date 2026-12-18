CREATE DATABASE IF NOT EXISTS ecommerce_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ecommerce_store;

CREATE TABLE IF NOT EXISTS users (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(100) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL,
 phone VARCHAR(20) NULL,
 role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
 is_active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_users_role(role)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(80) NOT NULL UNIQUE,
 slug VARCHAR(100) NOT NULL UNIQUE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 category_id BIGINT UNSIGNED NOT NULL,
 name VARCHAR(160) NOT NULL,
 description TEXT NOT NULL,
 price DECIMAL(10,2) NOT NULL,
 stock INT UNSIGNED NOT NULL DEFAULT 0,
 image_url VARCHAR(500) NULL,
 featured BOOLEAN NOT NULL DEFAULT FALSE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_products_category FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE RESTRICT,
 INDEX idx_products_category(category_id), INDEX idx_products_name(name), INDEX idx_products_featured(featured)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cart_items (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 product_id BIGINT UNSIGNED NOT NULL,
 quantity INT UNSIGNED NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_cart_user_product(user_id,product_id),
 CONSTRAINT fk_cart_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_cart_product FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 order_number VARCHAR(32) NOT NULL UNIQUE,
 user_id BIGINT UNSIGNED NOT NULL,
 customer_name VARCHAR(100) NOT NULL,
 phone VARCHAR(20) NOT NULL,
 address VARCHAR(255) NOT NULL,
 city VARCHAR(100) NOT NULL,
 state VARCHAR(100) NOT NULL,
 pincode VARCHAR(10) NOT NULL,
 subtotal DECIMAL(10,2) NOT NULL,
 delivery_charge DECIMAL(10,2) NOT NULL DEFAULT 0,
 total DECIMAL(10,2) NOT NULL,
 payment_method VARCHAR(40) NOT NULL DEFAULT 'Cash on Delivery (Demo)',
 status ENUM('Pending','Confirmed','Shipped','Delivered','Cancelled') NOT NULL DEFAULT 'Pending',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_orders_user FOREIGN KEY(user_id) REFERENCES users(id),
 INDEX idx_orders_user(user_id), INDEX idx_orders_status(status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 order_id BIGINT UNSIGNED NOT NULL,
 product_id BIGINT UNSIGNED NULL,
 product_name VARCHAR(160) NOT NULL,
 unit_price DECIMAL(10,2) NOT NULL,
 quantity INT UNSIGNED NOT NULL,
 CONSTRAINT fk_order_items_order FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
 CONSTRAINT fk_order_items_product FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB;

INSERT IGNORE INTO categories(name,slug) VALUES
('Electronics','electronics'),('Fashion','fashion'),('Home & Living','home-living'),('Accessories','accessories');

INSERT INTO products(category_id,name,description,price,stock,image_url,featured)
SELECT c.id,'Wireless Headphones','Comfortable wireless headphones with clear everyday sound.',1499,24,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',1 FROM categories c WHERE c.slug='electronics'
AND NOT EXISTS(SELECT 1 FROM products WHERE name='Wireless Headphones');
INSERT INTO products(category_id,name,description,price,stock,image_url,featured)
SELECT c.id,'Minimal Everyday Backpack','A versatile backpack for college, work and travel.',1199,18,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',1 FROM categories c WHERE c.slug='accessories'
AND NOT EXISTS(SELECT 1 FROM products WHERE name='Minimal Everyday Backpack');
INSERT INTO products(category_id,name,description,price,stock,image_url,featured)
SELECT c.id,'Classic Analog Watch','A clean, timeless watch for daily wear.',1899,12,'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',1 FROM categories c WHERE c.slug='accessories'
AND NOT EXISTS(SELECT 1 FROM products WHERE name='Classic Analog Watch');
INSERT INTO products(category_id,name,description,price,stock,image_url,featured)
SELECT c.id,'Ceramic Table Lamp','Warm ambient lighting for a calm workspace.',999,30,'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800',0 FROM categories c WHERE c.slug='home-living'
AND NOT EXISTS(SELECT 1 FROM products WHERE name='Ceramic Table Lamp');
