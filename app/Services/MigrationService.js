import { readdir, readFile } from 'node:fs/promises'
import { transaction } from '../../utils/database.js'

const directory = new URL('../../database/migrations/', import.meta.url)

const migrate = () => transaction(async (db) => {
    await db.query('SELECT pg_advisory_xact_lock(21026)')
    await db.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY)')
    const { rows } = await db.query('SELECT name FROM schema_migrations')
    const names = new Set(rows.map(({ name }) => name))
    const files = (await readdir(directory)).filter((name) => /^\d+_[\w]+\.sql$/.test(name)).sort()
    const pending = files.filter((name) => !names.has(name))
    for (const name of pending) {
        await db.query(await readFile(new URL(name, directory), 'utf8'))
        await db.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name])
    }
    return pending
})

export default { migrate }
