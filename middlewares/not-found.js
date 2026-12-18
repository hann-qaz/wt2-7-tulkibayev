const methods = {
  '/': 'GET',
  '/style.css': 'GET',
  '/calculate': 'POST',
  '/calculator': 'GET',
  '/about': 'GET',
  '/history': 'GET',
  '/api/calculate': 'GET',
  '/api/history': 'GET, DELETE',
  '/api/history.csv': 'GET'
}

function notFound(req, res, next) {
  const allowed = methods[req.path]
  if (allowed && !allowed.split(', ').includes(req.method)) {
    res.set('Allow', allowed)
    return next(Object.assign(new Error('Method not allowed'), { status: 405 }))
  }
  next(Object.assign(new Error('Page not found'), { status: 404 }))
}

module.exports = notFound
