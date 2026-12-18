function validate(schema) {
  return (req, res, next) => {
    const errors = {}
    const values = {}

    for (const [name, rule] of Object.entries(schema)) {
      const raw = req.body?.[name]
      if (rule.type === 'list') {
        const items = Array.isArray(raw) ? raw : [raw ?? '']
        if (items.some(item => typeof item !== 'string')) {
          errors[name] = 'Use text for each genre.'
          continue
        }
        const names = items.flatMap(item => item.split(',')).map(s => s.trim()).filter(Boolean)
        values[name] = [...new Set(names)]
        if (values[name].length < rule.min) errors[name] = 'Enter at least one genre.'
        continue
      }

      if (raw != null && typeof raw !== 'string' &&
          !(typeof raw === 'number' && ['number', 'integer'].includes(rule.type))) {
        errors[name] = 'Enter a single value.'
        continue
      }
      const text = String(raw ?? '').trim()
      if (!text) {
        if (rule.required) errors[name] = 'This field is required.'
        values[name] = null
        continue
      }

      let value = text
      if (rule.type === 'number' || rule.type === 'integer') {
        value = Number(text)
        if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(text) || !Number.isFinite(value)) {
          errors[name] = 'Enter a number.'
        } else if (rule.type === 'integer' && !Number.isInteger(value)) {
          errors[name] = 'Enter a whole number.'
        }
      }
      if (rule.type === 'enum' && !rule.options.includes(text)) {
        errors[name] = 'Choose a value from the list.'
      }
      if (rule.type === 'date' && (!/^\d{4}-\d{2}-\d{2}$/.test(text) ||
          text.startsWith('0000') || !Number.isFinite(Date.parse(text)) ||
          new Date(text).toISOString().slice(0, 10) !== text)) {
        errors[name] = 'Enter a valid date.'
      }

      const size = rule.type === 'string' ? text.length : value
      if (!errors[name] && (size < rule.min || size > rule.max)) {
        errors[name] = rule.type === 'string' ? `Use ${rule.min} to ${rule.max} characters.` :
          `Enter a value from ${rule.min} to ${rule.max}.`
      }
      values[name] = value
    }

    if (Object.keys(errors).length) {
      const error = new Error('Check the highlighted fields.')
      error.status = 400
      error.details = errors
      return next(error)
    }
    req.validated = values
    next()
  }
}

module.exports = validate
