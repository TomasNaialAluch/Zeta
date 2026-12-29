import * as THREE from 'three'

/**
 * Las especias, modeladas a mano con pocos triángulos: hay miles en pantalla.
 * Todas miden alrededor de 1 de radio; el tamaño final lo pone cada grano.
 */

/** Ruido barato y repetible: el mismo punto siempre da el mismo valor, así no se abren las costuras. */
const noise = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453
  return s - Math.floor(s)
}

/** Grano redondo; con `wrinkle` queda arrugado como la pimienta. */
export function ball(detail: number, wrinkle: number) {
  const geo = new THREE.IcosahedronGeometry(1, detail)
  const pos = geo.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const n = noise(Math.round(v.x * 50), Math.round(v.y * 50), Math.round(v.z * 50))
    v.multiplyScalar(1 - wrinkle * n)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  // Sin arrugas, normales suaves (brilla); con arrugas, facetas.
  if (wrinkle) geo.computeVertexNormals()
  return geo
}

/** Escama de ají: un pedacito irregular y curvado. */
export function flake() {
  const sides = 7
  const pos = [0, 0, 0.22]
  const index: number[] = []
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2
    const r = 0.72 + 0.5 * noise(i, 3, 7)
    pos.push(Math.cos(a) * r, Math.sin(a) * r * 0.72, -0.3 * Math.cos(a) ** 2 * r)
    index.push(0, i + 1, ((i + 1) % sides) + 1)
  }
  return build(pos, index)
}

/** Hebra de azafrán: finita, curva y más ancha en una punta. */
export function thread() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1, -0.18, 0),
    new THREE.Vector3(-0.35, 0.2, 0.12),
    new THREE.Vector3(0.3, -0.05, -0.1),
    new THREE.Vector3(1, 0.24, 0.06),
  ])
  const geo = new THREE.TubeGeometry(curve, 9, 0.085, 4)
  const pos = geo.attributes.position
  const c = new THREE.Vector3()
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    const t = Math.floor(i / 5) / 9
    curve.getPointAt(t, c)
    v.fromBufferAttribute(pos, i).sub(c).multiplyScalar(0.55 + t * 1.1).add(c)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  return geo
}

/** Hoja de orégano: en punta, con la nervadura marcada. */
export function leaf() {
  const pos: number[] = []
  const index: number[] = []
  const rows = 6
  for (let i = 0; i <= rows; i++) {
    const t = i / rows
    const w = Math.sin(Math.PI * t ** 0.8) * 0.5
    const lift = 0.35 * Math.sin(t * Math.PI)
    pos.push(t * 2 - 1, -w, lift + w * 0.45, t * 2 - 1, 0, lift, t * 2 - 1, w, lift + w * 0.45)
    if (i < rows) {
      const a = i * 3
      index.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5)
    }
  }
  return build(pos, index)
}

/** Canela en rama: una lámina enrollada desde los dos bordes. */
export function stick() {
  const pos: number[] = []
  const index: number[] = []
  const n = 22
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * 2 - 1
    const a = t * Math.PI * 1.75
    const r = 0.27 * (1 - 0.62 * Math.abs(t) ** 1.6)
    // Los dos rollos se separan apenas hacia los costados.
    const y = Math.sin(a) * r + t * 0.16
    const z = Math.cos(a) * r
    pos.push(-1, y, z, 1, y, z)
    if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  return build(pos, index)
}

/** Anís estrella: ocho pétalos abiertos con su semilla. */
export function star() {
  const pos: number[] = []
  const index: number[] = []
  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2
    const len = 0.85 + 0.2 * noise(p, 1, 1)
    const at = (r: number, side: number, z: number) => {
      pos.push(Math.cos(a) * r - Math.sin(a) * side, Math.sin(a) * r + Math.cos(a) * side, z)
    }
    const o = pos.length / 3
    at(0.06, 0, 0); at(0.55, -0.17, 0.16); at(0.55, 0, -0.14); at(0.55, 0.17, 0.16); at(len, 0, 0.1); at(0.5, 0, 0.02)
    index.push(o, o + 2, o + 1, o, o + 3, o + 2, o + 1, o + 2, o + 4, o + 2, o + 3, o + 4)
    index.push(o, o + 1, o + 5, o + 1, o + 4, o + 5, o + 4, o + 3, o + 5, o + 3, o, o + 5)
  }
  return build(pos, index)
}

function build(pos: number[], index: number[]) {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}
