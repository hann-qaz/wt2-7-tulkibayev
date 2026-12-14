function validate(raw) {
  const errors = {}
  const values = {}

  function checkNumber(field, label, min, max, step) {
    const text = String(raw[field] ?? '').trim()
    if (!text) {
      errors[field] = label + ' is required.'
      return
    }
    if (!/^(?:\d+\.?\d*|\.\d+)$/.test(text)) {
      errors[field] = label + ' must be a number.'
      return
    }

    const number = Number(text)
    if (number < min || number > max) {
      errors[field] = `${label} must be between ${min} and ${max}.`
    } else if (number % step !== 0) {
      errors[field] = step === 1 ? 'Use a whole number.' : 'Use 15-minute steps (0.25 hours).'
    } else {
      values[field] = number
    }
  }

  checkNumber('episodes', 'Episodes', 1, 10000, 1)
  checkNumber('episodeLength', 'Episode length', 1, 600, 1)
  checkNumber('hoursPerDay', 'Hours per day', 0.25, 24, 0.25)

  const date = raw.startDate
  if (!date) {
    errors.startDate = 'Start date is required.'
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith('0000') ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
    errors.startDate = 'Use a valid date in YYYY-MM-DD format.'
  } else {
    values.startDate = date
  }

  return { ok: Object.keys(errors).length === 0, values, errors }
}

module.exports = validate
