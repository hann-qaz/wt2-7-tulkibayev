const http = require('node:http')
const fs = require('node:fs/promises')
const path = require('node:path')
const { sendHtml, sendJson, readBody, parseQuery } = require('./lib/http-utils')
const calculate = require('./lib/calculator')
const validate = require('./lib/validate')
const pages = require('./lib/pages')
const storage = require('./lib/storage')

const port = process.env.PORT || 3000
const routes = new Map()

async function handleCalculation(res, raw, isApi) {
  const { ok, values, errors } = validate(raw)
  if (!ok) {
    if (isApi) return sendJson(res, 400, { error: 'ValidationError', details: errors })
    return sendHtml(res, 400, await pages.form(raw, errors))
  }

  const result = calculate(values)
  const record = await storage.save(values, result)
  if (isApi) {
    return sendJson(res, 200, { input: values, result, calculatedAt: record.createdAt })
  }
  sendHtml(res, 200, pages.result(values, result))
}

routes.set('GET /', async (req, res) => {
  sendHtml(res, 200, await pages.form())
})

routes.set('GET /style.css', async (req, res) => {
  const css = await fs.readFile(path.join(__dirname, 'public/style.css'))
  res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' })
  res.end(css)
})

routes.set('POST /calculate', async (req, res) => {
  const raw = await readBody(req)
  if (raw === null) {
    res.setHeader('Connection', 'close')
    return sendHtml(res, 413, pages.error(413, 'The request exceeds 10 KB.'))
  }
  await handleCalculation(res, raw, false)
})

routes.set('GET /api/calculate', async (req, res, url) => {
  await handleCalculation(res, parseQuery(url.searchParams), true)
})

routes.set('GET /api/history', async (req, res, url) => {
  const limit = url.searchParams.get('limit') ?? '20'
  if (!/^\d+$/.test(limit) || Number(limit) < 1 || Number(limit) > 100) {
    return sendJson(res, 400, {
      error: 'ValidationError', details: { limit: 'Use an integer from 1 to 100.' }
    })
  }
  sendJson(res, 200, (await storage.history()).slice(0, Number(limit)))
})

routes.set('DELETE /api/history', async (req, res) => {
  await storage.clear()
  res.writeHead(204)
  res.end()
})

routes.set('GET /history', async (req, res) => {
  const records = await storage.history()
  sendHtml(res, 200, pages.history(records.slice(0, 10)))
})

routes.set('GET /api/history.csv', async (req, res) => {
  const records = await storage.history()
  const header = 'id,episodes,episodeLength,hoursPerDay,startDate,totalWatchTime,daysNeeded,finishDate,category,createdAt'
  const rows = records.map(({ id, input, result, createdAt }) => {
    return [id, input.episodes, input.episodeLength, input.hoursPerDay, input.startDate,
      result.totalWatchTime, result.daysNeeded, result.finishDate, result.category, createdAt].join(',')
  })

  res.writeHead(200, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="history.csv"'
  })
  res.end([header, ...rows].join('\r\n') + '\r\n')
})

routes.set('GET /about', (req, res) => {
  sendHtml(res, 200, pages.about())
})

const server = http.createServer(async (req, res) => {
  const start = performance.now()
  let pathname = '/'
  res.on('finish', () => {
    const time = (performance.now() - start).toFixed(1)
    console.log(`${new Date().toISOString()} ${req.method} ${pathname} ${res.statusCode} ${time}ms`)
  })

  function fail(status, message) {
    if (pathname.startsWith('/api/')) return sendJson(res, status, { error: message })
    sendHtml(res, status, pages.error(status, message))
  }

  try {
    const url = new URL(req.url, 'http://localhost')
    pathname = url.pathname
    const handler = routes.get(`${req.method} ${pathname}`)
    if (handler) return await handler(req, res, url)

    const allowed = []
    for (const key of routes.keys()) {
      const [method, route] = key.split(' ')
      if (route === pathname) allowed.push(method)
    }
    if (!allowed.length) return fail(404, 'Page not found')
    res.setHeader('Allow', allowed.join(', '))
    fail(405, 'Method not allowed')
  } catch (error) {
    if (error.code === 'ERR_INVALID_URL') return fail(400, 'Invalid URL')
    console.error(error.message)
    fail(500, 'Internal server error')
  }
})

if (require.main === module) {
  server.listen(port, () => console.log(`Listening on http://localhost:${server.address().port}`))
}

module.exports = server
