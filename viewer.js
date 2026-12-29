// Animate recorded match frames in a 3D arena without running player code in the browser.
import { watchCounter } from './watch.mjs'
import { factory } from './models.js'
import * as T from 'three'
const [names, matches] = window.battle,
    $ = (s) => document.querySelector(s),
    canvas = $('canvas')
const modelIds =
    window.modelIds ||
    names.map((name, i) => {
        const id = ['Arc', 'Ghost', 'Ram', 'Volt', 'Warden', 'LongBow'].indexOf(name)
        return id < 0 ? i : id
    })
const colors = modelIds.map(
        (i, slot) =>
            window.robotColors?.[slot] ??
            [0x23daff, 0xed1016, 0xffa31a, 0xa275ff, 0x65ef8a, 0xff73c8][
                slot === 1 && i === modelIds[0] ? (i + 1) % 6 : i
            ],
    ),
    rad = Math.PI / 180
const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 1200)
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
renderer.setPixelRatio(Math.min(1.5, devicePixelRatio))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
const sun = new T.DirectionalLight(0xfff3dc, 3)
sun.position.set(-105, 170, 65)
sun.castShadow = true
Object.assign(sun.shadow.camera, {
    left: -155,
    right: 155,
    top: 155,
    bottom: -155,
    near: 1,
    far: 450,
})
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.normalBias = 0.07
scene.add(sun, new T.HemisphereLight(0xe4f3ff, 0x8da1bf, 1.45))
const rim = new T.DirectionalLight(0x669aff, 2)
rim.position.set(3, 2, -5)
scene.add(rim)
const { bot, mesh, assembly, metal, glow } = factory(scene)
const dark = 0x172336,
    steel = 0x50637a,
    black = 0x090e17
const bots = names.map((_, i) => bot(colors[i], modelIds[i], window.customModels?.[i]?.design))
const width = window.arenaSize,
    half = width / 2
const tex = document.createElement('canvas')
tex.width = tex.height = 2048
const ctx = tex.getContext('2d')
ctx.fillStyle = '#101929'
ctx.fillRect(0, 0, 2048, 2048)
ctx.scale(10.24, 10.24)
for (let i = 0; i < 20; i++)
    for (let j = 0; j < 20; j++) {
        let x = i * 10,
            y = j * 10
        ctx.fillStyle = ['#2b3b51', '#28394d', '#2d3e52'][(i * 7 + j * j) % 3]
        ctx.fillRect(x + 0.07, y + 0.07, 9.86, 9.86)
        ctx.fillStyle = '#566779'
        ctx.fillRect(x + 0.5, y + 0.5, 0.24, 0.24)
        if (i % 5 === 0 && j % 5 === 0) {
            ctx.fillRect(x - 1, y - 0.1, 2, 0.2)
            ctx.fillRect(x - 0.1, y - 1, 0.2, 2)
        }
    }
ctx.strokeStyle = '#587389'
ctx.lineWidth = 0.28
for (const r of [25, 27, 78]) {
    ctx.beginPath()
    ctx.arc(100, 100, r, 0, Math.PI * 2)
    ctx.stroke()
}
ctx.setLineDash([2, 1])
ctx.strokeRect(4, 4, 192, 192)
ctx.font = 'bold 13px Arial'
ctx.textAlign = 'center'
ctx.fillStyle = '#455b70'
ctx.fillText('02', 100, 105)
const map = new T.CanvasTexture(tex)
map.colorSpace = T.SRGBColorSpace
map.anisotropy = 4
mesh(
    new T.PlaneGeometry(width, width),
    new T.MeshStandardMaterial({ map, roughness: 0.88 }),
).rotation.x = -Math.PI / 2
const deck = assembly()
deck.box(dark, 0, -4, 0, width + 4, 7.9, width + 4)
deck.box(0x42dfff, 0, -5, 0, width + 4.3, 0.5, width + 4.3, 0, true)
deck.box(black, 0, -9, 0, width - 3, 4, width - 3)
deck.finish()
const walls = []
for (let i = 0; i < 4; i++) {
    const wall = assembly()
    for (let j = -half + 5; j < half; j += 10) {
        wall.box(steel, j, 0.55, half + 1, 9.8, 1.6, 2, 0.2)
        wall.box(
            (j + half) % 50 === 5 ? 0xffb237 : 0x75eaff,
            j,
            1.4,
            half + 1,
            7,
            0.13,
            0.72,
            0,
            true,
        )
        wall.box(steel, j, -3, half + 2.2, 3, 7, 1)
    }
    const obj = wall.finish()
    obj.rotation.y = (i * Math.PI) / 2
    const strip = obj.children.find((m) => m.material === glow)
    strip.material = glow.clone()
    walls.push(strip)
}
let yaw = Math.PI / 4,
    pitch = 0.68,
    zoom = 1,
    focus = -1,
    dirty = true
const target = new T.Vector3()
function resize() {
    const w = canvas.clientWidth,
        h = canvas.clientHeight
    renderer.setSize(w, h, false)
    const size = (Math.max((155 * h) / w, 106) * (focus < 0 ? width / 200 : 1)) / zoom
    Object.assign(camera, {
        left: (-size * w) / h,
        right: (size * w) / h,
        top: size,
        bottom: -size,
    })
    camera.updateProjectionMatrix()
    dirty = true
}
new ResizeObserver(resize).observe(canvas)
function magnify(f) {
    zoom = T.MathUtils.clamp(zoom * f, 0.65, 10)
    resize()
}
$('#home').onclick = () => {
    yaw = Math.PI / 4
    pitch = 0.68
    zoom = 1
    focus = -1
    resize()
}
$('#left').onclick = () => {
    yaw -= 0.32
    dirty = true
}
$('#right').onclick = () => {
    yaw += 0.32
    dirty = true
}
$('#plus').onclick = () => magnify(1.3)
$('#minus').onclick = () => magnify(1 / 1.3)
canvas.addEventListener(
    'wheel',
    (e) => {
        if (!e.shiftKey || e.ctrlKey) return
        e.preventDefault()
        const delta =
            (e.deltaY || e.deltaX) *
            (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1)
        magnify(Math.exp(-delta * 0.001))
    },
    { passive: false },
)
let drag
canvas.onpointerdown = (e) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY]
}
canvas.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return
    const dx = e.clientX - drag[0],
        dy = e.clientY - drag[1]
    yaw -= dx * 0.008
    pitch = T.MathUtils.clamp(pitch + dy * 0.006, 0.16, 1.53)
    drag = [e.clientX, e.clientY]
    dirty = true
}
canvas.onpointerup = () => (drag = null)
canvas.onpointercancel = () => (drag = null)
canvas.onlostpointercapture = () => (drag = null)
const cards = names.map((name, i) => {
    const a = document.createElement('article')
    a.innerHTML =
        '<section><span></span><label style="font:11px Consolas;color:var(--c);margin-left:7px"></label><i><u></u></i></section><em></em>'
    a.style.setProperty('--c', '#' + colors[i].toString(16).padStart(6, '0'))
    a.querySelector('span').textContent = name
    a.onclick = () => {
        focus = i
        zoom = 4
        resize()
    }
    $('aside').append(a)
    return a
})
const sphere = new T.SphereGeometry(1, 10, 8),
    effects = []
const materials = [...colors, 0xff6910, 0xffe276].map((color) => new T.MeshBasicMaterial({ color }))
let count
function spark(x, y, z, r, i) {
    const m = (effects[count] ??= mesh(sphere, materials[i]))
    count++
    m.visible = true
    m.material = materials[i]
    m.position.set(x, y, z)
    m.scale.setScalar(r)
}
let index = 0,
    current = matches[0],
    F = current.frames,
    auto = true,
    finishedAt = null
let pos = 0,
    playing = true,
    speed = 1,
    last = performance.now(),
    end = F.length - 1
const menu = $('#match')
const cover = Array.from({ length: 4 }, () => {
    const a = assembly()
    a.cylinder(black, 0, 0.55, 0, 9, 1.1)
    a.cylinder(0x53637a, 0, 4, 0, 8.7, 6)
    a.cylinder(0xffb131, 0, 6.1, 0, 8.9, 0.65, 'y', true)
    a.cylinder(dark, 0, 7, 0, 9, 1.1)
    a.cylinder(steel, 0, 7.6, 0, 7.8, 0.4)
    a.cylinder(dark, 0, 7.85, 0, 6, 0.18)
    for (let x = -3; x <= 3; x += 3) a.box(0xffb131, x, 8, 0, 1, 0.16, 6, 0, true)
    const obj = a.finish()
    const band = obj.children.find((m) => m.material === glow)
    band.material = glow.clone()
    obj.userData.band = band
    return obj
})
const beams = [],
    rings = []
const beamShape = new T.BoxGeometry(1, 1, 1)
const ringShape = new T.RingGeometry(0.94, 1, 48)
function selectMatch(n) {
    index = n
    current = matches[n]
    cover.forEach((obj, i) => {
        const block = current.obstacles[i]
        obj.visible = !!block
        if (block) {
            obj.position.set(block[0] - half, 0, block[1] - half)
            obj.scale.set(block[2] / 9, block[3] / 8, block[2] / 9)
        }
    })
    F = current.frames
    end = F.length - 1
    pos = 0
    playing = true
    finishedAt = null
    dirty = true
    $('input').max = end
    menu.value = String(n)
    $('#prev').disabled = n === 0
    $('#next').disabled = n === matches.length - 1
    bots.forEach(({ root }, id) => {
        root.visible = current.pair.includes(id)
        cards[id].style.display = root.visible ? 'flex' : 'none'
        cards[id].style.order = current.pair.indexOf(id)
    })
    if (focus >= 0) $('#home').click()
}
matches.forEach((m, n) =>
    menu.add(
        new Option(n + 1 + ' · ' + m.stage + ' — ' + m.pair.map((i) => names[i]).join(' vs '), n),
    ),
)
menu.onchange = () => selectMatch(Number(menu.value))
$('#prev').onclick = () => selectMatch(index - 1)
$('#next').onclick = () => selectMatch(index + 1)
$('#auto').onclick = () => {
    auto = !auto
    finishedAt = null
    $('#auto').textContent = auto ? 'Auto on' : 'Auto off'
}
selectMatch(0)
function paint(t) {
    const [units, shots] = F[t]
    function pulseFor(i) {
        let pulse = 0
        for (let k = 0; k <= t && k < 8; k++) {
            if (F[t - k][5]?.includes(i)) {
                pulse = 1 - k / 8
                break
            }
        }
        return pulse
    }
    walls.forEach((strip, i) => {
        const pulse = pulseFor(-1 - i)
        strip.material.color.setRGB(1 + pulse * 7, 1 + pulse * 2, 1 + pulse * 4)
    })
    cover.forEach((obj, i) => {
        const pulse = pulseFor(i)
        obj.userData.band.material.color.setRGB(1 + pulse * 3, 1 + pulse * 3, 1 + pulse * 35)
    })
    units.forEach(([x, z, a, b, hp, weapon, elevation], slot) => {
        const i = current.pair[slot]
        const { body, gun, root, barrel } = bots[i]
        root.position.set(x - half, 0, z - half)
        body.rotation.y = -a * rad
        gun.rotation.y = -b * rad
        barrel.rotation.z = elevation * rad
        gun.visible = hp > 0
        root.scale.y = hp ? 1 : 0.35
        const card = cards[i]
        card.style.opacity = hp ? 1 : 0.45
        card.style.outline = focus === i ? '1px solid var(--c)' : ''
        card.querySelector('u').style.width = hp + '%'
        card.querySelector('em').textContent = Math.ceil(hp) || 'KO'
        card.querySelector('label').textContent = hp
            ? weapon === 'grenade'
                ? 'LOB ' + Math.round(elevation) + '°'
                : elevation
                  ? 'MG ↓' + Math.round(elevation) + '°'
                  : 'MG'
            : ''
    })
    if (focus >= 0) target.copy(bots[focus].root.position)
    else target.set(0, 0, 0)
    camera.position.setFromSphericalCoords(500, Math.PI / 2 - pitch, yaw).add(target)
    camera.lookAt(target)
    count = 0
    for (let k = 0; k < 4 && k <= t; k++)
        for (const [x, z, i, y] of F[t - k][1]) {
            spark(x - half, y, z - half, 1.38 - k * 0.32, current.pair[i])
            if (k === 0) spark(x - half, y + 0.8, z - half, 0.73, colors.length + 1)
        }
    let nb = 0,
        nr = 0
    for (let k = 0; k < 2 && k <= t; k++)
        for (const [x, z, u, v, i] of F[t - k][3]) {
            const beam = (beams[nb++] ??= mesh(beamShape, materials[colors.length + 1]))
            beam.visible = true
            beam.position.set((x + u) / 2 - half, 4, (z + v) / 2 - half)
            beam.rotation.y = -Math.atan2(v - z, u - x)
            beam.scale.set(Math.hypot(v - z, u - x), 0.34, 0.34)
            spark(u - half, 4, v - half, 0.9, colors.length + 1)
        }
    for (let k = 0; k < 15 && k <= t; k++)
        for (const [x, z, r, height] of F[t - k][4]) {
            const ring = (rings[nr++] ??= mesh(
                ringShape,
                new T.MeshBasicMaterial({ color: 0xffae36, transparent: true, depthWrite: false }),
            ))
            ring.visible = true
            ring.rotation.x = -Math.PI / 2
            ring.position.set(x - half, height + 0.2, z - half)
            ring.scale.setScalar(r * Math.min(1, (k + 1) / 9))
            ring.material.opacity = 1 - k / 15
            for (let j = 0; j < 15; j++) {
                const d = k * 0.6
                spark(
                    x - half + d * Math.cos(j * 7),
                    height + 1 + d * (j % 3),
                    z - half + d * Math.sin(j * 7),
                    (15 - k) * 0.21,
                    colors.length + (j % 2),
                )
            }
        }
    for (let i = nb; i < beams.length; i++) beams[i].visible = false
    for (let i = nr; i < rings.length; i++) rings[i].visible = false
    for (let k = 0; k < 17 && k <= t; k++)
        for (const [i, owner, damage] of F[t - k][2]) {
            const [x, z, , , hp] = F[t - k][0][i]
            if (hp && damage <= 1 && k > 3) continue
            for (let j = 0; j < (hp && damage <= 1 ? 4 : 19); j++) {
                let d = k * (hp ? 0.32 : 0.77)
                spark(
                    x - half + d * Math.cos(j * 7),
                    3 + d * (j % 4) * 0.42,
                    z - half + d * Math.sin(j * 7),
                    (17 - k) * (hp ? 0.08 : 0.17),
                    colors.length + (j % 2),
                )
            }
        }
    for (let i = count; i < effects.length; i++) effects[i].visible = false
    renderer.render(scene, camera)
    const final = index === matches.length - 1
    $('#result').style.display = t === end ? 'flex' : 'none'
    $('#result').textContent =
        names[current.winner] +
        (final && matches.length > 1 ? ' is champion' : ' wins') +
        ' · ' +
        current.reason +
        (final ? ' · ▶ Watch again' : ' · ▶ Next match')
    $('time').textContent = (t / 30).toFixed(1) + ' s'
    $('#statusText').textContent = t === end ? 'FINISHED' : playing ? 'PLAYING' : 'PAUSED'
    $('#play').textContent = playing ? 'PAUSE' : t === end ? 'REPLAY' : 'PLAY'
    $('input').value = t
}
let track = watchCounter()
function loop(now) {
    if (pos === end && auto && index < matches.length - 1) {
        finishedAt ??= now
        if (now - finishedAt > 2400) selectMatch(index + 1)
    } else finishedAt = null
    const before = Math.floor(pos)
    if (playing) {
        pos = Math.min(end, pos + T.MathUtils.clamp(now - last, 0, 100) * 0.03 * speed)
        if (pos === end) playing = false
    }
    if (playing || (pos === end && before < end)) {
        if (track(before, Math.floor(pos), end, !document.hidden) && parent !== window) {
            parent.postMessage('match-watched', location.origin)
        }
    }
    if (dirty || before !== Math.floor(pos)) {
        paint(Math.floor(pos))
        dirty = false
    }
    last = now
    requestAnimationFrame(loop)
}
$('#result').onclick = () => selectMatch((index + 1) % matches.length)
$('#play').onclick = () => {
    if (pos === end) pos = 0
    playing = !playing
    dirty = true
}
$('#reset').onclick = () => {
    pos = 0
    playing = true
    dirty = true
}
$('#rate').onclick = () => {
    speed = speed === 2 ? 0.25 : speed * 2
    $('#rate').textContent = speed + '×'
}
$('input').oninput = (e) => {
    playing = false
    pos = +e.target.value
    dirty = true
}
document.addEventListener('keydown', (e) => {
    if (e.target !== menu && e.code === 'Space' && !e.repeat) {
        e.preventDefault()
        $('#play').click()
    }
})
resize()
requestAnimationFrame(loop)
