require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'mercado_saas';
const DB_PORT = process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306;

const MANAGER_EMAIL = process.env.MANAGER_EMAIL || 'gerente@mercado.com';
const MANAGER_PASSWORD = process.env.MANAGER_PASSWORD || '123456';
const MANAGER_NAME = process.env.MANAGER_NAME || 'Gerente';

async function run() {
  const pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    port: DB_PORT,
    waitForConnections: true,
    connectionLimit: 5,
  });

  const hashed = await bcrypt.hash(MANAGER_PASSWORD, 10);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.query('SELECT id FROM users WHERE email = ?', [MANAGER_EMAIL]);
    if (rows.length > 0) {
      const userId = rows[0].id;
      await connection.query('UPDATE users SET name = ?, password = ?, role = ? WHERE id = ?', [MANAGER_NAME, hashed, 'manager', userId]);
      console.log(`Usuário existente atualizado para manager: ${MANAGER_EMAIL}`);
    } else {
      await connection.query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [MANAGER_NAME, MANAGER_EMAIL, hashed, 'manager']);
      console.log(`Usuário manager criado: ${MANAGER_EMAIL}`);
    }

    await connection.commit();
  } catch (err) {
    await connection.rollback();
    console.error('Erro ao criar/atualizar manager:', err);
    process.exit(1);
  } finally {
    connection.release();
    await pool.end();
  }
}

run();
