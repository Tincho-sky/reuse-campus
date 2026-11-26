require('dotenv').config();
const { Pool, types } = require('pg');

// Los bigint de PostgreSQL llegan como texto; los convertimos a número
types.setTypeParser(20, (valor) => parseInt(valor, 10));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Ejecuta varias consultas como una sola unidad: todo o nada
pool.transaccion = async function (fn) {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const resultado = await fn(client);
    await client.query('commit');
    return resultado;
  } catch (err) {
    await client.query('rollback');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = pool;