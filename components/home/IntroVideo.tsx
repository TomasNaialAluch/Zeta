'use client'

import {useCallback, useEffect, useRef, useState} from 'react'

/**
 * Intro de la home: un video de 15 s (chef en primera persona, especias, sartén, muñeco y ZETA
 * formándose en el lente). Se ve una sola vez por sesión y se puede omitir desde el primer
 * segundo con un botón translúcido apenas debajo del centro, donde está la mirada. Con mouse, el video se
 * acelera a medida que el cursor se acerca al botón. Se muestra también con "reducir movimiento"
 * (Windows lo activa al apagar los efectos de animación): es parte de la identidad.
 *
 * El video arranca sin sonido (los navegadores bloquean el audio automático); el botón "Sonido"
 * lo activa. Al terminar o saltar se hace un fundido y se avisa al Hero (evento `zeta:intro-done`)
 * para que recién entonces aparezcan los lomos.
 */

const SESSION_KEY = 'zeta-intro'
const FADE_MS = 700
const LOGO_AT = 10 // segundo en que se forma ZETA
const MAX_RATE = 4 // velocidad del video con el mouse sobre "Omitir"
const REACH = 400 // a cuántos px del botón empieza a acelerar

type Stage = 'check' | 'play' | 'fade' | 'done'

export default function IntroVideo() {
  const [stage, setStage] = useState<Stage>('check')
  const [sound, setSound] = useState(false)
  const [logo, setLogo] = useState(false) // ZETA en pantalla: el botón baja para no taparlo
  const video = useRef<HTMLVideoElement>(null)
  const skip = useRef<HTMLButtonElement>(null)

  const finish = useCallback(() => {
    setStage(s => (s === 'play' ? 'fade' : s))
  }, [])

  // Decide si la intro corresponde: una vez por sesión.
  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === '1'
    } catch {}
    // Con ahorro de datos o conexión lenta tampoco se muestra: son varios MB.
    const conn = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection
    const slow = conn?.saveData || ['slow-2g', '2g', '3g'].includes(conn?.effectiveType ?? '')
    if (seen || slow) {
      setStage('done')
      return
    }
    document.documentElement.dataset.intro = 'playing' // el Hero espera el aviso de que terminó
    setStage('play')
    return () => {
      // Si se desmonta antes de terminar (por ejemplo al navegar), no dejar al Hero esperando.
      if (document.documentElement.dataset.intro === 'playing') {
        delete document.documentElement.dataset.intro
        window.dispatchEvent(new Event('zeta:intro-done'))
      }
    }
  }, [])

  // Mientras la intro está en pantalla no se puede hacer scroll; se puede saltar con Escape.
  useEffect(() => {
    if (stage !== 'play' && stage !== 'fade') return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') finish()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [stage, finish])

  // Fundido final y aviso al Hero.
  useEffect(() => {
    if (stage !== 'fade') return
    const t = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, '1') // una sola vez por sesión
      } catch {}
      delete document.documentElement.dataset.intro
      window.dispatchEvent(new Event('zeta:intro-done'))
      setStage('done')
    }, FADE_MS)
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

  if (stage === 'done') return null

  return (
    <div
      data-overlay
      aria-label="Introducción"
      onPointerMove={speedUp}
      onPointerLeave={normalSpeed}
      className="fixed inset-0 z-[300] bg-white transition-opacity ease-out"
      style={{opacity: stage === 'fade' ? 0 : 1, transitionDuration: `${FADE_MS}ms`}}
    >
      {stage !== 'check' && (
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
      )}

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
        // En vertical el video es una franja: el botón va debajo, en lo blanco, sin taparlo.
        className={`meta absolute left-1/2 -translate-x-1/2 -translate-y-1/2 h-14 px-9 rounded-full border border-white/50 bg-black/45 text-white backdrop-blur-sm hover:bg-black/60 focus-visible:bg-black/60 transition-[top,background-color] duration-500 portrait:top-[calc(50%+28.125vw+56px)] portrait:bg-ink ${
          logo ? 'landscape:top-[calc(50%+min(13vw,23svh)+44px)]' : 'landscape:top-[calc(50%+min(8vw,14svh))]'
        }`}
      >
        OMITIR →
      </button>
    </div>
  )
}
