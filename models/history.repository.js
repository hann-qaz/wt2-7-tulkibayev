const fs = require('node:fs/promises')
const path = require('node:path')
const { randomUUID } = require('node:crypto')

const directory = process.env.DATA_DIR || path.join(__dirname, '../data')
const file = path.join(directory, 'history.json')
let queue = Promise.resolve()

function enqueue(task) {
  const current = queue.then(task)
  queue = current.catch(() => {})
  return current
}

async function write(records) {
  await fs.mkdir(directory, { recursive: true })
  await fs.writeFile(file + '.tmp', JSON.stringify(records, null, 2))
  await fs.rename(file + '.tmp', file)
}

async function read() {
  try {
    const records = JSON.parse(await fs.readFile(file, 'utf8'))
    if (!Array.isArray(records) || records.some(item =>
      !item?.id || !item.createdAt || !item.input?.episodes || !item.input.episodeLength ||
      !item.input.hoursPerDay || !item.input.startDate || !item.result?.totalWatchTime ||
      !item.result.daysNeeded || !item.result.finishDate || !item.result.category)) {
      throw new Error('Invalid history file')
    }
    return records
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    await write([])
    return []
  }
}

function save(input, result) {
  return enqueue(async () => {
    const records = await read()
    const record = { id: randomUUID(), input, result, createdAt: new Date().toISOString() }
    records.push(record)
    await write(records)
    return record
  })
}

function history() {
  return enqueue(async () => (await read()).reverse())
}

function clear() {
  return enqueue(async () => {
    await read()
    await write([])
  })
}

module.exports = { save, history, clear }
