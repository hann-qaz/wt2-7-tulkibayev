const fs = require('node:fs/promises')
const path = require('node:path')

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

function page(title, content, active = 'Calculator') {
  function link(url, name) {
    const current = name === active ? 'aria-current="page"' : ''
    return `<a href="${url}" ${current}>${name}</a>`
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | ReelTime</title>
  <link rel="stylesheet" href="/style.css">
  <link rel="icon" href="data:,">
</head>
<body>
  <header>
    <a class="brand" href="/"><span class="logo"></span>ReelTime</a>
    <nav>${link('/', 'Calculator')}${link('/history', 'History')}${link('/about', 'About')}</nav>
  </header>
  <main>${content}</main>
  <footer><span>Tulkibayev Amirkhan</span><span>Student ID 250637</span></footer>
</body>
</html>`
}

async function form(raw = {}, errors = {}) {
  const template = await fs.readFile(path.join(__dirname, '../public/index.html'), 'utf8')
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, field) => {
    if (field === 'alert') return Object.keys(errors).length ? '<p role="alert">400 · Check the highlighted fields.</p>' : ''
    if (field.endsWith('Error')) {
      const name = field.slice(0, -5)
      if (!errors[name]) return ''
      const entered = raw[name] ? ` Entered “${escapeHtml(raw[name])}”.` : ''
      return `<small>${errors[name]}${entered}</small>`
    }
    return escapeHtml(raw[field] ?? '')
  })
  return page('Binge Time Calculator', html)
}

function badge(category) {
  return `<span class="badge ${escapeHtml(category)}">${escapeHtml(category)}</span>`
}

function result(input, output) {
  return page('Your watch plan', `
    <section class="panel summary">
      <div class="row"><h1>Your watch plan</h1>${badge(output.category)}</div>
      <p>${input.episodes} × ${input.episodeLength} min &nbsp;·&nbsp; ${input.hoursPerDay} h/day &nbsp;·&nbsp; Start ${input.startDate}</p>
      <dl>
        <div><dt>Total watch time (h:min)</dt><dd>${output.totalWatchTime}</dd></div>
        <div><dt>Days needed</dt><dd>${output.daysNeeded}</dd></div>
        <div><dt>Finish date</dt><dd>${output.finishDate}</dd></div>
      </dl>
      <a class="button" href="/">Calculate again</a>
      <a class="secondary" href="/history">Last 10 calculations →</a>
    </section>`)
}

function about() {
  return page('About', `
    <section class="panel summary">
      <div class="eyebrow">Variant 7</div>
      <h1>Movie and TV Watchlist</h1>
      <p>ReelTime estimates when you’ll finish a series. It counts your start date as day one and lets you split episodes across days.</p>
      <p>Weekend covers one or two days. Week covers three to seven days. Anything longer is a long run.</p>
      <p>Tulkibayev Amirkhan · Student ID 250637</p>
      <a class="button" href="/">Open calculator</a>
    </section>`, 'About')
}

function error(code, message) {
  return page('Error ' + code, `
    <section class="panel summary">
      <div class="eyebrow">Error ${code}</div>
      <h1>${message}</h1>
      <a class="button" href="/">Back to calculator</a>
    </section>`, '')
}

function history(records) {
  const rows = records.map(({ input, result }) => `
    <li>
      <div class="row">
        <strong>${escapeHtml(input.episodes)} × ${escapeHtml(input.episodeLength)} min</strong>
        ${badge(result.category)}
      </div>
      <p>${escapeHtml(input.hoursPerDay)} h/day · ${escapeHtml(result.totalWatchTime)} total (h:min) · ${escapeHtml(result.daysNeeded)} ${result.daysNeeded === 1 ? 'day' : 'days'}</p>
      <p>${escapeHtml(input.startDate)} → ${escapeHtml(result.finishDate)}</p>
    </li>`).join('')

  return page('History', `
    <section class="panel summary">
      <div class="row"><h1>Last 10 calculations</h1><a href="/api/history.csv">Download CSV ↓</a></div>
      ${rows ? `<ol>${rows}</ol>` : '<p>No calculations yet.</p>'}
      <a class="button" href="/">Calculate again</a>
    </section>`, 'History')
}

module.exports = { form, result, about, error, history }
