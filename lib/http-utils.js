function sendHtml(res, status, html) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end(html)
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

function parseQuery(params) {
  return Object.fromEntries(params)
}

async function readBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > 10 * 1024) return null
    chunks.push(chunk)
  }

  const body = Buffer.concat(chunks).toString('utf8')
  return parseQuery(new URLSearchParams(body))
}

module.exports = { sendHtml, sendJson, parseQuery, readBody }
