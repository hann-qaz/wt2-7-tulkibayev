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
  if (Number(limit) > 100) throw Object.assign(new Error('Limit cannot exceed 100.'), { status: 400 })

  const matches = await shows.list(filters)
  if (api && req.query.page === undefined && req.query.limit === undefined) return res.json(matches)
  const start = (Number(page) - 1) * Number(limit)
  const items = matches.slice(start, start + Number(limit))
  if (req.baseUrl === '/api') return res.json(items)
  const link = number => '/shows?' + new URLSearchParams({ ...filters, limit, page: number })
  res.render('shows/list', {
    items, filters, options, limit, page: Number(page), link,
    count: matches.length, pages: Math.ceil(matches.length / Number(limit)),
    message: req.query.msg === 'deleted' ? messages.deleted : ''
  })
}

function details(req, res) {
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
  res.redirect(303, '/shows/' + item.id + '?msg=created')
}

async function update(req, res) {
  const item = await shows.update(req.item.id, req.validated)
  if (!item) throw Object.assign(new Error('Show not found'), { status: 404 })
  res.redirect(303, '/shows/' + item.id + '?msg=updated')
}

async function remove(req, res) {
  const removed = await shows.remove(req.item.id)
  if (!removed) throw Object.assign(new Error('Show not found'), { status: 404 })
  res.redirect(303, '/shows?msg=deleted')
}

module.exports = { list, details, form, create, update, remove }
