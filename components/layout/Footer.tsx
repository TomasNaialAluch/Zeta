import Link from 'next/link'
import {site} from '@/content/site'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import {servicePages} from '@/content/service-pages'

const link = 'hover:text-paper transition-colors'

export default function Footer() {
  return (
    <footer className="on-dark bg-ink px-5 py-8 text-base text-soft md:px-14">
      <nav aria-label="Servicios e información" className="mb-5 flex flex-wrap gap-x-7 gap-y-2">
        {servicePages.map((s) => (
          <Link key={s.slug} href={`/servicios/${s.slug}`} className={link}>
            {s.nav}
          </Link>
        ))}
        <Link href="/trabajos" className={link}>
          Todos los trabajos
        </Link>
      </nav>
      <div className="flex flex-col gap-x-7 gap-y-2 md:flex-row md:flex-wrap md:justify-between">
        <span>ZETA, Damián Lezcano</span>
        <WhatsAppLink className={link}>WhatsApp</WhatsAppLink>
        <a href={`mailto:${site.email}`} className={link}>
          {site.email}
        </a>
        <a href={`https://instagram.com/${site.ig}`} aria-label={`Instagram: @${site.ig}`} className={`inline-flex items-center gap-2 ${link}`}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4.2" />
            <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
          </svg>
          @{site.ig}
        </a>
        <Link href="/terminos" className={link}>
          Términos y condiciones
        </Link>
      </div>
    </footer>
  )
}
