const tvmaze = require('../services/tvmaze.client')
const shows = require('../services/shows.service')
const schema = require('../lib/show-schema')

const messages = {
  created: 'Show created.',
  updated: 'Show updated.',
  deleted: 'Show deleted.'
}

async function list(req, res) {
  const { q = '', type = '', status = '', sort = 'title', order = 'asc' } = req.query
  const filters = { q, type, status, sort, order }
  const options = {
    type: ['', ...schema.type.options],
    status: ['', ...schema.status.options],
    sort: ['title', 'year', 'rating'],
    order: ['asc', 'desc']
  }
  if (typeof q !== 'string' || Object.keys(options).some(key => !options[key].includes(filters[key]))) {
    throw Object.assign(new Error('Invalid search, filter or sort value.'), { status: 400 })
  }
  const api = req.baseUrl === '/api'
  const { page = '1', limit = '6' } = req.query
  for (const value of [page, limit]) {
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
      throw Object.assign(new Error('Use positive integers for page and limit.'), { status: 400 })
    }
  }
  if (Number(limit) > 50) throw Object.assign(new Error('Limit cannot exceed 50.'), { status: 400 })

  const result = await shows.list(filters, Number(page), Number(limit))
  if (api) return res.json(result)
  const items = result.data
  const link = number => '/shows?' + new URLSearchParams({ ...filters, limit, page: number })
  res.render('shows/list', {
    items, filters, options, limit, page: Number(page), link,
    count: result.meta.total, pages: Math.ceil(result.meta.total / Number(limit)),
    message: req.query.msg === 'deleted' ? messages.deleted : ''
  })
}

async function details(req, res) {
  if (req.query.include === 'external') {
    req.item.external = await tvmaze.search(req.item.title)
  }
  if (req.baseUrl === '/api') return res.json(req.item)
  const msg = req.query.msg
  const message = msg === 'created' || msg === 'updated' ? messages[msg] : ''
  res.render('shows/show', { show: req.item, message })
}

function form(req, res) {
  res.render('shows/form', { schema, id: req.item?.id, values: req.item || {}, errors: {} })
}

async function create(req, res) {
  const item = await shows.create(req.validated)
  if (req.baseUrl === '/api') return res.location('/api/shows/' + item.id).status(201).json(item)
  res.redirect(303, '/shows/' + item.id + '?msg=created')
}

async function update(req, res) {
  const item = await shows.update(req.item.id, req.validated)
  if (!item) throw Object.assign(new Error('Show not found'), { status: 404 })
  if (req.baseUrl === '/api') return res.json(item)
  res.redirect(303, '/shows/' + item.id + '?msg=updated')
}

async function remove(req, res) {
  const removed = await shows.remove(req.item.id)
  if (!removed) throw Object.assign(new Error('Show not found'), { status: 404 })
  if (req.baseUrl === '/api') return res.status(204).end()
  res.redirect(303, '/shows?msg=deleted')
}

module.exports = { list, details, form, create, update, remove }
