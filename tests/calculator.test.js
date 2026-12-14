const test = require('node:test')
const assert = require('node:assert/strict')
const calculate = require('../lib/calculator')

function plan(episodes, episodeLength = 60, hoursPerDay = 1, startDate = '2026-12-14') {
  return calculate({ episodes, episodeLength, hoursPerDay, startDate })
}

test('10 episodes of 45 minutes take four evenings at two hours a day', () => {
  assert.deepEqual(plan(10, 45, 2), {
    totalWatchTime: '7:30', daysNeeded: 4, finishDate: '2026-12-17', category: 'week'
  })
})

test('a season of 24 short episodes takes nine hours and twelve minutes', () => {
  assert.deepEqual(plan(24, 23, 1), {
    totalWatchTime: '9:12', daysNeeded: 10, finishDate: '2026-12-23', category: 'long run'
  })
})

test('one short episode finishes on the start date', () => {
  assert.deepEqual(plan(1, 5), {
    totalWatchTime: '0:05', daysNeeded: 1, finishDate: '2026-12-14', category: 'weekend'
  })
})

test('two days still count as a weekend', () => {
  assert.equal(plan(2).category, 'weekend')
})

test('three days count as a week', () => {
  assert.equal(plan(3).category, 'week')
})

test('seven days still count as a week', () => {
  assert.equal(plan(7).category, 'week')
})

test('eight days count as a long run', () => {
  assert.equal(plan(8).category, 'long run')
})

test('a quarter hour per day and one extra minute require another day', () => {
  assert.equal(plan(1, 31, 0.25).daysNeeded, 3)
})

test('a show can end in the next month', () => {
  assert.equal(plan(3, 60, 1, '2026-04-29').finishDate, '2026-05-01')
})

test('February 29 is counted in a leap year', () => {
  assert.equal(plan(2, 60, 1, '2028-02-28').finishDate, '2028-02-29')
})

test('a show can end next year', () => {
  assert.equal(plan(2, 60, 1, '2026-12-31').finishDate, '2027-01-01')
})

test('total hours do not wrap after 24 hours', () => {
  assert.equal(plan(10000, 600, 24).totalWatchTime, '100000:00')
})
