const test = require('node:test')
const assert = require('node:assert/strict')
const { search } = require('../services/tvmaze.client')

test('TVMaze status codes, episode count and cache', async t => {
  process.env.TVMAZE_URL = 'https://example.org'
  const fetch = t.mock.method(global, 'fetch', async () => Response.json({
    name: 'Dark', genres: ['Drama'], _embedded: { episodes: [{}, {}] }
  }))
  await assert.rejects(search('  '), { status: 400 })
  assert.equal((await search('Dark')).episodeCount, 2)
  await search('dark')
  assert.equal(fetch.mock.callCount(), 1)
  for (const status of [404, 503, 200]) {
    fetch.mock.mockImplementation(async () => new Response('invalid', { status }))
    await assert.rejects(search('Other'), { status: status === 404 ? 404 : 502 })
  }
  fetch.mock.mockImplementation(async () => { throw new DOMException('', 'TimeoutError') })
  await assert.rejects(search('Other'), { status: 504 })
})
