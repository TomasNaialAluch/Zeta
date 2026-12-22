'use client'

import {useCallback, useEffect, useRef, useState} from 'react'

/**
 * Video de presentación: 15 s (chef en primera persona, especias, sartén, muñeco y ZETA formándose
 * en el lente). Se abre a pantalla completa al tocar su tira en la portada (`openIntro`, desde
 * SpiceCollage); antes de eso no se descarga nada. Se puede omitir con un botón translúcido apenas
 * debajo del centro, donde está la mirada. Con mouse, el video se acelera a medida que el cursor se
 * acerca al botón.
 *
 * El video arranca sin sonido; el botón "Activar sonido"
 * lo activa. Al terminar o saltar se hace un fundido y vuelve la portada.
 */

const OPEN_EVENT = 'zeta:intro-open'
const FADE_MS = 700
const LOGO_AT = 10 // segundo en que se forma ZETA
const MAX_RATE = 4 // velocidad del video con el mouse sobre "Omitir"
const REACH = 400 // a cuántos px del botón empieza a acelerar

type Stage = 'closed' | 'play' | 'fade'

export const openIntro = () => window.dispatchEvent(new Event(OPEN_EVENT))

export default function IntroVideo() {
  const [stage, setStage] = useState<Stage>('closed')
  const [sound, setSound] = useState(false)
  const [logo, setLogo] = useState(false) // ZETA en pantalla: el botón baja para no taparlo
  const video = useRef<HTMLVideoElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  const finish = useCallback(() => {
    setStage(s => (s === 'play' ? 'fade' : s))
  }, [])

  useEffect(() => {
    const open = () => {
      opener.current = document.activeElement as HTMLElement | null
      setSound(false)
      setLogo(false)
      setStage('play')
    }
    window.addEventListener(OPEN_EVENT, open)
    return () => window.removeEventListener(OPEN_EVENT, open)
  }, [])

  // El foco entra al video (el botón de omitir) y al cerrar vuelve a la tira.
  useEffect(() => {
    if (stage === 'play') skip.current?.focus({preventScroll: true})
    if (stage === 'closed') opener.current?.focus({preventScroll: true})
  }, [stage])

  // Mientras la intro está en pantalla no se puede hacer scroll; se puede saltar con Escape.
  useEffect(() => {
    if (stage !== 'play' && stage !== 'fade') return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [stage, finish])

  // Fundido final.
  useEffect(() => {
    if (stage !== 'fade') return
    const t = window.setTimeout(() => setStage('closed'), FADE_MS)
    return () => window.clearTimeout(t)
  }, [stage])

  // Cuanto más cerca del botón está el mouse, más rápido va; al alejarse vuelve a la normal.
  const speedUp = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !video.current || !skip.current) return
    const box = skip.current.getBoundingClientRect()
    const dx = Math.max(box.left - e.clientX, 0, e.clientX - box.right)
    const dy = Math.max(box.top - e.clientY, 0, e.clientY - box.bottom)
    const near = Math.max(0, 1 - Math.hypot(dx, dy) / REACH)
    video.current.playbackRate = 1 + (MAX_RATE - 1) * near ** 2
  }
  const normalSpeed = () => {
    if (video.current) video.current.playbackRate = 1
  }

  const toggleSound = () => {
    const el = video.current
    if (!el) return
    const next = !sound
    el.muted = !next
    if (next) el.volume = 0.8
    setSound(next)
  }

  if (stage === 'closed') return null

  return (
    <div
      data-overlay
      role="dialog"
      aria-modal="true"
      aria-label="Video de presentación"
      onPointerMove={speedUp}
      onPointerLeave={normalSpeed}
      className="fixed inset-0 z-[300] bg-white transition-opacity ease-out"
      style={{opacity: stage === 'fade' ? 0 : 1, transitionDuration: `${FADE_MS}ms`}}
    >
      <video
          ref={video}
          autoPlay
          muted
          playsInline
          preload="auto"
          poster="/intro/zeta-intro-poster.jpg"
          onEnded={finish}
          onTimeUpdate={(e) => {
            // Si el mouse está sobre el botón no se mueve: la persona está por apretarlo.
            if (e.currentTarget.currentTime >= LOGO_AT && !skip.current?.matches(':hover')) setLogo(true)
          }}
          className="absolute inset-0 h-full w-full object-contain select-none"
        >
          <source src="/intro/zeta-intro.webm" type="video/webm" />
          <source src="/intro/zeta-intro.mp4" type="video/mp4" />
        </video>

      <button
        type="button"
        onClick={toggleSound}
        className="absolute left-5 bottom-6 md:left-10 text-[11px] uppercase tracking-[0.2em] text-black/60 hover:text-black transition-colors"
      >
        {sound ? 'Silenciar' : 'Activar sonido'}
      </button>
      <button
        ref={skip}
        type="button"
        onClick={finish}
        className="meta absolute left-1/2 -translate-x-1/2 -translate-y-1/2 h-14 px-9 rounded-full border border-white/50 bg-black/45 text-white backdrop-blur-sm hover:bg-black/60 focus-visible:bg-black/60 transition-[top,background-color] duration-500"
        style={{top: logo ? 'calc(50% + min(13vw, 23svh) + 44px)' : 'calc(50% + min(8vw, 14svh))'}}
      >
        OMITIR →
      </button>
    </div>
  )
}
