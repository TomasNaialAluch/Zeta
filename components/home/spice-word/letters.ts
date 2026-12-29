/**
 * Convierte ZETA, escrita con la tipografía del sitio, en puntos donde apoyar cada grano.
 * Unidad: 1 = alto de la letra. El origen queda en el centro de la palabra.
 */

export type Spot = {x: number; y: number; z: number; letter: number; front: boolean}
export type Word = {spots: Spot[]; width: number; height: number}

const PX = 300 // alto de la letra en el lienzo de muestreo
const THICKEN = 15 // engorda los trazos finos, que si no quedan con un solo grano de ancho
const DEPTH = 0.1

/** `rows` reparte las letras en renglones: ['ZETA'] o ['ZE', 'TA']. */
export function sampleWord(family: string, rows: string[], gap: number, layers: number, random: () => number): Word {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', {willReadFrequently: true})!
  const font = `${PX / 0.7}px ${family}`
  ctx.font = font
  const pad = 40
  const lineH = PX * 1.16
  const widths = rows.map((r) => ctx.measureText(r).width)
  canvas.width = Math.ceil(Math.max(...widths)) + pad * 2
  canvas.height = Math.ceil(lineH * rows.length) + pad * 2
  const {width: W, height: H} = canvas
  ctx.font = font
  ctx.lineWidth = THICKEN
  ctx.lineJoin = 'round'

  const found: (Spot & {px: number; py: number})[] = []
  let box = {l: W, r: 0, t: H, b: 0}
  let letter = 0
  rows.forEach((row, ri) => {
    for (let i = 0; i < row.length; i++) {
      ctx.clearRect(0, 0, W, H)
      const x = (W - widths[ri]) / 2 + ctx.measureText(row.slice(0, i + 1)).width - ctx.measureText(row[i]).width
      const y = pad + PX + ri * lineH
      ctx.fillText(row[i], x, y)
      ctx.strokeText(row[i], x, y)
      const data = ctx.getImageData(0, 0, W, H).data
      const inside = (px: number, py: number) => data[((py | 0) * W + (px | 0)) * 4 + 3] > 128
      const ink: number[] = []
      for (let p = 0; p < W * H; p++) {
        if (data[p * 4 + 3] <= 128) continue
        ink.push(p)
        const px = p % W
        const py = (p / W) | 0
        box = {l: Math.min(box.l, px), r: Math.max(box.r, px), t: Math.min(box.t, py), b: Math.max(box.b, py)}
      }
      // Los granos se tiran al azar y se descartan los que caen pegados a otro: cubre parejo sin verse en grilla.
      for (let layer = 0; layer < layers; layer++) {
        const cell = gap * PX
        const grid = new Map<number, [number, number]>()
        for (let n = 0; n < ink.length * 0.7; n++) {
          const p = ink[(random() * ink.length) | 0]
          const px = (p % W) + random()
          const py = ((p / W) | 0) + random()
          const gx = (px / cell) | 0
          const gy = (py / cell) | 0
          let free = true
          for (let a = -1; a <= 1 && free; a++) for (let b = -1; b <= 1; b++) {
            const q = grid.get((gy + b) * 4096 + gx + a)
            if (q && (q[0] - px) ** 2 + (q[1] - py) ** 2 < cell * cell) { free = false; break }
          }
          if (!free) continue
          grid.set(gy * 4096 + gx, [px, py])
          // Abombada: los bordes de la letra quedan más atrás que el centro del trazo.
          const e = 9
          const core = (+inside(px - e, py) + +inside(px + e, py) + +inside(px, py - e) + +inside(px, py + e)) / 4
          const front = layer === 0
          const z = DEPTH * (front ? 0.35 + 0.65 * core : 0.1 - layer * 0.55) + (random() - 0.5) * 0.03
          found.push({x: 0, y: 0, z, px, py, letter, front})
        }
      }
      letter++
    }
  })
  const cx = (box.l + box.r) / 2
  const cy = (box.t + box.b) / 2
  return {
    spots: found.map(({px, py, z, letter: l, front}) => ({x: (px - cx) / PX, y: (cy - py) / PX, z, letter: l, front})),
    width: (box.r - box.l) / PX,
    height: (box.b - box.t) / PX,
  }
}
