'use client'
import NavLink from '@/components/layout/NavLink'

/** Botón flotante para cotizar: reemplaza al del encabezado cuando se deja atrás la primera pantalla. */
export default function QuoteFab({show}: {show: boolean}) {
  return (
    <div
      className={`fixed bottom-5 right-5 md:bottom-8 md:right-10 z-40 transition-[opacity,transform,visibility] duration-300 ${
        show ? 'visible opacity-100 translate-y-0' : 'invisible opacity-0 translate-y-6'
      }`}
    >
      {/* El borde claro lo separa de las secciones oscuras. */}
      <NavLink
        href="/contacto"
        className="group flex h-12 md:h-16 items-center gap-3 border border-paper/40 bg-ink px-5 md:px-8 font-serif text-xl md:text-3xl leading-none text-paper shadow-[0_6px_24px_rgba(0,0,0,0.25)] transition-colors duration-300 hover:bg-paper hover:text-ink"
      >
        <span className="group-hover:italic">Cotizar</span>
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
      </NavLink>
    </div>
  )
}
