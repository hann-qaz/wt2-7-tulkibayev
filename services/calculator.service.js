const calculate = require('../lib/calculator')
const storage = require('../models/history.repository')

async function run(input) {
  return storage.save(input, calculate(input))
}

async function csv() {
  const records = await storage.history()
  const header = 'id,episodes,episodeLength,hoursPerDay,startDate,totalWatchTime,daysNeeded,finishDate,category,createdAt'
  const rows = records.map(({ id, input, result, createdAt }) => {
    return [id, input.episodes, input.episodeLength, input.hoursPerDay, input.startDate,
      result.totalWatchTime, result.daysNeeded, result.finishDate, result.category, createdAt].join(',')
  })
  return [header, ...rows].join('\r\n') + '\r\n'
}

module.exports = { run, csv, history: storage.history, clear: storage.clear }
