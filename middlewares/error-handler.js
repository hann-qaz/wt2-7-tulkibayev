const logger = require('./logger')
const schema = require('../lib/show-schema')

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)
  if (err.type) logger(req, res, () => {})
  const conflict = err.constraint === 'unique_show'
  const deleting = req.method === 'DELETE' || req.path.endsWith('/delete')
  const errors = {
    '23505': [409, conflict ? 'This show is already on your list.' : 'This entry already exists.'],
    '23503': deleting ? [409, 'This show has reviews.'] : [400, 'Unknown reference.'],
    '23001': [409, 'This show has reviews.'],
    '23514': [400, 'Value outside the allowed range.'],
    '22P02': [400, 'Invalid id.']
  }
  if (errors[err.code]) {
    console.error(err.message)
    const [status, message] = errors[err.code]
    err = { status, message }
  }
  if (err.type === 'entity.parse.failed') err = { status: 400, message: 'Invalid JSON' }
  const status = conflict ? 409 : err.status || 500
  const message = status === 500 ? 'Internal server error' : err.message
  if (status === 500) console.error(err.stack)
  res.status(status)

  if (req.originalUrl.startsWith('/api/')) {
    if (err.details) return res.json({ error: 'ValidationError', details: err.details })
    if (status === 404) return res.json({ error: 'NotFound', message })
    return res.json({ error: message })
  }
  if (err.calculator) {
    const raw = req.method === 'GET' ? req.query : req.body || {}
    return res.render('calculator', { raw, errors: err.details })
  }
  if (conflict || err.details) {
    const errors = conflict ? { title: message } : err.details
    return res.render('shows/form', { schema, id: req.item?.id, values: req.body || {}, errors })
  }
  res.render('error', { status, message })
}

module.exports = errorHandler
