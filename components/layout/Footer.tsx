import Link from 'next/link'
import {site} from '@/content/site'
import {servicePages} from '@/content/service-pages'

export default function Footer() {
  return (
    <footer className="px-5 md:px-10 py-10 meta">
      <nav aria-label="Servicios" className="flex flex-wrap gap-x-6 gap-y-2 mb-6">
        {servicePages.map((s) => (
          <Link key={s.slug} href={`/servicios/${s.slug}`}>
            {s.nav}
          </Link>
        ))}
      </nav>
      <div className="flex justify-between">
        <span>ZETA — BUENOS AIRES</span>
        <a href={`https://instagram.com/${site.ig}`}>@{site.ig}</a>
      </div>
    </footer>
  )
}
