const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "mercado_saas",
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

function generateToken(user) {
  const payload = { id: user.id, email: user.email, role: user.role };
  return jwt.sign(payload, process.env.JWT_SECRET || 'secretkey', { expiresIn: '7d' });
}

async function getUserByEmail(email) {
  const rows = await query('SELECT id, name, email, password, role, address FROM users WHERE email = ?', [email]);
  return rows[0];
}

app.post('/api/auth/register',
  [
    body('name').notEmpty().withMessage('Nome é obrigatório'),
    body('email').isEmail().withMessage('E-mail inválido'),
    body('password').isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password, address } = req.body;

    try {
      const existing = await getUserByEmail(email);
      if (existing) return res.status(409).json({ message: 'E-mail já cadastrado.' });

      const hashed = await bcrypt.hash(password, 10);
      const result = await query('INSERT INTO users (name, email, password, role, address) VALUES (?, ?, ?, ?, ?)', [name, email, hashed, 'customer', address || '']);
      const user = { id: result.insertId, name, email, role: 'customer', address };
      const token = generateToken(user);
      res.json({ user, token });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Erro ao registrar usuário.' });
    }
  }
);


app.post('/api/auth/login',
  [
    body('email').isEmail().withMessage('E-mail inválido'),
    body('password').notEmpty().withMessage('Senha é obrigatória'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;

    try {
      const user = await getUserByEmail(email);

      if (!user) return res.status(401).json({ message: 'Credenciais inválidas.' });

      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(401).json({ message: 'Credenciais inválidas.' });

      const token = generateToken(user);
      res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, address: user.address }, token });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Erro no login.' });
    }
  }
);

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: 'Token não informado.' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ message: 'Token inválido.' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido.' });
  }
}

async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

app.get("/api/products", async (req, res) => {
  try {
    const products = await query("SELECT id, name, category, price, stock, icon FROM products");
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao buscar produtos." });
  }
});

app.get("/api/orders", authMiddleware, async (req, res) => {
  const email = req.query.email;

  if (!email) {
    return res.status(400).json({ message: "Parâmetro email é obrigatório." });
  }

  // only allow access to own orders or manager
  if (req.user.email !== email && req.user.role !== 'manager') {
    return res.status(403).json({ message: 'Acesso negado.' });
  }

  try {
    const orders = await query(
      "SELECT id, customer_name AS customer, customer_email AS customerEmail, subtotal, delivery, total, address, neighborhood, city, payment, notes, status, date FROM orders WHERE customer_email = ? ORDER BY id DESC",
      [email]
    );

    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await query(
          "SELECT product_id AS productId, name, quantity, price FROM order_items WHERE order_id = ?",
          [order.id]
        );

        return {
          ...order,
          items,
          date: order.date instanceof Date ? order.date.toLocaleString("pt-BR") : order.date,
        };
      })
    );

    res.json(ordersWithItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao buscar pedidos." });
  }
});

app.post(
  "/api/orders",
  authMiddleware,
  [
    body('customer').notEmpty().withMessage('Cliente é obrigatório'),
    body('customerEmail').isEmail().withMessage('E-mail do cliente inválido'),
    body('items').isArray({ min: 1 }).withMessage('Itens são obrigatórios'),
    body('items.*.id').isInt().withMessage('Item.id deve ser inteiro'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantidade deve ser >= 1'),
    body('items.*.price').isFloat().withMessage('Preço do item inválido'),
    body('subtotal').isFloat().withMessage('Subtotal inválido'),
    body('total').isFloat().withMessage('Total inválido'),
    body('address').notEmpty().withMessage('Endereço é obrigatório'),
    body('neighborhood').notEmpty().withMessage('Bairro é obrigatório'),
    body('city').notEmpty().withMessage('Cidade é obrigatória'),
    body('payment').notEmpty().withMessage('Forma de pagamento é obrigatória'),
  ],
  async (req, res) => {
  const {
    customer,
    customerEmail,
    items,
    subtotal,
    delivery,
    total,
    address,
    neighborhood,
    city,
    payment,
    notes,
    status,
    date,
  } = req.body;

  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  if (!customer || !customerEmail || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Dados do pedido incompletos." });
  }

  // only allow creating orders for own user (or manager)
  if (req.user.email !== customerEmail && req.user.role !== 'manager') {
    return res.status(403).json({ message: 'Ação não autorizada.' });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [orderResult] = await connection.query(
      "INSERT INTO orders (customer_name, customer_email, subtotal, delivery, total, address, neighborhood, city, payment, notes, status, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [customer, customerEmail, subtotal, delivery, total, address, neighborhood, city, payment, notes, status, date]
    );

    const orderId = orderResult.insertId;

    for (const item of items) {
      await connection.query(
        "INSERT INTO order_items (order_id, product_id, name, quantity, price) VALUES (?, ?, ?, ?, ?)",
        [orderId, item.id, item.name, item.quantity, item.price]
      );

      await connection.query(
        "UPDATE products SET stock = GREATEST(stock - ?, 0) WHERE id = ?",
        [item.quantity, item.id]
      );
    }

    await connection.commit();

    const [savedOrderRows] = await connection.query(
      "SELECT id, customer_name AS customer, customer_email AS customerEmail, subtotal, delivery, total, address, neighborhood, city, payment, notes, status, date FROM orders WHERE id = ?",
      [orderId]
    );

    const savedOrder = savedOrderRows[0];
    const [itemsRows] = await connection.query(
      "SELECT product_id AS productId, name, quantity, price FROM order_items WHERE order_id = ?",
      [orderId]
    );

    savedOrder.items = itemsRows;
    savedOrder.date = savedOrder.date instanceof Date ? savedOrder.date.toLocaleString("pt-BR") : savedOrder.date;
    res.status(201).json(savedOrder);
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Erro ao gravar pedido." });
  } finally {
    connection.release();
  }
});

app.get("/api/admin/overview", authMiddleware, async (req, res) => {
  if (req.user.role !== 'manager') {
    return res.status(403).json({ message: 'Acesso permitido somente ao gerente.' });
  }
  try {
    const [productCountRow] = await query("SELECT COUNT(*) AS count FROM products");
    const [orderCountRow] = await query("SELECT COUNT(*) AS count FROM orders");
    const [customerCountRow] = await query("SELECT COUNT(DISTINCT customer_email) AS count FROM orders");
    const [revenueRow] = await query("SELECT COALESCE(SUM(total), 0) AS revenue FROM orders");
    const recentOrders = await query(
      "SELECT id, customer_name AS customer, total, status FROM orders ORDER BY id DESC LIMIT 10"
    );

    res.json({
      productCount: productCountRow.count,
      orderCount: orderCountRow.count,
      customerCount: customerCountRow.count,
      revenue: Number(revenueRow.revenue),
      recentOrders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao buscar dados do admin." });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
