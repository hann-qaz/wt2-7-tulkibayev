const cache = new Map()

function fail(status, message) {
  throw Object.assign(new Error(message), { status })
}

async function search(q) {
  if (typeof q !== 'string' || !q.trim() || q.trim().length > 200) {
    fail(400, 'Enter a title of up to 200 characters')
  }
  const key = q.trim().toLowerCase()
  const saved = cache.get(key)
  if (saved && saved.expires > Date.now()) return saved.data

  try {
    const url = new URL('/singlesearch/shows', process.env.TVMAZE_URL)
    url.searchParams.set('q', q.trim())
    url.searchParams.set('embed', 'episodes')
    console.log('Request to TVMaze')
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (response.status === 404) fail(404, 'Series not found')
    if (!response.ok) fail(502, 'TVMaze request failed')
    const show = await response.json()
    if (!show) fail(404, 'Series not found')
    if (!show.name || !Array.isArray(show.genres) || !Array.isArray(show._embedded?.episodes)) {
      fail(502, 'Invalid TVMaze response')
    }
    const data = {
      title: show.name,
      poster: show.image?.medium ?? null,
      premiereYear: show.premiered ? Number(show.premiered.slice(0, 4)) : null,
      genres: show.genres,
      episodeCount: show._embedded.episodes.length
    }
    cache.set(key, { data, expires: Date.now() + 600000 })
    return data
  } catch (error) {
    if (error.status) throw error
    if (error.name === 'TimeoutError') fail(504, 'TVMaze timed out')
    fail(502, 'TVMaze request failed')
  }
}

module.exports = { search }
