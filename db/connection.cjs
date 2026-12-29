// Share parameter binding and transaction handling between PostgreSQL and embedded PGlite tests.
const { AsyncLocalStorage } = require('node:async_hooks')
const fs = require('node:fs/promises')

const replacements = {
    agent_keys: ['owner', 'digest', 'expires'],
    agent_usage: ['owner', 'date', 'used'],
    cup_errors: ['cup', 'message'],
}
function postgresSql(sql) {
    sql = sql
        .replace(/(?<!")\b(donationUntil|runAt)\b(?!")/g, '"$1"')
        .replace(/\binstr\(/gi, 'strpos(')
        .replace(/ORDER BY rowid/gi, 'ORDER BY entry_order')
        .replace(/LIMIT -1 OFFSET/gi, 'OFFSET')
    const replace = sql.match(/^INSERT OR REPLACE INTO (\w+) VALUES\(/i)
    if (replace) {
        const cols = replacements[replace[1]]
        if (!cols) throw Error('Unsupported replacement table')
        sql =
            sql.replace(/^INSERT OR REPLACE INTO/i, 'INSERT INTO') +
            ' ON CONFLICT (' +
            cols[0] +
            ') DO UPDATE SET ' +
            cols
                .slice(1)
                .map((c) => c + '=EXCLUDED.' + c)
                .join(',')
    } else if (/^INSERT OR IGNORE INTO/i.test(sql)) {
        sql = sql.replace(/^INSERT OR IGNORE INTO/i, 'INSERT INTO') + ' ON CONFLICT DO NOTHING'
    }
    let index = 0
    return sql.replace(/\?/g, () => '$' + ++index)
}

async function openPostgres(options = {}) {
    // All repository calls in a transaction must share its connection, including
    // calls made by helpers in other modules. Unrelated requests use the pool.
    const context = new AsyncLocalStorage()
    let pool, embedded
    if (options.url) {
        const { Pool } = require('pg')
        pool = new Pool({
            connectionString: options.url,
            options: '-c search_path=public,extensions',
            connectionTimeoutMillis: 10000,
            statement_timeout: 120000,
        })
        pool.on('error', (error) => console.error('Idle database connection failed', error.code))
    } else {
        const { PGlite } = await import('@electric-sql/pglite')
        const { citext } = await import('@electric-sql/pglite/contrib/citext')
        if (options.directory) await fs.mkdir(path.dirname(options.directory), { recursive: true })
        embedded = new PGlite(options.directory || 'memory://', { extensions: { citext } })
        await embedded.waitReady
    }
    async function transaction(work) {
        if (context.getStore()) throw Error('Nested transaction')
        if (embedded) return embedded.transaction((tx) => context.run(tx, work))
        const client = await pool.connect()
        let discard = false
        try {
            await client.query('BEGIN')
            const value = await context.run(client, work)
            await client.query('COMMIT')
            return value
        } catch (error) {
            try {
                await client.query('ROLLBACK')
            } catch {
                discard = true
            }
            throw error
        } finally {
            client.release(discard)
        }
    }
    async function execute(sql, params, multi = false) {
        const client = context.getStore() || pool || embedded
        if (multi && embedded) return client.exec(sql)
        return client.query(sql, params)
    }
    async function query(sql, params) {
        let translated = postgresSql(sql)
        const returning = /^\s*INSERT INTO cups\(/i.test(translated)
        if (returning) translated += ' RETURNING id'
        const r = await execute(translated, params)
        for (const field of r.fields || []) {
            if (field.dataTypeID !== 20 && field.dataTypeID !== 17) continue
            for (const row of r.rows) {
                const value = row[field.name]
                if (value != null)
                    row[field.name] = field.dataTypeID === 20 ? Number(value) : Buffer.from(value)
            }
        }
        return {
            rows: r.rows,
            changes: r.affectedRows ?? r.rowCount ?? 0,
            lastInsertRowid: returning ? r.rows[0]?.id : undefined,
        }
    }
    const db = {
        transaction,
        prepare(sql) {
            return {
                async get(...params) {
                    return (await query(sql, params)).rows[0]
                },
                async all(...params) {
                    return (await query(sql, params)).rows
                },
                run(...params) {
                    return query(sql, params)
                },
            }
        },
        async exec(sql) {
            await execute(postgresSql(sql), [], true)
        },
        async close() {
            if (pool) await pool.end()
            else await embedded.close()
        },
    }
    try {
        if (!options.url && options.schema !== false)
            await require('./schema.cjs').migrate(execute, transaction)
        return db
    } catch (error) {
        await db.close()
        throw error
    }
}
module.exports = { openPostgres }
