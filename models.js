// Build the Three.js robots used by the garage, battle viewer and model review renderer.
import * as T from 'three'
import { assembleModel } from './custom-model.mjs'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export function factory(scene) {
    const metal = new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.58,
        metalness: 0.28,
    })
    const glow = new T.MeshBasicMaterial({ vertexColors: true })
    function mesh(geo, mat, parent = scene) {
        const m = new T.Mesh(geo, mat)
        parent.add(m)
        m.castShadow = mat === metal
        m.receiveShadow = true
        return m
    }
    // Batch each rigid assembly into one lit mesh and one emissive mesh.
    function assembly(parent = scene) {
        const group = new T.Group()
        parent.add(group)
        const parts = [[], []]
        function part(geo, c, x, y, z, lit = false) {
            if (geo.index) geo = geo.toNonIndexed()
            geo.translate(x, y, z)
            const n = geo.attributes.position.count,
                attr = new T.BufferAttribute(new Float32Array(n * 3), 3),
                color = new T.Color(c)
            for (let j = 0; j < n; j++) attr.setXYZ(j, color.r, color.g, color.b)
            geo.setAttribute('color', attr)
            parts[+lit].push(geo)
        }
        function box(c, x, y, z, w, h, d, r = 0, lit = false) {
            part(
                r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
                c,
                x,
                y,
                z,
                lit,
            )
        }
        function cylinder(c, x, y, z, r, h, axis = 'y', lit = false) {
            let geo = new T.CylinderGeometry(r, r, h, r > 5 ? 48 : 12)
            if (axis === 'z') geo.rotateX(Math.PI / 2)
            if (axis === 'x') geo.rotateZ(Math.PI / 2)
            part(geo, c, x, y, z, lit)
        }
        function finish() {
            parts.forEach((p, i) => {
                if (p.length) mesh(mergeGeometries(p), i ? glow : metal, group)
            })
            return group
        }
        return { box, cylinder, finish, group }
    }
    const steel = 0x50637a,
        dark = 0x172336,
        black = 0x090e17,
        white = 0xb9c8dc
    function bot(c, id, design) {
        const root = new T.Group()
        scene.add(root)
        if (design) return assembleModel(root, assembly, design)
        const base = assembly(root),
            gun = assembly(root)
        const { box, cylinder } = base
        box(dark, 0, 1.5, 0, 7.8, 2.2, 5.4, 0.42)
        box(c, 0, 2.5, 0, 7.3, 1.2, 5.3, 0.38)
        cylinder(black, 0, 3.15, 0, 2.2, 0.55)
        for (const s of [-1, 1]) {
            const z = s * 3.18
            box(black, 0, 1.26, z, 8.5, 2.5, 1.8, 0.6)
            for (let j = -3; j <= 3; j += 1.5) {
                cylinder(steel, j, 1.2, z + s * 0.85, 0.72, 0.3, 'z')
                cylinder(dark, j, 1.2, z + s * 1.03, 0.5, 0.15, 'z')
                cylinder(c, j, 1.2, z + s * 1.14, 0.23, 0.12, 'z')
            }
            for (let j = -4; j <= 4; j += 0.5) box(steel, j, 2.5, z, 0.31, 0.15, 1.72)
            for (const x of [-2.1, 2.1]) {
                box(id === 1 ? white : steel, x, 2.83, z, 3.7, 0.68, 1.9, 0.23)
                box(c, x, 3.18, z, 3.25, 0.1, 0.66)
                box(c, x, 2.88, z + s * 0.95, 2.8, 0.22, 0.06, 0, true)
            }
            box(0xe4ffff, 3.97, 2.69, z, 0.12, 0.45, 1, 0, true)
            box(0xff3219, -3.99, 2.7, z, 0.12, 0.34, 0.9, 0, true)
            for (let j = 0; j < 5; j++) box(black, -3.4 + j * 0.28, 3.1, s * 1.44, 0.15, 0.17, 0.88)
        }
        if (id === 2) box(c, 4.1, 1.04, 0, 1, 1.65, 8.6, 0.24)
        gun.box(id === 3 ? dark : white, -0.33, 4, 0, 4.7, 1.85, 4.1, 0.52)
        gun.box(c, -0.45, 4.9, 0, 3.8, 0.52, 2.6, 0.2)
        gun.box(black, 0.1, 5.24, 0, 1.7, 0.46, 1.68, 0.16)
        gun.box(c, 0.97, 5.25, 0, 0.08, 0.26, 1.38, 0, true)
        for (const s of [-1, 1]) {
            gun.box(dark, -0.1, 4, s * 2, 3.4, 1.2, 0.55, 0.16)
            gun.box(c, 0.32, 4, s * 2.31, 2, 0.4, 0.12, 0, true)
        }
        const barrel = assembly(gun.group)
        for (const s of id === 0 || id === 3 ? [-1, 1] : [0]) {
            const length = [4, 6, 3, 3.4, 4.5, 6.5][id],
                r = [0.35, 0.54, 0.98, 0.65, 0.72, 0.65][id]
            barrel.cylinder(dark, 0.2 + length / 2, 0, s, r, length, 'x')
            barrel.cylinder(steel, 0.9, 0, s, r * 1.3, 1.55, 'x')
            barrel.cylinder(c, length - 0.5, 0, s, r * 1.22, 0.42, 'x', true)
            barrel.cylinder(steel, length + 0.15, 0, s, r * 1.24, 0.86, 'x')
            barrel.cylinder(black, length + 0.6, 0, s, r * 0.84, 0.1, 'x')
        }
        barrel.finish().position.set(1.5, 4, 0)
        if (id === 4) {
            for (const s of [-1, 1]) {
                gun.box(c, -1.15, 4.8, s * 2.1, 1.7, 1.8, 0.5, 0.12)
                gun.cylinder(black, -1.6, 6, s * 1.6, 0.1, 3.6)
                gun.cylinder(c, -1.6, 7.8, s * 1.6, 0.15, 0.4, 'y', true)
            }
        }
        if (id === 1) gun.cylinder(dark, -1.7, 6, 1, 0.085, 3)
        return { root, barrel: barrel.group, body: base.finish(), gun: gun.finish() }
    }
    return { bot, mesh, assembly, metal, glow }
}
