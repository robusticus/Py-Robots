// Reject hosted or unexpected database endpoints in the development launcher.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { localDatabase } = require('../dev/supabase-server.cjs')

test('use only the local Supabase database URL from CLI status', () => {
    const url = 'postgresql://postgres@127.0.0.1:54322/postgres'
    assert.equal(
        localDatabase(
            'API_URL="http://127.0.0.1:54321"\r\nPYROBOTS_DATABASE_URL="' + url + '"\r\n',
        ),
        url,
    )
    assert.equal(localDatabase('PYROBOTS_DATABASE_URL=' + url), url)
    for (const invalid of [
        '',
        'postgresql://example.org:54322/postgres',
        url + '?host=remote',
        url.replace('54322', '5432'),
        url + '/other',
    ]) {
        assert.throws(() => localDatabase('PYROBOTS_DATABASE_URL=' + invalid))
    }
    assert.throws(() => localDatabase(''))
})
