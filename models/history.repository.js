const { pool } = require('../db/pool')

async function save(input, result) {
  const { rows } = await pool.query(
    'INSERT INTO calculations (input, result) VALUES ($1, $2) RETURNING id, input, result, created_at AS "createdAt"',
    [input, result])
  return rows[0]
}

async function history() {
  const { rows } = await pool.query(
    'SELECT id, input, result, created_at AS "createdAt" FROM calculations ORDER BY created_at DESC')
  return rows
}

async function clear() {
  await pool.query('DELETE FROM calculations')
}

module.exports = { save, history, clear }
