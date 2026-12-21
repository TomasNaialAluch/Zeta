import Link from 'next/link'
import Photo from '@/components/ui/Photo'
import type {Project} from '@/content/projects'

/** Un trabajo en el inicio: foto (o menú, si no hay) y datos al lado. El `id` es el destino de la rueda. */
export default function ProjectEntry({p}: {p: Project}) {
  const photo = p.images?.find((i) => i.src)
  return (
    <article id={`work-${p.slug}`} className="border-t border-g2 py-6 md:py-8">
      <Link href={`/trabajos/${p.slug}`} className="group grid md:grid-cols-12 gap-x-10 gap-y-3 md:items-end">
        <div className="md:col-span-6 transition-opacity duration-500 group-hover:opacity-80">
          {photo ? (
            <Photo img={{...photo, ratio: '3/2'}} sizes="(min-width:768px) 45vw,85vw" />
          ) : (
            <div className="aspect-[3/2] bg-ink text-paper p-5 md:p-8 flex flex-col justify-end font-serif italic text-2xl md:text-4xl leading-tight">
              {(p.lines.length ? p.lines : [p.type]).map((line, i) => (
                <span key={i}>{line}</span>
              ))}
            </div>
          )}
        </div>
        <div className="md:col-span-6 min-w-0">
          <p className="meta">
            <span className="text-g1">{p.n}</span> {p.type}
          </p>
          <h3 className="font-serif text-4xl md:text-6xl leading-none mt-2 break-words group-hover:italic">{p.title}</h3>
          {p.guests && <p className="meta text-g1 mt-2">{p.guests}</p>}
          <span className="meta mt-3 md:mt-5 inline-block underline underline-offset-4">VER TRABAJO →</span>
        </div>
      </Link>
    </article>
  )
}
