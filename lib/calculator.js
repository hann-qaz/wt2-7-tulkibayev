function calculate({ episodes, episodeLength, hoursPerDay, startDate }) {
  const minutes = episodes * episodeLength
  const hours = Math.floor(minutes / 60)
  const totalWatchTime = `${hours}:${String(minutes % 60).padStart(2, '0')}`
  const daysNeeded = Math.ceil(minutes / (hoursPerDay * 60))

  const finish = new Date(startDate + 'T00:00:00Z')
  finish.setUTCDate(finish.getUTCDate() + daysNeeded - 1)
  const finishDate = finish.toISOString().split('T')[0]

  let category = 'long run'
  if (daysNeeded <= 2) category = 'weekend'
  else if (daysNeeded <= 7) category = 'week'

  return { totalWatchTime, daysNeeded, finishDate, category }
}

module.exports = calculate
