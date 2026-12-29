// Document the migrated schema from an empty, in-memory database without touching player data.
const { writeFileSync } = require('node:fs')
const { openPostgres } = require('../db/connection.cjs')
const groups = {
    'Accounts and security':
        'users sessions eula_acceptances account_actions account_email_history account_email_changes password_alerts',
    'Garage and models': 'robot_registry published_robots robot_models model_reports',
    'Arena and agents':
        'arena_matches arena_comments agent_runs agent_notes agent_keys agent_usage resource_usage',
    Tournaments: 'cups entries invites results unfinished cup_errors',
    'Support and education': 'schools seats sandbox_orders support_events',
    Operations: 'admin_alerts deletion_cleanup schema_migrations',
}
async function main() {
    const db = await openPostgres()
    try {
        const columns = await db
            .prepare(
                `SELECT c.relname AS tbl,a.attname AS col,
            format_type(a.atttypid,a.atttypmod) AS kind,a.attnotnull AS required,
            EXISTS (SELECT 1 FROM pg_constraint p WHERE p.conrelid=c.oid AND p.contype='p'
                AND a.attnum=ANY(p.conkey)) AS pk
            FROM pg_class c JOIN pg_attribute a ON a.attrelid=c.oid
            WHERE c.relnamespace='public'::regnamespace AND c.relkind='r'
            AND a.attnum>0 AND NOT a.attisdropped ORDER BY c.relname,a.attnum`,
            )
            .all()
        const keys = await db
            .prepare(
                `SELECT conrelid::regclass::text AS tbl,
            confrelid::regclass::text AS target,pg_get_constraintdef(oid) AS def
            FROM pg_constraint WHERE connamespace='public'::regnamespace AND contype='f'
            ORDER BY conname`,
            )
            .all()
        const tables = Object.values(groups).join(' ').split(' ')
        require('node:assert/strict').deepEqual(new Set(tables), new Set(columns.map((c) => c.tbl)))
        const count = (await require('../db/schema.cjs').versions()).length
        const card = (name) =>
            `<article id="${name}"><h3>${name}</h3>` +
            columns
                .filter((c) => c.tbl === name)
                .map(
                    (c) =>
                        `<div><code>${c.col}${c.required ? ' *' : ''}</code><span>${c.pk ? '<b>PK</b> ' : ''}${c.kind}</span></div>`,
                )
                .join('') +
            keys
                .filter((k) => k.tbl === name)
                .map((k) => `<a href="#${k.target}">${k.def}</a>`)
                .join('') +
            '</article>'
        const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Py-Robots · Database schema</title>
<style>
*{box-sizing:border-box}body{background:#10141c;color:#eef5ff;font:15px system-ui;margin:auto;padding:4%;max-width:1500px}
b,h3{color:#bbfa50}h1{font-size:clamp(28px,4vw,52px);margin:14px 0}h2{font-size:20px;margin:35px 0 12px}
p{line-height:1.6;max-width:850px;color:#bdcbdd}section{display:grid;gap:14px;align-items:start;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr))}
article,input{border:1px solid #37475c;background:#19212f;padding:16px;border-radius:10px}article:target{outline:2px solid #bbfa50}
h3{margin:0 0 12px;font:700 17px monospace}div{display:flex;justify-content:space-between;gap:6px;padding:6px 0;border-top:1px solid #2b3748;overflow-wrap:anywhere}
span{font-size:13px;color:#adbed3;text-align:right}a{display:block;color:#70d9ee;margin-top:12px;font:13px/1.5 monospace}
input{color:white;width:min(100%,460px);font:inherit}small{letter-spacing:.12em;color:#bbfa50}
@media print{body,article{background:white;color:black}p,b,h3,a,span,small{color:#234}article{break-inside:avoid}input{display:none}}
</style><small>PY-ROBOTS / POSTGRESQL</small><h1>Database schema</h1>
<b>${tables.length} tables · ${columns.length} columns · ${keys.length} foreign keys · ${count} migrations</b>
<p>Supabase Auth identifies players through users.auth_id. The garage lives in users.garage. Arena matches, agent runs and tournament results reference compressed objects by object_key.</p>
<p>PK marks a primary key. An asterisk marks a required column. Blue links show database-enforced foreign keys. Application-managed relationships and Supabase internal schemas are excluded.</p>
<input type="search" placeholder="Filter by table or column" aria-label="Filter by table or column">
${Object.entries(groups)
    .map(
        ([name, list]) =>
            `<h2>${name}</h2><section>${list.split(' ').map(card).join('')}</section>`,
    )
    .join('')}
<script>
const input=document.querySelector('input')
input.oninput=()=>{for(const s of document.querySelectorAll('section')){
for(const a of s.children)a.hidden=!a.textContent.toLowerCase().includes(input.value.trim().toLowerCase())
s.previousElementSibling.hidden=!s.querySelector('article:not([hidden])')}}
document.onclick=e=>{if(e.target.closest('a')){input.value='';input.oninput()}}
</script></html>`
        writeFileSync('db/schema.html', html)
        console.log(tables.length, columns.length, keys.length, count)
    } finally {
        await db.close()
    }
}
main().catch((e) => {
    console.error(e.message)
    process.exitCode = 1
})
