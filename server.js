const { pool } = require('./db/pool')
const app = require('./app')

const server = app.listen(process.env.PORT || 3000, () => {
  console.log(`Listening on http://localhost:${server.address().port}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => pool.end()))
}
