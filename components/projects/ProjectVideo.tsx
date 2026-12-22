'use client'
import {useRef, useState} from 'react'

/** "Ver el video" de un trabajo: se abre encima de la página y recién ahí se descarga. */
export default function ProjectVideo({src, poster, title}: {src: string; poster: string; title: string}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className="btn flex-1 !px-2 md:flex-none md:!px-[26px]"
        onClick={() => {
          setOpen(true)
          dialog.current?.showModal()
        }}
      >
        Ver el video
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto max-h-none max-w-none bg-transparent text-paper backdrop:bg-ink/90"
      >
        {open && <video src={src} poster={poster} controls autoPlay playsInline className="block max-h-[82svh] max-w-[92vw]" />}
        <button type="button" onClick={() => dialog.current?.close()} className="mx-auto mt-3 block h-11 px-4 font-semibold underline underline-offset-4">
          Cerrar
        </button>
      </dialog>
    </>
  )
}
