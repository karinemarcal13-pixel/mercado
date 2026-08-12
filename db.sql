-- Banco de dados Mercado SaaS

DROP DATABASE IF EXISTS mercado_saas;
CREATE DATABASE mercado_saas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mercado_saas;

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL,
  icon VARCHAR(10) NOT NULL
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  delivery DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  address VARCHAR(255) NOT NULL,
  neighborhood VARCHAR(255) NOT NULL,
  city VARCHAR(255) NOT NULL,
  payment VARCHAR(100) NOT NULL,
  notes TEXT,
  status VARCHAR(100) NOT NULL,
  date DATETIME NOT NULL
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'customer',
  address VARCHAR(255)
);

INSERT INTO products (name, category, price, stock, icon) VALUES
('Arroz 5kg', 'Alimentos', 24.90, 30, '🍚'),
('Feijão 1kg', 'Alimentos', 8.90, 25, '🫘'),
('Açúcar 1kg', 'Alimentos', 4.99, 40, '🧂'),
('Refrigerante 2L', 'Bebidas', 8.49, 20, '🥤'),
('Suco 1L', 'Bebidas', 6.99, 18, '🧃'),
('Detergente', 'Limpeza', 2.99, 50, '🧴'),
('Sabão em pó', 'Limpeza', 14.90, 22, '🧼'),
('Shampoo', 'Higiene', 12.90, 16, '🧴'),
('Papel higiênico', 'Higiene', 18.90, 35, '🧻'),
('Queijo Mussarela', 'Frios', 39.90, 12, '🧀'),
('Presunto', 'Frios', 29.90, 14, '🥩'),
('Leite 1L', 'Alimentos', 5.49, 40, '🥛');
