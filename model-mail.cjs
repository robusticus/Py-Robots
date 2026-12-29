// Orthographic software rasterizer. Project the same three.js triangles used
// in battle, including the underside. No external files or client images.
const { crc32, deflateSync } = require('node:zlib')
const width = 360,
    height = 300
function uint(n) {
    const out = Buffer.alloc(4)
    out.writeUInt32BE(n)
    return out
}
function chunk(name, data) {
    const body = Buffer.concat([Buffer.from(name), data])
    return Buffer.concat([uint(data.length), body, uint(crc32(body))])
}
function png(pixels) {
    return Buffer.concat([
        Buffer.from('89504e470d0a1a0a', 'hex'),
        chunk('IHDR', Buffer.concat([uint(width), uint(height), Buffer.from([8, 2, 0, 0, 0])])),
        chunk('IDAT', deflateSync(pixels)),
        chunk('IEND', Buffer.alloc(0)),
    ])
}
function render(T, scene, direction) {
    const camera = new T.OrthographicCamera(-9, 9, 7.5, -7.5, 0.1, 100)
    const target = new T.Vector3(1.5, 3.2, 0)
    if (direction[1]) camera.up.set(1, 0, 0)
    camera.position.copy(target).addScaledVector(new T.Vector3(...direction), 30)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    const stride = width * 3 + 1,
        pixels = Buffer.alloc(stride * height)
    const depth = new Float32Array(width * height).fill(Infinity)
    for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
            const n = y * stride + 1 + x * 3
            const grid = x % 20 === 0 || y % 20 === 0 ? 6 : 0
            pixels[n] = 15 + grid
            pixels[n + 1] = 24 + grid
            pixels[n + 2] = 38 + grid
        }
    const point = new T.Vector3(),
        rgb = new T.Color()
    scene.traverse((mesh) => {
        if (!mesh.isMesh) return
        const { position, normal, color } = mesh.geometry.attributes
        function vertex(i) {
            point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).project(camera)
            return [((1 + point.x) * width) / 2, ((1 - point.y) * height) / 2, point.z]
        }
        for (let i = 0; i < position.count; i += 3) {
            const [ax, ay, az] = vertex(i),
                [bx, by, bz] = vertex(i + 1),
                [cx, cy, cz] = vertex(i + 2)
            const ux = bx - ax,
                uy = by - ay,
                vx = cx - ax,
                vy = cy - ay,
                area = ux * vy - uy * vx
            if (Math.abs(area) < 1e-7) continue
            point.fromBufferAttribute(normal, i).transformDirection(camera.matrixWorldInverse)
            const light = mesh.material.isMeshBasicMaterial
                ? 1.4
                : 0.35 + 0.8 * Math.max(0, point.y * 0.65 - point.x * 0.4 + point.z * 0.6)
            rgb.fromBufferAttribute(color, i).multiplyScalar(light).convertLinearToSRGB()
            const channels = [rgb.r, rgb.g, rgb.b].map((x) => Math.min(255, Math.round(x * 255)))
            const right = Math.min(width - 1, Math.max(ax, bx, cx)),
                bottom = Math.min(height - 1, Math.max(ay, by, cy))
            for (let y = Math.max(0, Math.ceil(Math.min(ay, by, cy))); y <= bottom; y++)
                for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); x <= right; x++) {
                    const u = ((x - ax) * vy - (y - ay) * vx) / area,
                        v = ((y - ay) * ux - (x - ax) * uy) / area
                    if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue
                    const z = az + u * (bz - az) + v * (cz - az),
                        index = y * width + x
                    if (z >= depth[index]) continue
                    depth[index] = z
                    pixels.set(channels, y * stride + 1 + x * 3)
                }
        }
    })
    return png(pixels)
}
async function renders(design) {
    const T = await import('three'),
        { factory } = await import('./models.js')
    const scene = new T.Scene()
    factory(scene).bot(0, 0, design)
    scene.updateMatrixWorld(true)
    const views = {
        Front: [1, 0, 0],
        Rear: [-1, 0, 0],
        Left: [0, 0, -1],
        Right: [0, 0, 1],
        Overhead: [0, 1, 0],
        Underside: [0, -1, 0],
    }
    return Object.entries(views).map(([name, dir]) => ({
        Filename: name + '.png',
        ContentID: name + '@pyrobots',
        ContentType: 'image/png',
        Content: render(T, scene, dir).toString('base64'),
    }))
}
async function notify(row, emails, link) {
    if (!emails.length) throw Error('No reviewer configured')
    const Attachments = await renders(row.design)
    const title = row.robot + ' · v' + row.version + ' by ' + row.owner
    const cells = Attachments.map(
        ({ Filename, ContentID }, i) =>
            (i % 2 ? '' : '<tr>') +
            '<td style="padding:5px"><img width="260" alt="' +
            Filename +
            '" src="cid:' +
            ContentID +
            '"><br>' +
            Filename.slice(0, -4) +
            '</td>' +
            (i % 2 ? '</tr>' : ''),
    ).join('')
    const HTML =
        '<div style="font:15px Arial;background:#101725;color:#ecf3ff;padding:24px;text-align:center"><b style="color:#bafa50">PY-ROBOTS &nbsp; / &nbsp; MODEL REVIEW</b><h2>' +
        title +
        '</h2><p>Submission #' +
        row.id +
        ' · ' +
        new Date(row.created).toUTCString() +
        '</p><table align="center" style="text-align:center;color:white">' +
        cells +
        '</table><p><a style="display:inline-block;padding:14px 24px;background:#bafa50;color:#121a25;border-radius:8px;font-weight:bold" href="' +
        link +
        '">Review interactive model</a></p><p>Sign in as an administrator to approve, reject or warn.</p></div>'
    const response = await require('./mail-transport.cjs')(require('./config.cjs').mailUrl, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            From: { Email: 'review@pyrobots.test', Name: 'Py-Robots' },
            To: emails.map((Email) => ({ Email })),
            Subject: 'Model review • ' + title,
            HTML,
            Text: title + ' — ' + link,
            Attachments,
        }),
    })
    if (!response.ok) throw Error('Model email delivery failed: ' + response.status)
}
module.exports = { notify, renders }
