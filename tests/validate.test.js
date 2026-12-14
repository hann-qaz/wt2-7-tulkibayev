const test = require('node:test')
const assert = require('node:assert/strict')
const validate = require('../lib/validate')

const form = { episodes: '10', episodeLength: '45', hoursPerDay: '1.25', startDate: '2028-02-29' }

test('convert valid fields to numbers and keep the date', () => {
  assert.deepEqual(validate(form).values, {
    episodes: 10, episodeLength: 45, hoursPerDay: 1.25, startDate: '2028-02-29'
  })
})

test('all four errors are reported together', () => {
  const result = validate({ episodes: ' ', episodeLength: '1.5', hoursPerDay: '1.2', startDate: '2026-02-29' })
  assert.equal(result.ok, false)
  assert.deepEqual(Object.keys(result.errors), Object.keys(form))
  assert.equal(Object.keys(validate({}).errors).length, 4)
})

test('accept the lower and upper limits', () => {
  assert.ok(validate({ ...form, episodes: '1', episodeLength: '1', hoursPerDay: '0.25' }).ok)
  assert.ok(validate({ ...form, episodes: '10000', episodeLength: '600', hoursPerDay: '24' }).ok)
})

test('reject invalid numbers and dates', () => {
  for (const episodes of ['0', '10001', '1.5', '4abc', '0x10']) {
    assert.ok(validate({ ...form, episodes }).errors.episodes)
  }
  assert.ok(validate({ ...form, episodeLength: '601' }).errors.episodeLength)
  assert.ok(validate({ ...form, hoursPerDay: '24.25' }).errors.hoursPerDay)
  for (const startDate of ['2026-04-31', '2026-13-01', '0000-01-01', 'abc']) {
    assert.ok(validate({ ...form, startDate }).errors.startDate)
  }
})
