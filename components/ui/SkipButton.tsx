import {forwardRef} from 'react'

/**
 * Botón "Omitir" de la intro y de las transiciones. Con la pantalla en vertical el video es una
 * franja en el medio (16:9 a todo el ancho): el botón va debajo, en lo claro, para no taparlo.
 * Con la pantalla apaisada el video ocupa todo y cada uno indica dónde va (`className`).
 */
const SkipButton = forwardRef<HTMLButtonElement, {onClick: () => void; className: string}>(function SkipButton({onClick, className}, ref) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={`meta absolute left-1/2 -translate-x-1/2 -translate-y-1/2 h-14 px-9 rounded-full border border-white/50 bg-black/45 text-white backdrop-blur-sm hover:bg-black/60 focus-visible:bg-black/60 transition-[top,background-color] duration-500 portrait:top-[calc(50%+28.125vw+56px)] portrait:bg-ink ${className}`}
    >
      OMITIR →
    </button>
  )
})
export default SkipButton
