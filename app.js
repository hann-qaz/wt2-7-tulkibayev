const express = require('express')
const path = require('node:path')
const logger = require('./middlewares/logger')

const app = express()
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(express.urlencoded({ extended: false, limit: '10kb', type: ['application/x-www-form-urlencoded', 'text/plain'] }))
app.use(express.json({ limit: '10kb' }))
app.use(express.static(path.join(__dirname, 'public')))
app.use(logger)

app.use('/', require('./routes/pages.routes'))
app.use('/shows', require('./routes/shows.routes'))
app.use('/', require('./routes/calculator.routes'))
app.use('/api', require('./routes/api.routes'))

app.use(require('./middlewares/not-found'))
app.use(require('./middlewares/error-handler'))

module.exports = app
