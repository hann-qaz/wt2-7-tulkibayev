const shows = require('../services/shows.service')

async function loadItem(req, res, next) {
  req.item = await shows.find(req.params.id)
  if (!req.item) return next(Object.assign(new Error('Show not found'), { status: 404 }))
  next()
}

module.exports = loadItem
