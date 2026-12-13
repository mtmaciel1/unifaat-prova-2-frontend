import pg from 'pg'

export const pool = new pg.Pool({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT ?? 5432),
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    connectionTimeoutMillis: 5000,
})

pool.on('error', (error) => console.error('Conexão ociosa com o Postgres:', error.message))

export const transaction = async (handle) => {
    const client = await pool.connect()
    let rollbackError
    try {
        await client.query('BEGIN')
        const result = await handle(client)
        await client.query('COMMIT')
        return result
    } catch (error) {
        try {
            await client.query('ROLLBACK')
        } catch (failure) {
            rollbackError = failure
        }
        throw error
    } finally {
        client.release(rollbackError)
    }
}
