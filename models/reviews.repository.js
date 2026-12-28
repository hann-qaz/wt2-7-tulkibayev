const { pool } = require('../db/pool')

async function create(id, review) {
  const { rows } = await pool.query(`
    INSERT INTO reviews (show_id, author, score, text)
    VALUES ($1, $2, $3, $4) RETURNING *`,
    [id, review.author, review.score, review.text])
  return rows[0]
}

async function report(from, to) {
  const { rows } = await pool.query(`
    SELECT s.id, s.title, count(r.id)::int AS reviews,
           round(avg(r.score), 2)::float AS average
    FROM shows s JOIN reviews r ON r.show_id = s.id
    WHERE ($1::date IS NULL OR r.created_at >= $1::date)
      AND ($2::date IS NULL OR r.created_at < $2::date + 1)
    GROUP BY s.id, s.title
    ORDER BY average DESC, s.title`, [from, to])
  return rows
}

module.exports = { create, report }
