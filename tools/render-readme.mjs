// Render the project README as a standalone HTML page for local review.
import { readFile, writeFile } from 'node:fs/promises'
import { marked } from 'marked'

const markdown = await readFile(new URL('../README.md', import.meta.url), 'utf8')
const body = await marked.parse(markdown, { gfm: true })
const html = `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Py-Robots | README</title>
    <style>
        :root { color-scheme: dark; font-family: "Segoe UI", system-ui, sans-serif; }
        body { margin: 0; background: #0b111c; color: #d8e2ee; line-height: 1.65; }
        main { max-width: 1000px; margin: 36px auto; padding: 32px 40px; background: #121c2b;
            border: 1px solid #28384b; border-radius: 14px; }
        h1, h2, h3 { color: #f2f6fb; line-height: 1.25; }
        h1 { text-align: center; letter-spacing: .04em; }
        h2 { margin-top: 2em; padding-bottom: .35em; border-bottom: 1px solid #314359; }
        a { color: #bafa50; }
        img { max-width: 100%; height: auto; border-radius: 8px; }
        pre { overflow: auto; padding: 16px; background: #0a121e; border-radius: 8px; }
        code { font-family: Consolas, monospace; font-size: .92em; }
        table { border-collapse: collapse; display: block; overflow: auto; }
        th, td { padding: 8px 12px; border: 1px solid #314359; }
        @media (max-width: 700px) { main { margin: 0; padding: 18px; border: 0; border-radius: 0; } }
    </style>
</head>
<body>
    <main>
${body}
    </main>
</body>
</html>
`
await writeFile(new URL('../README.html', import.meta.url), html)
