import Link from 'next/link'
import {site} from '@/content/site'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import {servicePages} from '@/content/service-pages'

export default function Footer() {
  return (
    <footer className="px-5 md:px-10 py-10 meta">
      <nav aria-label="Servicios e información" className="flex flex-wrap gap-x-6 gap-y-2 mb-6">
        {servicePages.map((s) => (
          <Link key={s.slug} href={`/servicios/${s.slug}`}>
            {s.nav}
          </Link>
        ))}
        <Link href="/scy">SCY — VIANDAS</Link>
        <Link href="/terminos">TÉRMINOS Y CONDICIONES</Link>
      </nav>
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-3">
        <span>ZETA — BUENOS AIRES</span>
        <WhatsAppLink />
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={`https://instagram.com/${site.ig}`} aria-label={`Instagram: @${site.ig}`} className="inline-flex items-center gap-2">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4.2" />
            <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
          </svg>
          @{site.ig}
        </a>
      </div>
    </footer>
  )
}
