'use client'

import Link from 'next/link'
import {useCallback, useEffect, useRef, useState} from 'react'
import Photo from '@/components/ui/Photo'
import type {Project} from '@/content/projects'

/**
 * Rueda para elegir trabajos (estilo selector de cámara), con la vista previa del elegido al lado.
 * Ocupa su propio lugar en la página: nunca tapa las tarjetas.
 * - Mouse: la rueda sigue al cursor, la letra crece según la cercanía y suena un "tic"; click entra al trabajo.
 * - Táctil: tocar un título lo elige y tocarlo de nuevo entra. Arrastrar por las marcas del borde gira
 *   la rueda; en el resto, el dedo desplaza la página como siempre.
 * - Teclado: Tab recorre los trabajos y Enter entra.
 */

const ROW = 56 // alto de cada fila (px)
const MAX_ROWS = 8 // con más trabajos, la rueda gira para mostrar el resto
const RADIUS = 440 // radio de la rueda (px)
const PAD = 24
const MIN_SCALE = 0.45
const EASE = 0.35 // cuánto se acerca al cursor en cada cuadro

export default function WorkDial({projects}: {projects: Project[]}) {
  const content = PAD * 2 + ROW * projects.length
  const height = PAD * 2 + ROW * Math.min(projects.length, MAX_ROWS)
  const [focus, setFocus] = useState(0)

  const wheel = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLAnchorElement | null)[]>([])
  const ticks = useRef<(SVGLineElement | null)[]>([])
  const goal = useRef(PAD + ROW / 2) // a qué altura de la lista apunta la rueda
  const shown = useRef(goal.current) // valor suavizado
  const focusRef = useRef(0)
  const raf = useRef(0)
  const touch = useRef(false)
  const focusAtDown = useRef(0)
  const audio = useRef<AudioContext | null>(null)

  useEffect(
    () => () => {
      audio.current?.close().catch(() => {})
    },
    [],
  )

  const tick = useCallback(() => {
    // Sin un toque o click previo el navegador bloquea el audio: no se intenta.
    if (!navigator.userActivation?.hasBeenActive) return
    navigator.vibrate?.(6)
    try {
      audio.current ??= new AudioContext()
      const ctx = audio.current
      if (ctx.state === 'suspended') ctx.resume()
      const t = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(2400, t)
      osc.frequency.exponentialRampToValueAtTime(900, t + 0.03)
      gain.gain.setValueAtTime(0.03, t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.05)
    } catch {
      // sin audio, la rueda funciona igual
    }
  }, [])

  /** Ubica cada título sobre el arco y lo agranda según qué tan cerca está del punto elegido. */
  const paint = useCallback(() => {
    shown.current += (goal.current - shown.current) * EASE
    const y = shown.current
    const scroll = (content - height) * (y / content)

    projects.forEach((_, i) => {
      const row = PAD + (i + 0.5) * ROW
      const cy = row - scroll
      const near = Math.exp(-((Math.abs(row - y) / ROW / 1.05) ** 2)) // 1 en el elegido
      const dy = cy - height / 2
      const arc = Math.sqrt(Math.max(RADIUS * RADIUS - dy * dy, 0)) - RADIUS // <= 0
      const item = items.current[i]
      if (item) {
        item.style.transform = `translate3d(${76 + arc + near * 18}px, ${cy - ROW / 2}px, 0) scale(${MIN_SCALE + (1 - MIN_SCALE) * near})`
        item.style.opacity = String(0.45 + 0.55 * near)
      }
      const line = ticks.current[i]
      if (line) {
        line.setAttribute('x1', String(34 + arc))
        line.setAttribute('x2', String(34 + arc + 12 + near * 16))
        line.setAttribute('y1', String(cy))
        line.setAttribute('y2', String(cy))
        line.style.strokeWidth = String(1 + near)
        line.style.strokeOpacity = String(0.4 + 0.6 * near)
      }
    })

    raf.current = Math.abs(goal.current - y) > 0.3 ? requestAnimationFrame(paint) : 0
  }, [projects, content, height])

  useEffect(() => {
    paint()
    return () => {
      cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [paint])

  const turnTo = (y: number) => {
    goal.current = Math.min(Math.max(y, PAD), content - PAD)
    const i = Math.min(projects.length - 1, Math.max(0, Math.floor((goal.current - PAD) / ROW)))
    if (i !== focusRef.current) {
      focusRef.current = i
      setFocus(i)
      tick()
    }
    if (!raf.current) raf.current = requestAnimationFrame(paint)
  }
  const choose = (i: number) => turnTo(PAD + (i + 0.5) * ROW)
  const follow = (e: React.PointerEvent) => {
    const box = wheel.current!.getBoundingClientRect()
    turnTo((e.clientY - box.top) * (content / height))
  }

  if (!projects.length) return null
  const current = projects[Math.min(focus, projects.length - 1)]

  return (
    <div className="grid md:grid-cols-12 gap-x-10 gap-y-4 items-center">
      {/* Vista previa: todas montadas, se cruzan con un fundido corto */}
      <div className="md:col-span-5 md:order-2">
        <Link href={`/trabajos/${current.slug}`} aria-label={`Ver ${current.title}`} className="group relative block aspect-[16/9] md:aspect-[4/3] overflow-hidden bg-ink text-paper">
          {projects.map((p, i) => {
            const photo = p.images?.find((img) => img.src)
            return (
              <div key={p.slug} aria-hidden={i !== focus} className={`absolute inset-0 transition-opacity duration-300 ${i === focus ? 'opacity-100' : 'opacity-0'}`}>
                {photo ? (
                  <Photo img={photo} className="h-full" sizes="(min-width:768px) 40vw,100vw" />
                ) : (
                  <div className="absolute inset-0 p-5 md:p-8 flex flex-col justify-end font-serif italic text-2xl md:text-4xl leading-tight">
                    {(p.lines.length ? p.lines : [p.type]).map((line, n) => (
                      <span key={n}>{line}</span>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </Link>
        <div className="meta flex justify-between gap-4 mt-3">
          <span className="text-g1 min-w-0 truncate">{[current.type, current.guests].filter(Boolean).join(' · ')}</span>
          <Link href={`/trabajos/${current.slug}`} className="shrink-0 underline underline-offset-4">
            VER TRABAJO →
          </Link>
        </div>
      </div>

      <div
        ref={wheel}
        role="group"
        aria-label="Elegí un trabajo"
        className="relative overflow-hidden -ml-5 md:-ml-10 md:col-span-7 select-none"
        style={{height}}
        onPointerDown={(e) => {
          touch.current = e.pointerType === 'touch'
          focusAtDown.current = focusRef.current
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== 'touch') follow(e)
        }}
      >
        <svg width="64" height={height} className="absolute left-0 top-0" aria-hidden>
          <circle cx={34 - RADIUS} cy={height / 2} r={RADIUS} fill="none" stroke="currentColor" strokeOpacity=".18" />
          {projects.map((p, i) => (
            <line
              key={p.slug}
              ref={(el) => {
                ticks.current[i] = el
              }}
              stroke="currentColor"
            />
          ))}
        </svg>
        {projects.map((p, i) => (
          <Link
            key={p.slug}
            ref={(el) => {
              items.current[i] = el
            }}
            href={`/trabajos/${p.slug}`}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) choose(i)
            }}
            onClick={(e) => {
              // Con el dedo, el primer toque elige y el segundo entra.
              if (!touch.current || focusAtDown.current === i) return
              e.preventDefault()
              choose(i)
            }}
            draggable={false}
            className="absolute left-0 top-0 flex w-full items-center gap-3 whitespace-nowrap origin-left will-change-transform"
            style={{height: ROW, transform: `translate3d(48px, ${PAD + i * ROW}px, 0) scale(${MIN_SCALE})`}}
          >
            <span className="meta">{p.n}</span>
            <span className={`font-serif leading-none text-[34px] md:text-[52px] ${focus === i ? 'italic' : ''}`}>{p.title}</span>
          </Link>
        ))}
        {/* Borde de la rueda: con el dedo se arrastra acá para girarla, sin mover la página. */}
        <div
          aria-hidden
          data-dial-rail
          className="absolute left-0 top-0 h-full w-16 cursor-ns-resize"
          style={{touchAction: 'none'}}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            follow(e)
          }}
          onPointerMove={(e) => {
            if (e.pointerType === 'touch') follow(e)
          }}
        />
      </div>
    </div>
  )
}
