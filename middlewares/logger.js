function logger(req, res, next) {
  const start = performance.now()
  res.on('finish', () => {
    const time = (performance.now() - start).toFixed(1)
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${time}ms`)
  })
  next()
}

module.exports = logger
