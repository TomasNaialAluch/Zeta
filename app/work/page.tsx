import Link from 'next/link'
import {projects} from '@/content/projects'
import {pageMeta} from '@/lib/seo'

export const metadata = pageMeta({
  title: 'Cenas privadas y eventos gastronómicos — ZETA',
  description: 'Cenas privadas, asados, pizza omakase y eventos gastronómicos que cocinó ZETA en Buenos Aires. Mirá los trabajos de Damián Lezcano.',
  path: '/trabajos',
})

export default function WorkPage() {
  return (
    <main className="px-5 md:px-10 pt-28 pb-16">
      <h1 className="h-xl mb-12">TRABAJOS</h1>
      {projects.map((p) => (
        <Link
          key={p.slug}
          href={`/trabajos/${p.slug}`}
          className="group flex justify-between items-baseline gap-4 py-5 border-t border-g2 hover:pl-2 transition-all"
        >
          <span className="meta text-g1">{p.n}</span>
          <span className="font-serif text-4xl md:text-6xl group-hover:italic flex-1">{p.title}</span>
          <span className="meta text-right hidden sm:block">
            {p.type}
            <br />
            {p.date}
          </span>
        </Link>
      ))}
    </main>
  )
}
