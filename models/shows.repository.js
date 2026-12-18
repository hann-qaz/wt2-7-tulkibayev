const fs = require('node:fs/promises')
const path = require('node:path')

const directory = process.env.DATA_DIR || path.join(__dirname, '../data')
const file = path.join(directory, 'shows.json')
let queue = Promise.resolve()

async function all() {
  return JSON.parse(await fs.readFile(file, 'utf8'))
}

async function find(id) {
  const shows = await all()
  return shows.find(show => show.id === id)
}

function change(edit) {
  const current = queue.then(async () => {
    const shows = await all()
    const result = edit(shows)
    await fs.writeFile(file + '.tmp', JSON.stringify(shows, null, 2) + '\n')
    await fs.rename(file + '.tmp', file)
    return result
  })
  queue = current.catch(() => {})
  return current
}

module.exports = { all, find, change }
