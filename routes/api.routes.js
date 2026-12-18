const router = require('express').Router()
const shows = require('../controllers/shows.controller')
const loadItem = require('../middlewares/load-item')

router.get('/shows', shows.list)
router.get('/shows/:id', loadItem, shows.details)

const calculator = require('../controllers/calculator.controller')
router.get('/calculate', calculator.calculate)
router.get('/history', calculator.history)
router.delete('/history', calculator.clear)
router.get('/history.csv', calculator.csv)

module.exports = router
