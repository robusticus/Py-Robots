// Assemble validated robot parts into a chassis, turret and barrel for rendering.
// Shared by the garage, replay viewer and the server's review renderer.
export function assembleModel(root, assembly, design) {
    const body = assembly(root),
        gun = assembly(root),
        barrel = assembly(gun.group)
    for (const [group, parts] of [
        [body, design.body],
        [gun, design.turret],
        [barrel, design.barrel],
    ]) {
        for (const part of parts) {
            const { shape, color, at, size, glow = false } = part
            if (shape === 'box') group.box(color, ...at, ...size, part.round || 0, glow)
            else group.cylinder(color, ...at, ...size, part.axis || 'y', glow)
        }
    }
    barrel.finish().position.set(...(design.pivot ?? [1.5, 4, 0]))
    return { root, body: body.finish(), gun: gun.finish(), barrel: barrel.group }
}
