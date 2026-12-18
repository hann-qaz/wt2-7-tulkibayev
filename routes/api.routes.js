const router = require('express').Router()
const shows = require('../controllers/shows.controller')
const loadItem = require('../middlewares/load-item')

router.get('/shows', shows.list)
router.get('/shows/:id', loadItem, shows.details)

module.exports = router
