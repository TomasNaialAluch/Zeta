'use client'
import NavLink from '@/components/layout/NavLink'

/** Botón flotante para cotizar: reemplaza al del encabezado cuando se deja atrás la primera pantalla. */
export default function QuoteFab({show, light}: {show: boolean; light: boolean}) {
  return (
    <div
      className={`fixed bottom-5 right-5 md:bottom-8 md:right-14 z-40 transition-[opacity,transform,visibility] duration-300 ${
        show ? 'visible opacity-100 translate-y-0' : 'invisible opacity-0 translate-y-6'
      }`}
    >
      <NavLink
        href="/contacto"
        className={`group flex h-12 items-center gap-3 border px-5 font-serif text-xl leading-none shadow-[0_6px_24px_rgba(0,0,0,0.35)] transition-colors duration-300 md:h-16 md:px-8 md:text-3xl ${
          light ? 'border-ink/20 bg-paper text-ink hover:bg-ink hover:text-paper' : 'border-paper/40 bg-ink text-paper hover:bg-paper hover:text-ink'
        }`}
      >
        <span className="group-hover:italic">Cotizar</span>
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
      </NavLink>
    </div>
  )
}
