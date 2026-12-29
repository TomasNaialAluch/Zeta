import * as THREE from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {ball, flake, leaf, star, stick, thread} from './geometries'
import {sampleWord} from './letters'

/**
 * ZETA escrita con miles de especias en 3D.
 *  - Entrada: los granos llegan girando en remolino y arman la palabra, letra por letra.
 *  - Mouse o dedo: los granos se apartan a su paso y vuelven a su lugar.
 *  - Click o toque: la letra tocada salta.
 *  - Scroll: la palabra se desarma y cae.
 * Todo el movimiento se calcula en la placa de video (ver GRAIN), así que la cantidad de granos casi no pesa.
 */

// ── Para probar otras estéticas, se toca acá ──
const GAP = 0.021 // distancia entre granos (menos = más granos)
const LOOSE = 170 // especias sueltas que flotan alrededor
const FORM_S = 2.6 // segundos que tarda cada grano en llegar
const TRAIL = 6

type Kind = 'grain' | 'pepper' | 'pink' | 'flake' | 'thread' | 'leaf' | 'stick' | 'star'
/** [especia, cuántas de cada 100 en la capa de adelante, tamaño, colores] */
type Mix = [Kind, number, number, string[]][]
const LETTERS: Mix[] = [
  // Z: ajíes y pimienta rosa
  [['grain', 56, 0.0155, ['#c22a12', '#a1190c', '#d9451c']], ['flake', 34, 0.034, ['#cf2a12', '#a81a0c', '#e2491d']], ['pink', 10, 0.021, ['#cf3530', '#b3222b', '#dd5140']]],
  // E: cúrcuma, mostaza y azafrán
  [['grain', 73, 0.0165, ['#eb9c0c', '#f7b51f', '#d67f08']], ['pink', 9, 0.018, ['#efb52e', '#dd9a18']], ['thread', 18, 0.062, ['#d8470a', '#e5630b', '#c03607']]],
  // T: orégano y pimienta verde
  [['grain', 52, 0.0155, ['#6b8f28', '#4d741e', '#86aa38']], ['leaf', 36, 0.044, ['#6f9a2c', '#4a7822', '#8db544', '#5c8729']], ['pepper', 12, 0.021, ['#73903a', '#566f28']]],
  // A: canela, pimientas y anís estrella
  [['grain', 68, 0.0165, ['#a65a28', '#83431b', '#bf7438']], ['stick', 10, 0.062, ['#a5561f', '#8b4517', '#b86c31']], ['pepper', 20, 0.022, ['#cdb48c', '#643a1f', '#ab8557']], ['star', 2, 0.072, ['#8e4c20', '#743b16']]],
]
export const LETTER_COLORS = ['hsl(8 82% 62%)', 'hsl(43 90% 63%)', 'hsl(86 58% 60%)', 'hsl(28 55% 58%)']

const SHAPES: Record<Kind, () => THREE.BufferGeometry> = {
  grain: () => ball(1, 0.35),
  pepper: () => ball(2, 0.2),
  pink: () => ball(2, 0),
  flake, thread, leaf, stick, star,
}
const SHINE: Record<Kind, number> = {grain: 0.85, pepper: 0.7, pink: 0.32, flake: 0.42, thread: 0.55, leaf: 0.75, stick: 0.75, star: 0.6}

/** Posición y giro de cada grano. Se comparte entre lo que se ve y su sombra. */
const GRAIN = /* glsl */ `
attribute vec3 aHome;
attribute vec4 aSeed;
attribute vec3 aTint;
attribute vec3 aInfo; // tamaño, letra, suelto
uniform float uTime, uForm, uScroll, uDrift;
uniform vec3 uTrail[${TRAIL}];
uniform vec3 uTap;
varying vec3 vTint;
varying vec3 vGrain;

mat3 turn(vec3 axis, float a) {
  float s = sin(a), c = cos(a), o = 1.0 - c;
  return mat3(
    o*axis.x*axis.x + c, o*axis.x*axis.y - axis.z*s, o*axis.z*axis.x + axis.y*s,
    o*axis.x*axis.y + axis.z*s, o*axis.y*axis.y + c, o*axis.y*axis.z - axis.x*s,
    o*axis.z*axis.x - axis.y*s, o*axis.y*axis.z + axis.x*s, o*axis.z*axis.z + c);
}

void placeGrain(out mat3 rot, out vec3 at) {
  float loose = aInfo.z;
  float spin = aSeed.w * 6.283;
  vec3 p = aHome;

  // Flotar: apenas, para que la palabra respire. Los sueltos viajan más.
  float wob = uTime * (0.5 + aSeed.x * 0.5) + aSeed.y * 40.0;
  p += vec3(sin(wob), cos(wob * 0.9), sin(wob * 0.7)) * mix(0.004, 0.09, loose) * uDrift;
  spin += loose * uTime * (aSeed.x - 0.5) * 1.2 * uDrift;

  // Entrada en remolino.
  float k = clamp((uForm - aInfo.y * 0.28 - aSeed.x * 0.9) / ${FORM_S.toFixed(1)}, 0.0, 1.0);
  float e = 1.0 - pow(1.0 - k, 4.0);
  float a0 = aSeed.y * 6.283;
  float r0 = 2.4 + aSeed.z * 3.2;
  p = mix(vec3(cos(a0) * r0, sin(a0) * r0, (aSeed.w - 0.35) * 4.0), p, e);
  float sw = (1.0 - e) * 3.6;
  p.xy = mat2(cos(sw), sin(sw), -sin(sw), cos(sw)) * p.xy;
  spin += (1.0 - e) * 9.0;

  // Estela del mouse: aparta y levanta.
  for (int i = 0; i < ${TRAIL}; i++) {
    vec2 d = p.xy - uTrail[i].xy;
    float f = exp(-dot(d, d) * 26.0) * uTrail[i].z;
    p.xy += normalize(d + 0.0001) * f * (0.07 + 0.09 * aSeed.x);
    p.z += f * (0.05 + 0.3 * aSeed.z);
    spin += f * 1.6 * (aSeed.y - 0.3);
  }

  // Salto al tocar.
  vec2 td = aHome.xy - uTap.xy;
  float jump = exp(-dot(td, td) * 3.2) * uTap.z * exp(1.0 - uTap.z * 3.0) * 3.0;
  p.xy += normalize(td + 0.0001) * jump * (0.1 + 0.55 * aSeed.x);
  p.z += jump * (0.2 + 1.1 * aSeed.z);
  spin += jump * 5.0 * (aSeed.y - 0.5);

  // Scroll: se desarma y cae.
  float s = clamp((uScroll - aSeed.x * 0.3) / 0.7, 0.0, 1.0);
  s = s * s * (3.0 - 2.0 * s);
  float b0 = aSeed.y * 6.283;
  p.xy += vec2(cos(b0) * 1.5, sin(b0) * 0.5) * s * (0.3 + aSeed.z);
  p.y -= s * s * (0.8 + 1.7 * aSeed.w);
  p.z += s * (aSeed.z * 3.0 - 0.7);
  spin += s * 7.0 * (aSeed.w + 0.3);

  vec3 axis = normalize(aSeed.xyz - 0.5 + vec3(0.001, 0.002, 0.003));
  rot = turn(axis, spin);
  at = p;
  // Los de atrás quedan en penumbra: da volumen sin costo.
  float shade = mix(0.3, 1.0, smoothstep(-0.12, 0.07, aHome.z));
  vTint = aTint * mix(1.0, mix(1.0, shade, e * (1.0 - s)), 1.0 - loose);
}
`

/** Manchitas propias de cada grano, para que no parezcan de plástico. */
const SPECKLE = /* glsl */ `
varying vec3 vTint;
varying vec3 vGrain;
float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float smooth3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float speckle(vec3 p) { return 0.55 + 0.6 * smooth3(p * 3.5) + 0.25 * smooth3(p * 9.0); }
`

export type SpiceScene = {
  resize: (stage: DOMRect, host: DOMRect) => void
  /** Coordenadas en px dentro del hero. */
  pointer: (x: number, y: number) => void
  /** Devuelve qué letra se tocó, o null si fue afuera de la palabra. */
  tap: (x: number, y: number) => number | null
  scroll: (progress: number) => void
  start: () => void
  run: (on: boolean) => void
  dispose: () => void
}

type Options = {canvas: HTMLCanvasElement; family: string; small: boolean; calm: boolean; stacked: boolean}

/** `calm`: con "reducir movimiento" la palabra aparece armada y solo responde a lo que hace la persona. */
export function createSpiceScene({canvas, family, small, calm, stacked}: Options): SpiceScene {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'high-performance'})
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = !small
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75)

  const low = small ? 1.25 : 1 // definición mínima, para equipos lentos

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = env.texture
  scene.environmentIntensity = 0.3
  pmrem.dispose()

  const sun = new THREE.DirectionalLight('#fff0dc', 3.4)
  sun.position.set(-2.2, 2.8, 3.4)
  sun.castShadow = !small
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0015
  sun.shadow.normalBias = 0.008
  Object.assign(sun.shadow.camera, {left: -2.4, right: 2.4, top: 1.8, bottom: -1.8, near: 0.5, far: 12})
  const rim = new THREE.DirectionalLight('#ff9a4d', 1.6)
  rim.position.set(3, -1, 1.2)
  const lamp = new THREE.PointLight('#ffd9a0', 0, 2.4, 1.6) // luz cálida que acompaña al mouse
  scene.add(sun, rim, lamp)

  const uniforms = {
    uTime: {value: 0},
    uForm: {value: calm ? 99 : 0},
    uScroll: {value: 0},
    uDrift: {value: calm ? 0 : 1},
    uTrail: {value: Array.from({length: TRAIL}, () => new THREE.Vector3(99, 99, 0))},
    uTap: {value: new THREE.Vector3(99, 99, 9)},
  }
  const patch = (shader: {vertexShader: string; fragmentShader: string; uniforms: object}, lit: boolean) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', `${GRAIN}\nvoid main() {\nmat3 gRot; vec3 gAt; placeGrain(gRot, gAt); vGrain = position + aSeed.xyz * 9.0;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = gRot * normal;')
      .replace('#include <begin_vertex>', 'vec3 transformed = gRot * (position * aInfo.x) + gAt;')
    if (!lit) return
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${SPECKLE}\nvoid main() {`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vTint * speckle(vGrain);')
  }

  const random = mulberry(7)
  const word = sampleWord(family, stacked ? ['ZE', 'TA'] : ['ZETA'], small ? GAP * 1.12 : GAP, small ? 2 : 3, random)
  const group = new THREE.Group()
  scene.add(group)

  // Reparto: cada punto recibe una especia de la mezcla de su letra.
  const bins = new Map<Kind, number[]>() // home3 seed4 tint3 info3
  const color = new THREE.Color()
  const put = (kind: Kind, home: [number, number, number], size: number, tint: string, letter: number, loose: number) => {
    color.set(tint).offsetHSL((random() - 0.5) * 0.02, 0, (random() - 0.5) * 0.09)
    if (!bins.has(kind)) bins.set(kind, [])
    bins.get(kind)!.push(...home, random(), random(), random(), random(), color.r, color.g, color.b, size * (0.78 + random() * 0.5), letter, loose)
  }
  const pick = <T,>(list: T[]) => list[(random() * list.length) | 0]
  for (const s of word.spots) {
    const mix = LETTERS[s.letter]
    let roll = random() * 100
    // Atrás van solo granos: las piezas grandes se lucen adelante.
    const [kind, , size, tints] = s.front ? mix.find(([, share]) => (roll -= share) < 0) ?? mix[0] : mix[0]
    put(kind, [s.x, s.y, s.z], size, pick(tints), s.letter, 0)
  }
  const loose = small ? LOOSE * 0.45 : LOOSE
  for (let i = 0; i < loose; i++) {
    const letter = (random() * 4) | 0
    const [kind, , size, tints] = pick(LETTERS[letter])
    // Flotan alrededor de la palabra; las que quedarían detrás del texto se corren hacia la derecha.
    const y = (random() - 0.52) * word.height * (stacked ? 1.15 : 2)
    const low = y < -0.5 * word.height
    const x = low ? (1 + random() * 0.5) * word.width : (random() - 0.42) * word.width * 1.8
    put(kind, [x, y, -1.1 + random() * 1.6], size * 1.15, pick(tints), letter, 1)
  }

  const trash: {dispose: () => void}[] = [env, renderer]
  bins.forEach((flat, kind) => {
    const base = SHAPES[kind]()
    const geo = new THREE.InstancedBufferGeometry()
    geo.index = base.index
    geo.setAttribute('position', base.attributes.position)
    geo.setAttribute('normal', base.attributes.normal)
    const buffer = new THREE.InstancedInterleavedBuffer(new Float32Array(flat), 13)
    geo.setAttribute('aHome', new THREE.InterleavedBufferAttribute(buffer, 3, 0))
    geo.setAttribute('aSeed', new THREE.InterleavedBufferAttribute(buffer, 4, 3))
    geo.setAttribute('aTint', new THREE.InterleavedBufferAttribute(buffer, 3, 7))
    geo.setAttribute('aInfo', new THREE.InterleavedBufferAttribute(buffer, 3, 10))
    geo.instanceCount = flat.length / 13
    const flat2 = kind === 'flake' || kind === 'leaf' || kind === 'stick' || kind === 'star'
    const mat = new THREE.MeshStandardMaterial({roughness: SHINE[kind], side: flat2 ? THREE.DoubleSide : THREE.FrontSide})
    mat.onBeforeCompile = (s) => patch(s, true)
    const mesh = new THREE.Mesh(geo, mat)
    mesh.frustumCulled = false // la posición real la decide la placa
    if (!small) {
      const depth = new THREE.MeshDepthMaterial({side: THREE.DoubleSide})
      depth.onBeforeCompile = (s) => patch(s, false)
      mesh.customDepthMaterial = depth
      mesh.castShadow = mesh.receiveShadow = true
      trash.push(depth)
    }
    group.add(mesh)
    trash.push(geo, mat)
  })

  // ── Encuadre: en z=0, la palabra ocupa justo el lugar que le deja el texto ──
  let host = new DOMRect(0, 0, 1, 1)
  let unit = 1 // px por unidad
  let center = {x: 0, y: 0}
  const resize = (stage: DOMRect, box: DOMRect) => {
    host = box
    unit = Math.min(stage.width / word.width, stage.height / word.height)
    center = {
      // En compu, alineada con el texto; en celular, al medio.
      x: stage.left - box.left + (stacked ? stage.width / 2 : (word.width * unit) / 2),
      y: stage.top - box.top + stage.height / 2,
    }
    renderer.setPixelRatio(ratio)
    renderer.setSize(box.width, box.height, false)
    camera.aspect = box.width / box.height
    camera.position.z = box.height / unit / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    // La cámara mira de frente al centro de la palabra; el corrimiento se hace en la proyección, sin deformar.
    camera.setViewOffset(box.width, box.height, box.width / 2 - center.x, box.height / 2 - center.y, box.width, box.height)
    draw()
  }
  const local = (x: number, y: number) => ({x: (x - center.x) / unit, y: (center.y - y) / unit})

  // ── Mouse ──
  const target = new THREE.Vector3(99, 99, 0)
  const head = new THREE.Vector2(99, 99)
  const tilt = {x: 0, y: 0, tx: 0, ty: 0}
  let energy = 0
  const pointer = (x: number, y: number) => {
    const p = local(x, y)
    if (target.x > 90) head.set(p.x, p.y)
    energy = Math.min(1, energy + Math.hypot(p.x - target.x, p.y - target.y) * 2.2)
    target.set(p.x, p.y, 0)
    tilt.tx = (x / host.width - 0.5) * 0.16
    tilt.ty = (y / host.height - 0.5) * 0.1
  }

  let tapAt = -9
  const tap = (x: number, y: number) => {
    const p = local(x, y)
    let best = 0.12 ** 2
    let letter: number | null = null
    for (const s of word.spots) {
      const d = (s.x - p.x) ** 2 + (s.y - p.y) ** 2
      if (s.front && d < best) { best = d; letter = s.letter }
    }
    if (letter === null) return null
    tapAt = uniforms.uTime.value
    uniforms.uTap.value.set(p.x, p.y, 0)
    return letter
  }

  // ── Bucle ──
  let frame = 0
  let last = 0
  let started = calm
  let scrollTo = 0
  let slow = 0
  let seen = 0
  const draw = () => renderer.render(scene, camera)
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const raw = last ? (now - last) / 1000 : 0.016
    last = now
    const dt = Math.min(raw, 0.25) // en un equipo lento salta cuadros, pero no va en cámara lenta
    const ease = (speed: number) => 1 - Math.exp(-speed * dt)
    uniforms.uTime.value += dt
    if (started && !calm) uniforms.uForm.value += dt
    uniforms.uScroll.value += (scrollTo - uniforms.uScroll.value) * ease(9)
    uniforms.uTap.value.z = uniforms.uTime.value - tapAt

    head.x += (target.x - head.x) * ease(14)
    head.y += (target.y - head.y) * ease(14)
    energy *= Math.exp(-1.5 * dt)
    const trail = uniforms.uTrail.value
    trail[0].set(head.x, head.y, 0.25 + energy)
    for (let i = 1; i < TRAIL; i++) {
      trail[i].x += (trail[i - 1].x - trail[i].x) * ease(11)
      trail[i].y += (trail[i - 1].y - trail[i].y) * ease(11)
      trail[i].z = energy * (1 - i / TRAIL)
    }
    lamp.position.set(head.x, head.y, 0.55)
    lamp.intensity += ((target.x < 90 ? 1.3 : 0) - lamp.intensity) * ease(3)
    tilt.x += (tilt.tx - tilt.x) * ease(3)
    tilt.y += (tilt.ty - tilt.y) * ease(3)
    const sway = calm ? 0 : Math.sin(uniforms.uTime.value * 0.35) * 0.035
    group.rotation.set(tilt.y, tilt.x + sway, 0)
    draw()

    // Equipos lentos: si no llega a unos 35 cuadros por segundo, baja la definición y saca las sombras.
    if (++seen > 20) slow += raw > 0.028 ? 1 : -1
    if (slow < 0) slow = 0
    if (slow > 40 && ratio > low) {
      slow = 0
      ratio = low
      renderer.setPixelRatio(ratio)
      renderer.setSize(host.width, host.height, false)
      sun.castShadow = false
    }
  }

  return {
    resize, pointer, tap,
    scroll: (p) => { scrollTo = p },
    start: () => { started = true },
    run: (on) => {
      cancelAnimationFrame(frame)
      last = 0
      if (on) frame = requestAnimationFrame(tick)
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      trash.forEach((t) => t.dispose())
      renderer.forceContextLoss() // el navegador permite pocas escenas 3D a la vez
    },
  }
}

/** Azar con semilla: la palabra se arma igual en cada visita. */
function mulberry(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
