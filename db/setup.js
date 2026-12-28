const fs = require('node:fs/promises')
const { pool, transaction } = require('./pool')

transaction(async client => {
  for (const file of ['schema.sql', 'seed.sql']) {
    const sql = await fs.readFile(__dirname + '/' + file, 'utf8')
    await client.query(sql)
  }
}).catch(error => {
  console.error(error.message)
  process.exitCode = 1
}).finally(() => pool.end())
