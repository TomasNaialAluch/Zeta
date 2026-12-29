'use client'
import {useEffect, useRef, useState} from 'react'
import SpiceCollage from '@/components/home/SpiceCollage'
import type {SpiceScene} from '@/components/home/spice-word/scene'

/**
 * Fondo de la portada: ZETA armada con especias en 3D (three.js, ver spice-word/scene.ts).
 * La palabra ocupa el lugar de `[data-zeta-stage]`. three.js se baja aparte, así no demora el texto.
 * Si el equipo no puede con 3D, queda la portada anterior: las tiras de especias y ZETA en letras.
 */
export default function SpiceWord() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [flat, setFlat] = useState(false)

  useEffect(() => {
    const el = canvas.current
    const host = el?.parentElement
    const stage = host?.querySelector<HTMLElement>('[data-zeta-stage]')
    if (!el || !host || !stage || flat) return
    let scene: SpiceScene | null = null
    let gone = false
    let visible = true
    let nextLine = 0
    let paintTimer = 0
    const stop = new AbortController()
    const on = {signal: stop.signal, passive: true}

    const run = () => scene?.run(visible && !document.hidden)
    const measure = () => scene?.resize(stage.getBoundingClientRect(), host.getBoundingClientRect())
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() })
    const sized = new ResizeObserver(measure)

    const build = async () => {
      const family = getComputedStyle(document.documentElement).getPropertyValue('--serif').split(',')[0].trim() // sin la tipografía de reserva
      const [{createSpiceScene, LETTER_COLORS}] = await Promise.all([
        import('@/components/home/spice-word/scene'),
        document.fonts.load(`400px ${family}`, 'ZETA'),
      ])
      if (gone) return
      const box = stage.getBoundingClientRect()
      scene = createSpiceScene({
        canvas: el,
        family,
        small: window.matchMedia('(max-width: 767px), (pointer: coarse)').matches,
        calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        stacked: box.width / box.height < 1.7, // en celular, ZE arriba y TA abajo: se lee el doble de grande
      })
      measure()
      sized.observe(host)
      sized.observe(stage)
      seen.observe(host)
      document.addEventListener('visibilitychange', run, on)

      const at = (e: MouseEvent) => {
        const r = host.getBoundingClientRect()
        return [e.clientX - r.left, e.clientY - r.top] as const
      }
      host.addEventListener('pointermove', (e) => scene?.pointer(...at(e)), on)
      // Tocar una letra la hace saltar y pinta con su color la palabra siguiente del renglón de abajo.
      host.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('a,button')) return
        const letter = scene?.tap(...at(e)) ?? null
        const lines = host.querySelectorAll<HTMLElement>('[data-hero-line]:not([data-hero-line="0"])')
        if (letter === null || !lines.length) return
        const line = lines[nextLine++ % lines.length]
        window.clearTimeout(paintTimer)
        paintTimer = window.setTimeout(() => {
          line.style.transition = 'color .6s ease'
          line.style.color = LETTER_COLORS[letter]
        }, 250)
      }, on)
      const onScroll = () => scene?.scroll(Math.min(1, Math.max(0, window.scrollY / (host.offsetHeight * 0.85))))
      window.addEventListener('scroll', onScroll, on)
      onScroll()

      // El remolino espera a que termine la intro en video.
      const start = () => { el.style.opacity = '1'; scene?.start() }
      if (document.documentElement.dataset.intro === 'playing') window.addEventListener('zeta:intro-done', start, {once: true, signal: stop.signal})
      else start()
    }
    el.addEventListener('webglcontextlost', () => setFlat(true), on)
    build().catch((err) => {
      console.warn('ZETA en 3D no disponible, queda la portada con tiras:', err)
      if (!gone) setFlat(true)
    })

    return () => {
      gone = true
      stop.abort()
      window.clearTimeout(paintTimer)
      seen.disconnect()
      sized.disconnect()
      scene?.dispose()
    }
  }, [flat])

  if (flat) return <SpiceCollage />
  return <canvas ref={canvas} data-zeta-3d aria-hidden className="zeta-3d pointer-events-none absolute inset-0 h-full w-full" />
}
