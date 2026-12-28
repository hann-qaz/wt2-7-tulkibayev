const fs = require('node:fs/promises')
const schema = 'test_' + process.pid
process.env.PGOPTIONS = '-c search_path=' + schema
const { pool } = require('../db/pool')

async function setup() {
  await pool.query('CREATE SCHEMA ' + schema)
  await pool.query(await fs.readFile(__dirname + '/../db/schema.sql', 'utf8'))
}

async function close() {
  await pool.query('DROP SCHEMA ' + schema + ' CASCADE')
  await pool.end()
}

module.exports = { pool, setup, close }
