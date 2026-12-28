const { test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert/strict')
const db = require('./database')
const shows = require('../services/shows.service')
const request = require('supertest')
const express = require('express')
const validate = require('../middlewares/validate')

let client
const movie = { title: 'The Martian', type: 'movie', year: 2015, genres: ['Drama', 'Sci-Fi'], status: 'done', rating: 8 }
const initial = [
  { ...movie, id: 'one' },
  { ...movie, id: 'two', title: 'Dune', rating: 9, year: 2021 },
  { ...movie, id: 'three', title: 'Dark', type: 'series', status: 'watching', year: 2017, rating: null }
]

before(async () => {
  await db.setup()
  client = request(require('../app'))
})

beforeEach(async () => {
  await db.pool.query('TRUNCATE reviews, show_genres, genres, shows')
  for (const show of initial) show.id = (await shows.create(show)).id
})
after(db.close)

test('list JSON is sorted by title', async () => {
  const { body } = await client.get('/api/shows').expect(200)
  assert.deepEqual(body.data.map(item => item.title), ['Dark', 'Dune', 'The Martian'])
})

test('search by title and genre ignores case', async () => {
  const result = await client.get('/api/shows?q=MART').expect(200)
  assert.equal(result.body.data[0].title, 'The Martian')
  const genres = await client.get('/api/shows?q=sci-fi').expect(200)
  assert.equal(genres.body.data.length, 3)
})

test('combine type and status filters with year order', async () => {
  const { body } = await client.get('/api/shows?type=movie&status=done&sort=year&order=desc').expect(200)
  assert.deepEqual(body.data.map(item => item.year), [2021, 2015])
})

test('unrated shows come last', async () => {
  const { body } = await client.get('/api/shows?sort=rating&order=desc').expect(200)
  assert.deepEqual(body.data.map(item => item.rating), [9, 8, null])
})

test('invalid filters and pagination return 400 on both interfaces', async () => {
  for (const query of ['sort=id', 'order=up', 'status=x', 'type=film', 'page=0', 'limit=101', 'page=2.5', 'q=a&q=b']) {
    await client.get('/api/shows?' + query).expect(400).expect('Content-Type', /json/)
    await client.get('/shows?' + query).expect(400).expect('Content-Type', /html/)
  }
})

test('pagination keeps filters and uses the correct offset', async () => {
  const query = '?q=Drama&sort=year&order=asc&limit=1&page=2'
  const { body } = await client.get('/api/shows' + query).expect(200)
  assert.deepEqual(body.data.map(item => item.title), ['Dark'])
  const page = await client.get('/shows' + query).expect(200)
  assert.match(page.text, /q=Drama.*limit=1.*page=3/)
  assert.match(page.text, /Previous/)
})

test('show by id returns one JSON object', async () => {
  const { body } = await client.get('/api/shows/' + initial[0].id).expect(200)
  assert.deepEqual(body.reviews, [])
  assert.equal(body.id, initial[0].id)
})

test('missing id returns 404 on every route', async () => {
  const { body } = await client.get('/api/shows/00000000-0000-0000-0000-000000000000').expect(404)
  assert.deepEqual(body, { error: 'NotFound', message: 'Show not found' })
  await client.get('/shows/x').expect(404)
  await client.get('/shows/x/edit').expect(404)
  await client.post('/shows/x').expect(404)
  await client.post('/shows/x/delete').expect(404)
})

test('create, view, edit and delete through HTML forms', async () => {
  await client.get('/shows/new').expect(200)
  const data = { ...movie, title: 'Moon', genres: 'Drama, Mystery', rating: '' }
  const created = await client.post('/shows').type('form').send(data).expect(303)
  const location = created.headers.location
  assert.match(location, /^\/shows\/[a-f0-9-]{36}\?msg=created$/)
  await client.get(location).expect(200).expect(/Show created/)
  const url = location.split('?')[0]
  const first = (await client.get('/api' + url).expect(200)).body
  assert.deepEqual(first.genres, ['Drama', 'Mystery'])
  assert.equal(first.rating, null)
  await client.get(url + '/edit').expect(200).expect(/value="Moon"/)
  await client.post(url).type('form').send({ ...data, rating: 8.5 }).expect(303).expect('Location', url + '?msg=updated')
  const saved = (await client.get('/api' + url)).body
  assert.equal(saved.rating, 8.5)
  assert.equal(saved.createdAt, first.createdAt)
  assert.ok(saved.updatedAt >= saved.createdAt)
  await client.post(url + '/delete').expect(303).expect('Location', '/shows?msg=deleted')
  await client.get(url).expect(404)
})

test('create and edit return every field error and retain input', async () => {
  for (const url of ['/shows', '/shows/' + initial[0].id]) {
    const { text } = await client.post(url).type('form').send({ title: 'Moon', year: 1850, rating: 11 }).expect(400)
    assert.match(text, /value="Moon"/)
    assert.equal(text.match(/<small>/g).length, 5)
  }
})

test('reject invalid types, fractional years and blank genres', async () => {
  await client.post('/shows').send({ ...movie, type: 'cartoon', genres: [' '], year: 2000.5, status: 'x' })
    .expect(400).expect(/whole number/).expect(/at least one genre/)
  await client.post('/shows').send({ ...movie, title: ' ', rating: 'NaN' }).expect(400)
})

test('duplicate detection ignores spacing and case, including on edit', async () => {
  for (const url of ['/shows', '/shows/' + initial[1].id]) {
    await client.post(url).send({ ...movie, title: '  the   MARTIAN ' }).expect(409).expect(/already on your list/)
  }
  await client.post('/shows/' + initial[0].id).send(movie).expect(303)
  await client.post('/shows').send({ ...movie, year: 2020 }).expect(303)
})

test('concurrent duplicate posts only create one record', async () => {
  const responses = await Promise.all([1, 2].map(() => client.post('/shows').send({ ...movie, title: 'Alien' })))
  assert.deepEqual(responses.map(r => r.status).sort(), [303, 409])
})

test('script tags are printed as text on each page', async () => {
  const title = '<script>alert(1)</script>'
  const created = await client.post('/shows').send({ ...movie, title }).expect(303)
  const url = created.headers.location.split('?')[0]
  for (const route of ['/shows', url, url + '/edit']) {
    const { text } = await client.get(route).expect(200)
    assert.ok(!text.includes(title))
    assert.ok(text.includes('&lt;script&gt;alert(1)&lt;/script&gt;'))
  }
})

test('a failed genre insert rolls back the show and its old links', async () => {
  const url = '/api/shows/' + initial[0].id
  const bad = { ...movie, title: 'Moon', genres: ['x'.repeat(81)] }
  await client.put(url).send(bad).expect(400)
  await client.post('/api/shows').send(bad).expect(400)
  const { body } = await client.get(url).expect(200)
  assert.equal(body.title, movie.title)
  assert.deepEqual(body.genres, movie.genres)
  assert.equal((await client.get('/api/shows?q=Moon')).body.meta.total, 0)
})

test('reviews appear in details and protect a show from deletion', async () => {
  const url = '/api/shows/' + initial[0].id
  const review = { author: 'Mira', text: 'Good story', score: 8 }
  await client.post(url + '/reviews').send(review).expect(201)
  await client.post(url + '/reviews').send(review).expect(409)
  assert.equal((await client.get(url)).body.reviews.length, 1)
  await client.delete(url).expect(409)
  assert.equal((await client.get('/api/reports/ratings')).body[0].average, 8)
  await client.get('/api/reports/ratings?from=2026-02-30').expect(400)
})

test('date schema rejects an impossible date and accepts a leap day', async () => {
  const app = express()
  app.use(express.json())
  app.post('/api/date', validate({ date: { type: 'date', required: true } }), (req, res) => res.json(req.validated))
  app.use(require('../middlewares/error-handler'))
  await request(app).post('/api/date').send({ date: '2026-02-29' }).expect(400)
  await request(app).post('/api/date').send({ date: '2028-02-29' }).expect(200, { date: '2028-02-29' })
})
