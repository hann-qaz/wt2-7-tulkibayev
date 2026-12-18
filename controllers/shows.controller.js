const shows = require('../services/shows.service')
const schema = require('../lib/show-schema')

const messages = {
  created: 'Show created.',
  updated: 'Show updated.',
  deleted: 'Show deleted.'
}

async function list(req, res) {
  const items = await shows.list()
  if (req.baseUrl === '/api') return res.json(items)
  res.render('shows/list', { items, message: req.query.msg === 'deleted' ? messages.deleted : '' })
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
