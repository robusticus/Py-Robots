// Validate the declarative model format and bound its complexity before rendering player designs.
const bounds = {
    body: [
        [-4.5, 4.5],
        [0, 4],
        [-4.5, 4.5],
    ],
    turret: [
        [-3.5, 3.5],
        [2, 7],
        [-3.5, 3.5],
    ],
    barrel: [
        [-1, 7],
        [-1.5, 1.5],
        [-2, 2],
    ],
}
const example = {
    body: [
        { shape: 'box', at: [0, 1.7, 0], size: [7, 2.6, 5], round: 0.45, color: '#203952' },
        ...[-1, 1].flatMap((s) => [
            {
                shape: 'box',
                at: [0, 1.2, s * 3.2],
                size: [8, 2.3, 1.6],
                round: 0.5,
                color: '#192536',
            },
            ...[-2.6, 0, 2.6].flatMap((x) => [
                {
                    shape: 'cylinder',
                    axis: 'z',
                    at: [x, 1.1, s * 3.85],
                    size: [1.1, 0.7],
                    color: '#495569',
                },
                {
                    shape: 'cylinder',
                    axis: 'z',
                    at: [x, 1.1, s * 4.22],
                    size: [0.58, 0.1],
                    color: '#19dbeb',
                    glow: true,
                },
            ]),
            { shape: 'box', at: [0, 2.5, s * 2.6], size: [6, 0.4, 0.5], color: '#1dbbca' },
        ]),
        { shape: 'box', at: [3.5, 1.9, 0], size: [0.2, 0.4, 3], color: '#ffeeb0', glow: true },
    ],
    turret: [
        { shape: 'cylinder', at: [0, 3, 0], size: [2, 0.6], color: '#455a71' },
        { shape: 'box', at: [0, 4, 0], size: [4, 1.9, 3.8], round: 0.5, color: '#179baa' },
        { shape: 'box', at: [0, 5, 0], size: [1.8, 0.3, 2.4], round: 0.1, color: '#18304a' },
    ],
    barrel: [-1, 1].flatMap((z) => [
        { shape: 'cylinder', axis: 'x', at: [2.5, 0, z], size: [0.44, 5], color: '#637993' },
        {
            shape: 'cylinder',
            axis: 'x',
            at: [4.6, 0, z],
            size: [0.52, 0.35],
            color: '#16d5ed',
            glow: true,
        },
        { shape: 'cylinder', axis: 'x', at: [5, 0, z], size: [0.34, 0.04], color: '#102035' },
    ]),
}
const guide = {
    coordinates:
        'World units. +X forward, +Y up. Body and turret relative to ground center. Barrel relative to optional pivot:[x,y,z] within turret bounds (default [1.5,4,0]). Bounds below apply to full extents by axis.',
    bounds,
    maxParts: 80,
    maxBytes: 16000,
    parts: 'Each assembly is a nonempty array. Use hex #RRGGBB color, center at:[x,y,z], optional glow:boolean. Box size:[width,height,depth], optional round up to half smallest size. Cylinder size:[radius,length], axis x/y/z (default y). Minimum dimension 0.04. Provide a solid chassis box at least 4 x 1 x 3.',
    workflow:
        'Use create_robot first with a standard fallback appearance. Use preview_model for a private draft. upload_model submits a first design and update_model submits subsequent immutable revisions. Supply the same design and current garage revision. Three submissions per UTC day. Only approved models appear publicly. Check get_model for status.',
    example,
}
function validateModel(design) {
    const obj = (x) => x && typeof x === 'object' && !Array.isArray(x)
    const vector = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite)
    if (
        !obj(design) ||
        Object.keys(design).some((key) => !Object.hasOwn(bounds, key) && key !== 'pivot') ||
        Buffer.byteLength(JSON.stringify(design)) > guide.maxBytes
    )
        throw Error('Expected body, turret and barrel within 16000 bytes.')
    if ('pivot' in design && (!vector(design.pivot, 3) ||
        bounds.turret.some(([lo, hi], i) => design.pivot[i] < lo || design.pivot[i] > hi)))
        throw Error('Barrel pivot must be [x,y,z] within turret bounds.')
    let count = 0
    for (const [group, limits] of Object.entries(bounds)) {
        const parts = design[group]
        if (!Array.isArray(parts) || !parts.length) throw Error('Missing parts for ' + group)
        for (const [i, p] of parts.entries()) {
            if (++count > guide.maxParts) throw Error('Maximum 80 parts.')
            const box = p?.shape === 'box'
            const keys = ['shape', 'color', 'at', 'size', 'glow', box ? 'round' : 'axis']
            const fail = () => {
                throw Error(
                    'Invalid ' +
                        group +
                        ' part ' +
                        (i + 1) +
                        '. See get_model_api for dimensions and limits.',
                )
            }
            if (
                !obj(p) ||
                (!box && p.shape !== 'cylinder') ||
                Object.keys(p).some((k) => !keys.includes(k)) ||
                typeof p.color !== 'string' ||
                !/^#[\da-f]{6}$/i.test(p.color) ||
                !vector(p.at, 3) ||
                !vector(p.size, box ? 3 : 2) ||
                p.size.some((v) => v < 0.04) ||
                ('glow' in p && typeof p.glow !== 'boolean')
            )
                fail()
            if (
                box &&
                'round' in p &&
                (!Number.isFinite(p.round) || p.round < 0 || p.round > Math.min(...p.size) / 2)
            )
                fail()
            if (!box && 'axis' in p && !['x', 'y', 'z'].includes(p.axis)) fail()
            limits.forEach(([min, max], j) => {
                const half = box
                    ? p.size[j] / 2
                    : 'xyz'[j] === (p.axis || 'y')
                      ? p.size[1] / 2
                      : p.size[0]
                if (p.at[j] - half < min - 1e-6 || p.at[j] + half > max + 1e-6) fail()
            })
        }
    }
    if (
        !design.body.some(
            (p) => p.shape === 'box' && p.size[0] >= 4 && p.size[1] >= 1 && p.size[2] >= 3,
        )
    )
        throw Error('Include a chassis box of at least 4 x 1 x 3.')
    return { valid: true, parts: count }
}
module.exports = { validateModel, guide }
