const reviews = require('../models/reviews.repository')

const schema = {
  author: { type: 'string', required: true, min: 1, max: 80 },
  score: { type: 'integer', required: true, min: 1, max: 10 },
  text: { type: 'string', required: true, min: 1, max: 2000 }
}

async function create(req, res) {
  res.status(201).json(await reviews.create(req.item.id, req.validated))
}

function validDate(value) {
  return value === undefined || (typeof value === 'string' &&
    /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) && !value.startsWith('0000') &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value))
}

async function report(req, res) {
  const { from, to } = req.query
  if (!validDate(from) || !validDate(to) || from > to) {
    return res.status(400).json({ error: 'Invalid date range' })
  }
  res.json(await reviews.report(from, to))
}

module.exports = { schema, create, report }
