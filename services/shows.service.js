const { randomUUID } = require('node:crypto')
const repository = require('../models/shows.repository')

function normalize(title) {
  return title.toLowerCase().trim().replace(/\s+/g, ' ')
}

function checkDuplicate(shows, values, id) {
  const duplicate = shows.some(show =>
    show.id !== id && show.type === values.type && show.year === values.year &&
    normalize(show.title) === normalize(values.title))
  if (duplicate) {
    const error = new Error('A show with this title, type and year is already on your list.')
    error.code = 'DUPLICATE_SHOW'
    throw error
  }
}

function create(values) {
  return repository.change(shows => {
    checkDuplicate(shows, values)
    const now = new Date().toISOString()
    const show = { id: randomUUID(), ...values, createdAt: now, updatedAt: now }
    shows.push(show)
    return show
  })
}

function update(id, values) {
  return repository.change(shows => {
    const show = shows.find(item => item.id === id)
    if (!show) return null
    checkDuplicate(shows, values, id)
    Object.assign(show, values, { updatedAt: new Date().toISOString() })
    return show
  })
}

function remove(id) {
  return repository.change(shows => {
    const index = shows.findIndex(show => show.id === id)
    if (index < 0) return false
    shows.splice(index, 1)
    return true
  })
}

async function list(filters) {
  const { q, type, status, sort, order } = filters
  const shows = await repository.all()
  const search = q.trim().toLowerCase()
  const matches = shows.filter(show =>
    (!type || type === show.type) && (!status || status === show.status) &&
    [show.title, ...show.genres].some(text => text.toLowerCase().includes(search)))

  return matches.sort((a, b) => {
    if (a[sort] == null || b[sort] == null) {
      return Number(a[sort] == null) - Number(b[sort] == null)
    }
    const difference = sort === 'title' ? a.title.localeCompare(b.title, 'en') : a[sort] - b[sort]
    return order === 'desc' ? -difference : difference
  })
}

module.exports = { list, find: repository.find, create, update, remove }
