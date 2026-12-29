'use client'
import {useEffect, useRef} from 'react'

/**
 * Línea hecha con granos de especia que recorre una lista de bloques: acompaña el ejemplo de cada
 * uno (`data-spice-bar`), baja por el margen y cruza entre bloque y bloque. Ese cruce los divide y,
 * a la vez, los une: ahí se mezclan la especia del que termina y la del que empieza.
 *
 * Se va volcando a medida que se baja por la página. Va dentro de un contenedor `relative`, encima
 * de los bloques (`data-spice-block`, con el número de fila de la especia en la hoja de granos).
 * La hoja sale de assets-src/granos-especias.py.
 */

const SHEET = '/especias/granos.webp'
const CELL = 40
const COLS = 24
const MAX_PIXELS = 9e6 // tope del lienzo, para no gastar memoria de más en pantallas grandes

type Point = {x: number; y: number}
type Grain = Point & {at: number; size: number; angle: number; row: number; col: number; alpha: number}

/** Azar con semilla: la línea queda igual cada vez que se vuelve a dibujar. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export default function SpiceLine() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const root = canvas.parentElement!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sheet = new Image()

    let grains: Grain[] = []
    let track: {at: number; y: number}[] = []
    let head = 0 // hasta dónde se volcó, en px de recorrido
    let drawn = 0
    let frame = 0
    let last = 0
    let layout = ''

    /** Mide los bloques y reparte los granos a lo largo del recorrido. */
    function build() {
      const box = root.getBoundingClientRect()
      const blocks = Array.from(root.querySelectorAll<HTMLElement>('[data-spice-block]')).map((el) => {
        const block = el.getBoundingClientRect()
        const bar = el.querySelector('[data-spice-bar]')!.getBoundingClientRect()
        const column = el.querySelector('[data-spice-column]')!.getBoundingClientRect()
        return {
          row: Number(el.dataset.spiceBlock),
          top: block.top - box.top,
          bottom: block.bottom - box.top,
          bar: {x: bar.left - box.left + 6, top: bar.top - box.top, bottom: bar.bottom - box.top},
          margin: column.left - box.left + (bar.left - column.left) / 2,
        }
      })
      const next = JSON.stringify([box.width, box.height, blocks])
      if (next === layout) return false
      layout = next

      const random = seeded(29)
      const normal = () => (random() + random() + random() + random() - 2) * 1.1
      grains = []
      track = []
      const fine = box.width < 768 ? 0.72 : 1 // en celular el margen es angosto
      let at = 0
      let from: Point | null = null

      const drop = (x: number, y: number, when: number, row: number, spread: number, big: boolean) =>
        grains.push({
          x: x + normal() * spread * fine,
          y: y + normal() * spread * fine,
          at: when,
          size: (big ? 5 + random() * 5.5 : 1.6 + random() * 2.6) * (fine + 1) / 2,
          angle: random() * Math.PI * 2,
          row,
          col: Math.floor(random() * COLS),
          alpha: big ? 1 : 0.55 + random() * 0.45,
        })
      const sprinkle = (x: number, y: number, when: number, row: () => number, density: number) => {
        if (random() < 0.85 * density) drop(x, y, when, row(), 3, true)
        if (random() < density) drop(x, y, when, row(), 5, false)
        if (random() < 0.28 * density) drop(x, y, when, row(), 13, false)
      }
      /** Avanza en curva suave hasta `to`, soltando granos en cada píxel. */
      const pour = (to: Point, row: (progress: number) => number, bend?: [Point, Point]) => {
        const start = from!
        const [a, b] = bend ?? [start, to]
        const length = Math.hypot(to.x - start.x, to.y - start.y) * (bend ? 1.12 : 1)
        const steps = Math.max(1, Math.round(length))
        for (let i = 0; i < steps; i++) {
          const t = i / steps
          const u = 1 - t
          const mix = (k: 'x' | 'y') =>
            bend ? u * u * u * start[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t * t * t * to[k] : u * start[k] + t * to[k]
          const y = mix('y')
          sprinkle(mix('x'), y, at, () => row(t), 1)
          track.push({at, y})
          at++
        }
        from = to
      }
      /** De una vertical a otra: sale y llega derecho. */
      const shift = (to: Point, row: () => number) => {
        const half = (from!.y + to.y) / 2
        pour(to, row, [{x: from!.x, y: half}, {x: to.x, y: half}])
      }

      blocks.forEach((block, i) => {
        const {row, bar, margin} = block
        const own = () => row
        if (from) {
          pour({x: margin, y: bar.top - 34}, own)
          shift({x: bar.x, y: bar.top + 28}, own)
        } else from = {x: bar.x, y: bar.top}
        const following = blocks[i + 1]
        if (!following) {
          pour({x: bar.x, y: bar.bottom}, own)
          return
        }
        pour({x: bar.x, y: bar.bottom - 26}, own)
        shift({x: margin, y: bar.bottom + 36}, own)

        // El cruce: de borde a borde, con las dos especias mezclándose en el medio.
        const y = (block.bottom + following.top) / 2
        const blend = (progress: number) => (random() < Math.min(1, Math.max(0, (progress - 0.2) / 0.6)) ? following.row : row)
        const across = Math.abs(following.margin - margin) > 60
        const enter = at + Math.max(0, y - from!.y)
        if (across) {
          const side = Math.sign(following.margin - margin)
          const r = 26
          pour({x: margin, y: y - r}, own)
          pour({x: margin + side * r, y}, own, [{x: margin, y: y - r * 0.4}, {x: margin + side * r * 0.4, y}])
          pour({x: following.margin - side * r, y}, blend)
          pour({x: following.margin, y: y + r}, () => following.row, [
            {x: following.margin - side * r * 0.4, y},
            {x: following.margin, y: y + r * 0.4},
          ])
          for (let x = 0; x < box.width; x++) {
            const before = (margin - x) * side
            const after = (x - following.margin) * side
            const out = Math.max(before, after)
            if (out < 0) continue
            const when = before > 0 ? enter + before : at + after
            sprinkle(x, y, when, () => (before > 0 ? row : following.row), 1)
          }
        } else {
          pour({x: margin, y}, own)
          for (let x = 0; x < box.width; x++) sprinkle(x, y, enter + Math.abs(x - margin), () => blend(x / box.width), 1)
          pour({x: margin, y: y + 1}, own)
        }
      })
      grains.sort((a, b) => a.at - b.at)

      const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (box.width * box.height)))
      canvas.width = Math.round(box.width * scale)
      canvas.height = Math.round(box.height * scale)
      drawn = 0
      return true
    }

    function paint() {
      const scale = canvas.width / root.clientWidth
      for (; drawn < grains.length && grains[drawn].at <= head; drawn++) {
        const {x, y, size, angle, row, col, alpha} = grains[drawn]
        const cos = Math.cos(angle) * scale
        const sin = Math.sin(angle) * scale
        ctx!.setTransform(cos, sin, -sin, cos, x * scale, y * scale)
        ctx!.globalAlpha = alpha
        ctx!.drawImage(sheet, col * CELL, row * CELL, CELL, CELL, -size / 2, -size / 2, size, size)
      }
    }

    /** Hasta dónde tiene que llegar la línea según lo que se ve en pantalla. */
    function target() {
      const limit = window.innerHeight * 0.82 - root.getBoundingClientRect().top
      const end = grains.length ? grains[grains.length - 1].at : 0
      if (still || !track.length || limit >= track[track.length - 1].y) return limit > 0 || still ? end : 0
      let low = 0
      let high = track.length
      while (low < high) {
        const mid = (low + high) >> 1
        if (track[mid].y < limit) low = mid + 1
        else high = mid
      }
      return low ? track[low - 1].at : 0
    }

    function tick(now: number) {
      frame = 0
      const goal = target()
      if (goal <= head) return
      const elapsed = Math.min(0.05, (now - last) / 1000 || 0.016)
      last = now
      head = still ? goal : Math.min(goal, head + Math.max(700, (goal - head) * 3.5) * elapsed)
      paint()
      if (head < goal) frame = requestAnimationFrame(tick)
    }
    const wake = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const measure = () => {
      if (build()) paint()
      wake()
    }

    const observer = new ResizeObserver(measure)
    sheet.onload = () => {
      root.dataset.spiceReady = '' // recién ahora se esconde la barra lisa de respaldo
      observer.observe(root)
      window.addEventListener('scroll', wake, {passive: true})
    }
    sheet.src = SHEET
    return () => {
      sheet.onload = null
      observer.disconnect()
      window.removeEventListener('scroll', wake)
      cancelAnimationFrame(frame)
      delete root.dataset.spiceReady
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 !m-0 h-full w-full" />
}
