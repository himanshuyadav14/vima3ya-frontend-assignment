/**
 * Build a small scene in code and export to GLB (binary) for the viewer.
 * Run: node scripts/export-model.mjs
 *
 * GLTFExporter expects browser APIs; Node needs a minimal FileReader polyfill.
 */
import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { mkdirSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      Promise.resolve(blob.arrayBuffer()).then((ab) => {
        this.result = ab
        this.onload?.({ target: { result: ab } })
        this.onloadend?.({ target: { result: ab } })
      })
    }

    readAsDataURL(blob) {
      Promise.resolve(blob.arrayBuffer()).then((ab) => {
        const b64 = Buffer.from(ab).toString('base64')
        this.result = `data:application/octet-stream;base64,${b64}`
        this.onloadend?.({ target: { result: this.result } })
      })
    }
  }
}

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicDir = join(__dirname, '..', 'public')
mkdirSync(publicDir, { recursive: true })

const scene = new THREE.Scene()
scene.name = 'Vima3yaLogoScene'

const box = new THREE.Mesh(
  new THREE.BoxGeometry(0.55, 0.55, 0.55),
  new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    metalness: 0.35,
    roughness: 0.42,
  }),
)
box.position.set(-0.42, 0.28, 0)
box.castShadow = true
box.receiveShadow = true
scene.add(box)

const cyl = new THREE.Mesh(
  new THREE.CylinderGeometry(0.26, 0.26, 0.65, 28),
  new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    metalness: 0.25,
    roughness: 0.48,
  }),
)
cyl.position.set(0.45, 0.33, 0)
cyl.castShadow = true
scene.add(cyl)

const torus = new THREE.Mesh(
  new THREE.TorusGeometry(0.24, 0.085, 20, 56),
  new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.45,
    roughness: 0.32,
  }),
)
torus.position.set(0, 0.92, 0)
torus.rotation.x = Math.PI / 2
torus.castShadow = true
scene.add(torus)

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(4, 4),
  new THREE.MeshStandardMaterial({
    color: 0x1a1b22,
    metalness: 0.05,
    roughness: 0.9,
  }),
)
ground.rotation.x = -Math.PI / 2
ground.position.y = 0
ground.receiveShadow = true
scene.add(ground)

// GLTFExporter supports directional / point / spot only (no AmbientLight in glTF lights extension).
const key = new THREE.DirectionalLight(0xffffff, 1.2)
key.position.set(2.2, 4.5, 3.2)
key.target.position.set(0, 0, 0)
scene.add(key)
scene.add(key.target)

const fill = new THREE.DirectionalLight(0xa5b4fc, 0.35)
fill.position.set(-3, 2, -2)
fill.target.position.set(0, 0.3, 0)
scene.add(fill)
scene.add(fill.target)

async function main() {
  const exporter = new GLTFExporter()
  const result = await exporter.parseAsync(scene, { binary: true })
  const out = join(publicDir, 'model.glb')
  writeFileSync(out, Buffer.from(result))
  console.log('Wrote', out)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
