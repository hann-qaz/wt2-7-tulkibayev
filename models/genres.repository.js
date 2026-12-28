async function replace(client, id, names) {
  await client.query('DELETE FROM show_genres WHERE show_id = $1', [id])
  await client.query(`
    INSERT INTO genres (name)
    SELECT unnest($1::text[]) ORDER BY 1
    ON CONFLICT (name) DO NOTHING`, [names])
  await client.query(`
    INSERT INTO show_genres (show_id, genre_id)
    SELECT $1, id FROM genres WHERE name = ANY($2::text[])`, [id, names])
}

module.exports = { replace }
