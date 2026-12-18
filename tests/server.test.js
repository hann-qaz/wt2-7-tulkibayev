const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { spawn } = require('node:child_process')
const { once } = require('node:events')

test('HTTP routes and JSON history in a temporary directory', async t => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'reeltime-'))
  const file = path.join(dir, 'history.json')
  let child
  let base
  let log = ''

  async function start() {
    child = spawn(process.execPath, [path.join(__dirname, '../server.js')], { env: { ...process.env, DATA_DIR: dir, PORT: '0' } })
    child.stdout.on('data', chunk => { log += chunk })
    const [message] = await once(child.stdout, 'data')
    base = message.toString().trim().split(' ').pop()
  }

  async function stop() {
    if (child && child.exitCode === null && child.signalCode === null) {
      child.kill()
      await once(child, 'exit')
    }
  }

  t.after(async () => {
    await stop()
    await fs.rm(dir, { recursive: true, force: true })
  })
  await fs.writeFile(path.join(dir, 'shows.json'), '[]')
  await start()

  async function request(route, status, method = 'GET', body) {
    const response = await fetch(base + route, { method, body })
    assert.equal(response.status, status, method + ' ' + route)
    return response
  }

  const query = 'episodes=10&episodeLength=45&hoursPerDay=2&startDate=2026-12-14'
  const api = '/api/calculate?' + query
  const history = '/api/history'

  await t.test('HTML, CSS and route errors', async () => {
    for (const route of ['/', '/about', '/history']) {
      const response = await request(route, 200)
      assert.match(response.headers.get('content-type'), /text\/html; charset=utf-8/)
      assert.match(await response.text(), /Tulkibayev Amirkhan.*250637/)
    }
    assert.match((await request('/style.css', 200)).headers.get('content-type'), /text\/css/)
    assert.match(await (await request('/missing', 404)).text(), /Page not found/)
    assert.ok((await (await request('/api/missing', 404)).json()).error)
    assert.equal((await request(history, 405, 'POST')).headers.get('allow'), 'GET, DELETE')
    assert.equal((await request('/calculate', 405)).headers.get('allow'), 'POST')
  })

  await t.test('invalid input, escaped form values and the exact byte limit', async () => {
    const response = await request('/api/calculate', 400)
    const data = await response.json()
    assert.equal(data.error, 'ValidationError')
    assert.equal(Object.keys(data.details).length, 4)
    const body = new URLSearchParams('episodes=0&episodeLength=45&hoursPerDay=<test>')
    const html = await (await request('/calculate', 400, 'POST', body)).text()
    assert.match(html, /value="45"/)
    assert.match(html, /&lt;test&gt;/)
    assert.doesNotMatch(html, /<test>/)
    await request('/calculate', 400, 'POST', 'x'.repeat(10240))
    await request('/calculate', 413, 'POST', 'é'.repeat(5121))
    for (const limit of ['', '0', '-1', '1.2', '101', 'abc']) {
      await request(history + '?limit=' + limit, 400)
    }
    assert.deepEqual(await (await request(history, 200)).json(), [])
  })

  await t.test('form and API save calculations that survive a restart', async () => {
    const html = await (await request('/calculate', 200, 'POST', new URLSearchParams(query))).text()
    assert.match(html, /2026-12-17/)
    const data = await (await request(api.replace('episodes=10', 'episodes=1'), 200)).json()
    assert.equal(data.result.totalWatchTime, '0:45')
    await stop()
    assert.match(log, /POST \/calculate 413 \d+\.\dms/)
    await start()
    const latest = await (await request(history + '?limit=1', 200)).json()
    assert.equal(latest.length, 1)
    assert.equal(latest[0].createdAt, data.calculatedAt)
    assert.equal(latest[0].input.episodes, 1)
  })

  await t.test('a saved show survives a server restart', async () => {
    const form = new URLSearchParams({
      title: 'Moon', year: '2009', type: 'movie', genres: 'Sci-Fi', status: 'plan'
    })
    const response = await fetch(base + '/shows', { method: 'POST', body: form, redirect: 'manual' })
    assert.equal(response.status, 303)
    const url = response.headers.get('location').split('?')[0]
    await stop()
    await start()
    const show = await (await request('/api' + url, 200)).json()
    assert.equal(show.title, 'Moon')
    assert.deepEqual(show.genres, ['Sci-Fi'])
  })

  await t.test('parallel writes, ordering, limits, CSV and deletion', async () => {
    await Promise.all(Array.from({ length: 22 }, () => request(api, 200)))
    const rows = await (await request(history + '?limit=100', 200)).json()
    assert.equal(rows.length, 24)
    assert.equal(new Set(rows.map(row => row.id)).size, 24)
    assert.equal((await (await request(history, 200)).json()).length, 20)
    const html = await (await request('/history', 200)).text()
    assert.equal(html.match(/<li>/g).length, 10)
    const csv = await request('/api/history.csv', 200)
    assert.match(csv.headers.get('content-type'), /text\/csv/)
    assert.equal(csv.headers.get('content-disposition'), 'attachment; filename="history.csv"')
    const lines = (await csv.text()).trim().split('\r\n')
    assert.equal(lines.length, 25)
    assert.ok(lines[1].startsWith(rows[0].id))
    assert.equal(await (await request(history, 204, 'DELETE')).text(), '')
    assert.deepEqual(await (await request(history, 200)).json(), [])
  })

  await t.test('damaged history is kept intact and the queue recovers', async () => {
    await fs.writeFile(file, '{broken')
    assert.deepEqual(await (await request(api, 500)).json(), { error: 'Internal server error' })
    assert.equal(await fs.readFile(file, 'utf8'), '{broken')
    await fs.writeFile(file, '[{"id":"1","createdAt":"today","input":{},"result":{}}]')
    await request(history, 500)
    await fs.writeFile(file, '[]')
    await request(api, 200)
  })
})
