const validate = require('../lib/validate')
const calculator = require('../services/calculator.service')

async function calculate(req, res) {
  const api = req.baseUrl === '/api'
  const raw = req.method === 'GET' ? req.query : req.body || {}
  if (!api && req.method === 'GET' && !Object.keys(raw).length) {
    return res.render('calculator', { raw, errors: {} })
  }

  const { ok, errors, values } = validate(raw)
  if (!ok) {
    const error = new Error('Invalid calculator input.')
    error.status = 400
    error.details = errors
    error.calculator = true
    throw error
  }
  const { input, result, createdAt } = await calculator.run(values)
  if (api) return res.json({ input, result, calculatedAt: createdAt })
  res.render('result', { input, result })
}

async function history(req, res) {
  const api = req.baseUrl === '/api'
  const limit = api ? (req.query.limit ?? '20') : '10'
  if (typeof limit !== 'string' || !/^\d+$/.test(limit) || limit < 1 || limit > 100) {
    const error = new Error('Invalid limit.')
    error.status = 400
    error.details = { limit: 'Use an integer from 1 to 100.' }
    throw error
  }
  const records = (await calculator.history()).slice(0, Number(limit))
  if (api) return res.json(records)
  res.render('history', { records })
}

async function clear(req, res) {
  await calculator.clear()
  res.status(204).end()
}

async function csv(req, res) {
  const text = await calculator.csv()
  res.set('Content-Disposition', 'attachment; filename="history.csv"')
  res.type('text/csv').send(text)
}

module.exports = { calculate, history, clear, csv }
