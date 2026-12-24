'use client'
import {useState} from 'react'
import {usePublicPath} from '@/hooks/usePublicPath'
import NavLink from '@/components/layout/NavLink'
import MobileMenu from '@/components/layout/MobileMenu'
import QuoteFab from '@/components/layout/QuoteFab'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import {isDarkPage, navLinks} from '@/content/navigation'
import {quoteForm} from '@/content/site'
import {useQuoteFab} from '@/hooks/useQuoteFab'
import {useScrollState} from '@/hooks/useScrollState'

const BASE = 'fixed top-0 inset-x-0 z-50 flex justify-between items-center px-5 md:px-14 h-[68px] transition-[background-color,backdrop-filter,color,height] duration-300'
const GLASS = 'backdrop-blur-xl backdrop-saturate-150'

export default function Header() {
  const pathname = usePublicPath()
  const [menuOpen, setMenuOpen] = useState(false)
  const {scrolled, overDark} = useScrollState()
  const quote = useQuoteFab()
  const closeMenu = () => setMenuOpen(false)

  // En un trabajo y en la cotización el encabezado se achica a lo que hace falta ahí.
  const inProject = pathname.startsWith('/trabajos/')
  const inQuote = pathname === '/contacto' && quoteForm === 'pantalla'

  const dark = menuOpen || overDark
  const glass = scrolled && !menuOpen
  const back = glass ? `${GLASS} ${dark ? 'bg-ink/70' : 'bg-paper/70'}` : dark && !menuOpen && !inQuote ? 'bg-gradient-to-b from-ink to-transparent' : ''
  const link = 'hover:opacity-60 transition-opacity'
  const button = `inline-flex h-[42px] md:h-[46px] items-center px-4 md:px-[22px] text-[15px] md:text-[17px] font-semibold transition-opacity hover:opacity-80 ${dark ? 'bg-paper text-ink' : 'bg-ink text-paper'}`

  return (
    <>
      <header className={`${BASE} ${glass ? 'md:h-[68px]' : 'md:h-[84px]'} ${dark ? 'on-dark text-paper' : 'text-ink'} ${back}`}>
        <NavLink href="/" className="font-serif text-[30px] leading-none md:text-[34px]" onNavigate={closeMenu}>
          ZETA
        </NavLink>
        <div className="flex items-center gap-4 font-medium text-[17px] lg:gap-[38px]">
          {inQuote ? (
            <>
              <span className="hidden lg:inline">¿Preferís escribir directo?</span>
              <WhatsAppLink className="hidden h-[46px] items-center border-[1.5px] border-current px-[22px] font-semibold transition-opacity hover:opacity-70 lg:inline-flex">WhatsApp</WhatsAppLink>
            </>
          ) : (
            <>
              {inProject ? (
                <NavLink href="/#work" className={`hidden lg:inline ${link}`}>
                  Volver a Trabajos
                </NavLink>
              ) : (
                <nav className="hidden gap-[38px] lg:flex">
                  {navLinks.map(({label, href}) => (
                    <NavLink key={href} href={href} className={link}>
                      {label === 'SCY' ? 'SCY, viandas' : label}
                    </NavLink>
                  ))}
                  <WhatsAppLink className={link}>WhatsApp</WhatsAppLink>
                </nav>
              )}
              {/* Pasada la primera pantalla se retira: siguen el flotante o los botones de cada propuesta. */}
              {!menuOpen && (
                <div className={`transition-[opacity,visibility] duration-300 ${quote.past ? 'invisible opacity-0' : 'visible opacity-100'}`}>
                  <NavLink href="/contacto" className={button}>
                    Cotizar
                  </NavLink>
                </div>
              )}
            </>
          )}
          <button className="h-12 pl-1 lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>
            {menuOpen ? 'Cerrar' : 'Menú'}
          </button>
        </div>
      </header>
      <QuoteFab show={quote.show && !menuOpen} light={isDarkPage(pathname)} />
      {menuOpen && <MobileMenu onNavigate={closeMenu} />}
    </>
  )
}
