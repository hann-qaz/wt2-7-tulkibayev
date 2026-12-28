const repository = require('../models/shows.repository')

function create(values) {
  return repository.save(values)
}

function update(id, values) {
  return repository.save(values, id)
}

module.exports = { list: repository.list, find: repository.find, create, update, remove: repository.remove }
