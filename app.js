const express = require('express')
const path = require('node:path')

const app = express()
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(express.urlencoded({ extended: false, limit: '10kb' }))
app.use(express.json({ limit: '10kb' }))
app.use(express.static(path.join(__dirname, 'public'), { index: false }))

app.use('/', require('./routes/pages.routes'))
app.use('/shows', require('./routes/shows.routes'))
app.use('/', require('./routes/calculator.routes'))
app.use('/api', require('./routes/api.routes'))

module.exports = app
