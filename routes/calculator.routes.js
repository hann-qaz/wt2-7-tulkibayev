const router = require('express').Router()
const calculator = require('../controllers/calculator.controller')

router.get('/calculator', calculator.calculate)
router.post('/calculate', calculator.calculate)
router.get('/history', calculator.history)

module.exports = router
