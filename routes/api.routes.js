const router = require('express').Router()
const shows = require('../controllers/shows.controller')
const loadItem = require('../middlewares/load-item')

const validate = require('../middlewares/validate')
const schema = require('../lib/show-schema')
const reviews = require('../controllers/reviews.controller')
const tvmaze = require('../services/tvmaze.client')

router.post('/shows', validate(schema), shows.create)
router.put('/shows/:id', loadItem, validate(schema), shows.update)
router.delete('/shows/:id', loadItem, shows.remove)
router.get('/shows/:id/reviews', loadItem, (req, res) => res.json(req.item.reviews))
router.post('/shows/:id/reviews', loadItem, validate(reviews.schema), reviews.create)
router.get('/reports/ratings', reviews.report)
router.get('/external/tvmaze', async (req, res) => res.json(await tvmaze.search(req.query.q)))
router.get('/shows', shows.list)
router.get('/shows/:id', loadItem, shows.details)

const calculator = require('../controllers/calculator.controller')
router.get('/calculate', calculator.calculate)
router.get('/history', calculator.history)
router.delete('/history', calculator.clear)
router.get('/history.csv', calculator.csv)

module.exports = router
