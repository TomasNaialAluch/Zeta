import NavLink from '@/components/layout/NavLink'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import {navLinks} from '@/content/navigation'

/** Menú del celular: cada página con su bolita de color, y abajo los dos caminos para cotizar. */
export default function MobileMenu({onNavigate}: {onNavigate: () => void}) {
  return (
    <div className="on-dark fixed inset-0 z-40 flex flex-col justify-between gap-6 overflow-y-auto bg-ink px-5 pb-[26px] pt-[92px] text-paper">
      <nav>
        {navLinks.map(({label, note, href, dot}, i) => (
          <NavLink key={href} href={href} onNavigate={onNavigate} className="group flex items-center gap-4 border-b border-white/20 py-[13px]">
            <span aria-hidden className={`h-3.5 w-3.5 shrink-0 rounded-full bg-current shadow-[0_0_24px_2px_currentColor] ${dot}`} />
            <span>
              <span className={`t-serif block text-[56px] uppercase !leading-none ${i === 0 ? dot : ''}`}>{label}</span>
              <span className="mt-[3px] block text-base leading-[1.35] text-soft">{note}</span>
            </span>
          </NavLink>
        ))}
      </nav>
      <div className="grid gap-3">
        <NavLink href="/contacto" onNavigate={onNavigate} className="btn btn-p">
          Pedir cotización
        </NavLink>
        <WhatsAppLink className="btn">WhatsApp</WhatsAppLink>
      </div>
    </div>
  )
}
