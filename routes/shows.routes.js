const router = require('express').Router()
const shows = require('../controllers/shows.controller')
const loadItem = require('../middlewares/load-item')
const validate = require('../middlewares/validate')
const schema = require('../lib/show-schema')

router.get('/', shows.list)
router.get('/new', shows.form)
router.post('/', validate(schema), shows.create)
router.get('/:id', loadItem, shows.details)
router.get('/:id/edit', loadItem, shows.form)
router.post('/:id', loadItem, validate(schema), shows.update)
router.post('/:id/delete', loadItem, shows.remove)

module.exports = router
