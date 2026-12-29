'use client'
import {useEffect, useRef} from 'react'

type Props = {src: string; poster: string; title: string; onClose: () => void}

/** Un video a pantalla completa, encima de la página. Se monta al abrirlo: recién ahí se descarga. */
export default function VideoDialog({src, poster, title, onClose}: Props) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = prev
    }
  }, [])

  return (
    <dialog ref={dialog} aria-label={title} onClose={onClose} className="on-dark pointer-events-auto m-0 h-[100svh] max-h-none w-screen max-w-none bg-ink text-paper">
      <video src={src} poster={poster} controls autoPlay playsInline className="h-full w-full object-contain" />
      <button type="button" onClick={() => dialog.current?.close()} className="absolute right-5 top-4 flex h-12 items-center bg-ink/70 px-4 text-[17px] font-semibold hover:bg-paper hover:text-ink md:right-14 md:top-6">
        Cerrar
      </button>
    </dialog>
  )
}
