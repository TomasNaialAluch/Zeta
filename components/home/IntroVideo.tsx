'use client'

import {useCallback, useEffect, useRef, useState} from 'react'

/**
 * Video de presentación (15 s: chef en primera persona, especias, sartén, muñeco y ZETA
 * formándose en el lente). La página abre directo en el contenido: el video se ve, a pantalla
 * completa, solo si alguien toca el botón, y recién ahí se descarga.
 */
export default function IntroVideo() {
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useState(true)
  const video = useRef<HTMLVideoElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    trigger.current?.focus({preventScroll: true})
  }, [])

  // Arranca con sonido, porque lo pidió la persona. Si el navegador no lo permite, va mudo.
  useEffect(() => {
    if (!open) return
    const el = video.current!
    el.volume = 0.8
    el.muted = false
    setSound(true)
    el.play().catch((error: DOMException) => {
      if (error.name !== 'NotAllowedError') return
      el.muted = true
      setSound(false)
      el.play().catch(() => {})
    })
  }, [open])

  // Mientras se ve no se puede hacer scroll; se cierra también con Escape.
  useEffect(() => {
    if (!open) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, close])

  const toggleSound = () => {
    video.current!.muted = sound
    setSound(!sound)
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        className="meta inline-flex h-12 items-center gap-2 px-2 underline underline-offset-4 hover:opacity-60 transition-opacity"
      >
        <span aria-hidden>▶</span> VER VIDEO
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Video de presentación" data-lenis-prevent className="fixed inset-0 z-[300] bg-white">
          <video
            ref={video}
            playsInline
            poster="/intro/zeta-intro-poster.jpg"
            onEnded={close}
            className="absolute inset-0 h-full w-full object-contain select-none"
          >
            <source src="/intro/zeta-intro.webm" type="video/webm" />
            <source src="/intro/zeta-intro.mp4" type="video/mp4" />
          </video>
          <button
            type="button"
            autoFocus
            onClick={close}
            className="meta absolute right-5 top-5 md:right-10 md:top-8 h-12 px-6 rounded-full bg-ink text-paper hover:opacity-80 transition-opacity"
          >
            CERRAR ✕
          </button>
          <button
            type="button"
            onClick={toggleSound}
            className="meta absolute left-5 bottom-6 md:left-10 h-12 text-black/60 hover:text-black transition-colors"
          >
            {sound ? 'SILENCIAR' : 'ACTIVAR SONIDO'}
          </button>
        </div>
      )}
    </>
  )
}
