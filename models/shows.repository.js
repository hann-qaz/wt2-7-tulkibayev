const { pool, transaction } = require('../db/pool')
const genres = require('./genres.repository')

const fields = `s.id, s.title, s.type, s.year, s.status, s.rating,
  s.created_at AS "createdAt", s.updated_at AS "updatedAt"`
const joins = `FROM shows s
  JOIN show_genres sg ON sg.show_id = s.id
  JOIN genres g ON g.id = sg.genre_id`

async function find(id, client = pool) {
  const { rows } = await client.query(`
    SELECT ${fields}, array_agg(DISTINCT g.name ORDER BY g.name) AS genres,
      COALESCE(jsonb_agg(DISTINCT to_jsonb(r)) FILTER (WHERE r.id IS NOT NULL), '[]') AS reviews
    ${joins}
    LEFT JOIN reviews r ON r.show_id = s.id
    WHERE s.id = $1 GROUP BY s.id`, [id])
  return rows[0]
}

async function list({ q, type, status, sort, order }, page, limit) {
  const column = { title: 's.title', year: 's.year', rating: 's.rating' }[sort]
  const direction = order === 'desc' ? 'DESC' : 'ASC'
  const params = [q.trim(), type, status]
  const filter = `${joins}
    WHERE ($2 = '' OR s.type = $2) AND ($3 = '' OR s.status = $3)
    GROUP BY s.id
    HAVING strpos(lower(s.title), lower($1)) > 0
      OR bool_or(strpos(lower(g.name), lower($1)) > 0)`
  const count = await pool.query(`SELECT count(*) FROM (SELECT s.id ${filter}) matches`, params)
  const { rows } = await pool.query(`
    SELECT ${fields}, array_agg(g.name ORDER BY g.name) AS genres
    ${filter}
    ORDER BY ${column} ${direction} NULLS LAST, s.id LIMIT $4 OFFSET $5`,
    [...params, limit, (page - 1) * limit])
  return { data: rows, meta: { page, limit, total: Number(count.rows[0].count) } }
}

function save(show, id) {
  return transaction(async client => {
    const values = [show.title, show.type, show.year, show.status, show.rating]
    const result = id
      ? await client.query(`
          UPDATE shows SET title=$1, type=$2, year=$3, status=$4, rating=$5, updated_at=now()
          WHERE id=$6 RETURNING id`, [...values, id])
      : await client.query(`
          INSERT INTO shows (title, type, year, status, rating)
          VALUES ($1,$2,$3,$4,$5) RETURNING id`, values)
    if (!result.rowCount) return null
    const showId = result.rows[0].id
    await genres.replace(client, showId, show.genres)
    return find(showId, client)
  })
}

async function remove(id) {
  const result = await pool.query('DELETE FROM shows WHERE id=$1', [id])
  return result.rowCount > 0
}

module.exports = { list, find, save, remove }
