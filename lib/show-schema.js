const schema = {
  title: { type: 'string', required: true, min: 1, max: 200 },
  type: { type: 'enum', required: true, options: ['movie', 'series'] },
  year: { type: 'integer', required: true, min: 1888, max: new Date().getFullYear() + 1 },
  genres: { type: 'list', required: true, min: 1 },
  status: { type: 'enum', required: true, options: ['plan', 'watching', 'done', 'dropped'] },
  rating: { type: 'number', min: 1, max: 10 }
}

module.exports = schema
