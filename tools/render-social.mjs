// Render the same Baddie model for social previews and the README.
import * as T from 'three'
import { factory } from '../models.js'
import { mkdirSync, writeFileSync } from 'node:fs'

import baddie from './baddie.json' with { type: 'json' }

// Keep the approved design available for offline builds without a database.
const scene = new T.Scene()
const mech = factory(scene).bot(undefined, undefined, baddie)
mech.barrel.rotation.z = 0.14
mech.root.rotation.y = -1.55
mech.root.scale.setScalar(1.3)
mech.root.position.y = -new T.Box3().setFromObject(mech.root).min.y
// A layered display turntable, with inset rings and illuminated trim.
function platformPart(geometry, color, y, emissive = false) {
    const material = emissive ? new T.MeshBasicMaterial() : new T.MeshStandardMaterial()
    const tint = new T.Color(color)
    const colors = new Float32Array(geometry.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) {
        colors[i] = tint.r
        colors[i + 1] = tint.g
        colors[i + 2] = tint.b
    }
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    const part = new T.Mesh(geometry, material)
    part.position.y = y
    scene.add(part)
    return part
}
platformPart(new T.CylinderGeometry(8.1, 8.55, 0.65, 96), 0x243548, -0.38)
platformPart(new T.CylinderGeometry(8.55, 8.7, 0.22, 96), 0x111d2b, -0.82)
platformPart(new T.CylinderGeometry(8.13, 8.13, 0.1, 96), 0x354b60, -0.055)
function trim(radius, tube, y, color, emissive) {
    const geometry = new T.TorusGeometry(radius, tube, 8, 96)
    geometry.rotateX(Math.PI / 2)
    platformPart(geometry, color, y, emissive)
}
trim(8.32, 0.055, -0.64, 0x5de9ee, true)
trim(7.82, 0.045, 0.01, 0xff73c8, true)
trim(6.6, 0.025, 0.01, 0x598097, false)
scene.updateMatrixWorld(true)
// Keep the turntable's horizon level and use a lower viewing elevation.
const view = new T.Vector3(19, 11, 25).normalize()
const right = new T.Vector3(0, 1, 0).cross(view).normalize()
const up = view.clone().cross(right).normalize()
const key = new T.Vector3(0.4, 1, 0.6).normalize()
const rim = new T.Vector3(-0.6, 0.6, -1).normalize()
const triangles = []
const bounds = [Infinity, Infinity, -Infinity, -Infinity]
scene.traverse((obj) => {
    if (!obj.isMesh) return
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry
    const pos = geo.attributes.position
    const colors = geo.attributes.color
    for (let i = 0; i < pos.count; i += 3) {
        const points = [0, 1, 2].map((j) =>
            new T.Vector3().fromBufferAttribute(pos, i + j).applyMatrix4(obj.matrixWorld),
        )
        const normal = points[1]
            .clone()
            .sub(points[0])
            .cross(points[2].clone().sub(points[0]))
            .normalize()
        if (normal.dot(view) <= 0) continue
        const emissive = obj.material.isMeshBasicMaterial
        const light = emissive ? 1.15 : 0.29 + 0.82 * Math.max(0, normal.dot(key))
        const edge = emissive ? 0 : 0.35 * Math.max(0, normal.dot(rim))
        const color = new T.Color().fromBufferAttribute(colors, i)
        color.r = color.r * light + edge * 0.12
        color.g = color.g * light + edge * 0.7
        color.b = color.b * light + edge
        color.convertLinearToSRGB()
        const rgb = [color.r, color.g, color.b].map((v) => Math.round(Math.min(1, v) * 255))
        const xy = points.map((p) => [p.dot(right), -p.dot(up), p.dot(view)])
        for (const [x, y] of xy) {
            bounds[0] = Math.min(bounds[0], x)
            bounds[1] = Math.min(bounds[1], y)
            bounds[2] = Math.max(bounds[2], x)
            bounds[3] = Math.max(bounds[3], y)
        }
        triangles.push([points.reduce((s, p) => s + p.dot(view), 0) / 3, xy, rgb])
    }
})
triangles.sort((a, b) => a[0] - b[0])
mkdirSync('.data', { recursive: true })
writeFileSync('.data/social-mesh.json', JSON.stringify({ bounds, triangles }))
