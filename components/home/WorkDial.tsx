'use client'
import {useCallback, useEffect, useRef, useState} from 'react'
import {usePageTransition} from '@/components/layout/PageTransition'
import type {Project} from '@/content/projects'
import {jumpTo} from '@/lib/smoothScroll'

/**
 * Índice de trabajos en forma de rueda (estilo selector de cámara). Marca la misma foto que está
 * elegida en la grilla de al lado (WorkArchive).
 * - Acompaña el scroll: al recorrer la sección va pasando de un trabajo a otro.
 * - Mouse: la letra crece según la cercanía del cursor (fisheye) y suena un "tic" en cada cambio.
 * - Click: la rueda hace un pulso, viaja hasta la foto si no está a la vista y abre el trabajo.
 * - Táctil: se arrastra el dedo y al soltar viaja a la foto elegida; un toque abre el trabajo.
 */

const SIZES = {
  desktop: {height: 640, radius: 760, rim: 56, base: 30, grow: 32, gap: 26},
  mobile: {height: 330, radius: 420, rim: 44, base: 24, grow: 20, gap: 24},
}
const TAP_PX = 8 // menos que esto entre apoyar y soltar es un toque, no un arrastre
const OPEN_MS = 260 // se deja ver el pulso antes de abrir

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

type Props = {projects: Project[]; active: number; onActive: (i: number) => void}

export default function WorkDial({projects, active, onActive}: Props) {
  const navigate = usePageTransition()
  const [size, setSize] = useState(SIZES.desktop)
  const [picked, setPicked] = useState<number | null>(null) // trabajo clickeado (animación)

  const wrap = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLAnchorElement | null)[]>([])
  const marks = useRef<(SVGLineElement | null)[]>([])
  const pointerY = useRef<number | null>(null) // null: nadie la está girando
  const shown = useRef(0) // posición suavizada, en trabajos
  const activeRef = useRef(active)
  const raf = useRef(0)
  const audio = useRef<AudioContext | null>(null)
  const travelling = useRef(false)
  const downAt = useRef<{x: number; y: number} | null>(null)

  const n = projects.length
  const {height, radius, rim} = size
  const row = height / (n + 0.4)
  const rowY = useCallback((i: number) => row * (i + 0.7), [row])
  const rimX = useCallback((y: number) => Math.sqrt(Math.max(radius * radius - (y - height / 2) ** 2, 0)) - radius + rim, [radius, height, rim])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const fit = () => setSize(mq.matches ? SIZES.mobile : SIZES.desktop)
    fit()
    mq.addEventListener('change', fit)
    return () => mq.removeEventListener('change', fit)
  }, [])

  /* ---------- sonido "tic" ---------- */
  const tick = useCallback((strong = false) => {
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext
      if (!AC) return
      audio.current ??= new AC()
      const ctx = audio.current
      if (ctx.state === 'suspended') ctx.resume()
      if (ctx.state !== 'running') return
      const t = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(strong ? 1500 : 2400, t)
      osc.frequency.exponentialRampToValueAtTime(strong ? 600 : 900, t + 0.03)
      gain.gain.setValueAtTime(strong ? 0.05 : 0.03, t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.05)
    } catch {
      /* sin audio, sin problema */
    }
    // Vibración corta en móviles que la soportan (Android); iOS ignora esto.
    try {
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(strong ? 14 : 6)
    } catch {
      /* noop */
    }
  }, [])

  /* ---------- acompaña el scroll mientras nadie la gira ---------- */
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      if (pointerY.current !== null || travelling.current) return
      const box = document.getElementById('work')?.getBoundingClientRect()
      if (!box || box.bottom < 0 || box.top > window.innerHeight) return
      // Arranca cuando la sección entra y termina cuando está por irse.
      const from = window.innerHeight * 0.45
      const t = (from - box.top) / Math.max(1, box.height - window.innerHeight * 0.35)
      onActive(Math.min(n - 1, Math.max(0, Math.floor(t * n))))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, {passive: true})
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [n, onActive])

  /* ---------- dibujo de la rueda (fisheye + arco), suavizado con rAF ---------- */
  const paint = useCallback(() => {
    const width = wrap.current?.clientWidth ?? 400
    const goal = pointerY.current !== null ? pointerY.current / row - 0.7 : activeRef.current
    shown.current += (goal - shown.current) * 0.3
    const settled = Math.abs(goal - shown.current) < 0.004
    if (settled) shown.current = goal

    for (let i = 0; i < n; i++) {
      const el = items.current[i]
      if (!el) continue
      const k = Math.exp(-(((i - shown.current) / 1.2) ** 2)) // 1 en el foco, cae hacia los costados
      const y = rowY(i)
      const x = rimX(y) + size.gap + k * 24
      const full = size.base + size.grow
      // Los nombres largos crecen hasta donde entran.
      const scale = Math.min((size.base + size.grow * k) / full, (width - x - 6) / el.offsetWidth)
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translateY(-50%) scale(${scale})`
      el.style.opacity = String(0.72 + 0.28 * k)
      marks.current[i]?.setAttribute('x2', String(rimX(y) + 16 + 18 * k))
    }
    raf.current = settled ? 0 : requestAnimationFrame(paint)
  }, [n, row, rowY, rimX, size])

  useEffect(() => {
    if (activeRef.current !== active) {
      activeRef.current = active
      if (pointerY.current !== null || travelling.current) tick()
    }
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(paint)
    return () => {
      cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [active, paint, tick])

  // Al cargar la tipografía cambian los anchos.
  useEffect(() => {
    document.fonts?.ready.then(() => {
      if (!raf.current) raf.current = requestAnimationFrame(paint)
    })
  }, [paint])

  /* ---------- girarla ---------- */
  const turn = (e: React.PointerEvent) => {
    if (travelling.current) return
    if (e.pointerType === 'touch' && !downAt.current) return
    const y = e.clientY - wrap.current!.getBoundingClientRect().top
    pointerY.current = Math.min(Math.max(y, rowY(0)), rowY(n - 1))
    onActive(Math.min(n - 1, Math.max(0, Math.round(pointerY.current / row - 0.7))))
    if (!raf.current) raf.current = requestAnimationFrame(paint)
  }
  const release = () => {
    pointerY.current = null
    downAt.current = null
    if (!raf.current) raf.current = requestAnimationFrame(paint)
  }
  const onUp = (e: React.PointerEvent) => {
    const start = downAt.current
    if (e.pointerType !== 'touch' || !start) return
    const i = activeRef.current
    release()
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < TAP_PX) return // el click abre el trabajo
    setPicked(i)
    travel(i, () => setPicked(null))
  }

  /* ---------- viaje hasta la foto ---------- */
  const travel = (i: number, done: () => void) => {
    tick(true)
    const box = document.getElementById(`work-${projects[i].slug}`)?.getBoundingClientRect()
    if (!box || (box.top >= 72 && box.bottom <= window.innerHeight)) return void setTimeout(done, OPEN_MS)
    travelling.current = true
    const from = window.scrollY
    const to = Math.max(0, box.top + from - Math.max(72, (window.innerHeight - box.height) / 2))
    // Viaje pedido a propósito por la persona: se anima siempre, incluso con "reducir movimiento".
    const dur = Math.min(900, 400 + Math.abs(to - from) * 0.15)
    const t0 = performance.now()
    let last = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur)
      jumpTo(from + (to - from) * easeInOut(t))
      // tics suaves mientras viaja, como pasando marcas de la rueda
      const mark = Math.floor(t * 8)
      if (mark !== last) {
        last = mark
        tick()
      }
      if (t < 1) return void requestAnimationFrame(step)
      tick(true)
      setTimeout(() => {
        travelling.current = false
        done()
      }, OPEN_MS)
    }
    requestAnimationFrame(step)
  }

  const open = (e: React.MouseEvent, i: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return // abrir en otra pestaña
    e.preventDefault()
    if (travelling.current) return
    onActive(i)
    setPicked(i)
    travel(i, () => {
      setPicked(null)
      navigate(`/trabajos/${projects[i].slug}`)
    })
  }

  return (
    <nav
      ref={wrap}
      aria-label="Índice de trabajos"
      onPointerDown={(e) => {
        downAt.current = {x: e.clientX, y: e.clientY}
        turn(e)
      }}
      onPointerMove={turn}
      onPointerUp={onUp}
      onPointerCancel={release}
      onPointerLeave={release}
      // En celular ocupa el costado izquierdo: por la derecha se sigue bajando con el dedo.
      className="relative w-[74%] select-none overflow-hidden md:sticky md:top-20 md:w-auto"
      style={{height, touchAction: 'none'}}
    >
      <svg width="100%" height={height} className="absolute inset-0" aria-hidden>
        <circle cx={rim - radius} cy={height / 2} r={radius} fill="none" stroke="currentColor" strokeOpacity=".4" />
        {projects.map((p, i) => {
          const y = rowY(i)
          const on = i === active
          return (
            <line
              key={p.slug}
              ref={(el) => {
                marks.current[i] = el
              }}
              x1={rimX(y)}
              x2={rimX(y) + 16}
              y1={y}
              y2={y}
              className={on ? 'text-oro' : ''}
              stroke="currentColor"
              strokeWidth={on ? 4 : 1.5}
            />
          )
        })}
      </svg>
      {projects.map((p, i) => (
        <a
          key={p.slug}
          ref={(el) => {
            items.current[i] = el
          }}
          href={`/trabajos/${p.slug}`}
          onClick={(e) => open(e, i)}
          onFocus={() => onActive(i)}
          draggable={false}
          className={`absolute left-0 top-0 origin-left whitespace-nowrap font-serif uppercase leading-none will-change-transform ${
            i === active ? 'italic text-oro' : ''
          } ${picked === i ? 'dial-picked' : ''}`}
          style={{fontSize: size.base + size.grow, transform: `translate3d(${rimX(rowY(i)) + size.gap}px, ${rowY(i)}px, 0) translateY(-50%) scale(.48)`}}
        >
          {p.title}
        </a>
      ))}
    </nav>
  )
}
