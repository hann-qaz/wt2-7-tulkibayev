const express = require('express')
const path = require('node:path')

const app = express()
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(express.urlencoded({ extended: false, limit: '10kb' }))
app.use(express.json({ limit: '10kb' }))
app.use(express.static(path.join(__dirname, 'public'), { index: false }))

module.exports = app
