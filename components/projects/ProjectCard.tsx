import Link from 'next/link'
import Photo from '@/components/ui/Photo'
import type {Project} from '@/content/projects'

/** Tarjeta compacta de un trabajo. Si todavía no tiene fotos, muestra el menú sobre fondo negro. */
export default function ProjectCard({p}: {p: Project}) {
  const photo = p.images?.find((i) => i.src)
  return (
    <Link href={`/trabajos/${p.slug}`} className="group block min-w-0">
      {photo ? (
        <Photo
          img={{...photo, ratio: '4/5'}}
          sizes="(min-width:768px) 25vw,50vw"
          className="transition-opacity duration-500 group-hover:opacity-80"
        />
      ) : (
        <div className="aspect-[4/5] overflow-hidden bg-ink text-paper p-4 md:p-5 flex flex-col justify-end font-serif italic text-lg md:text-2xl leading-tight transition-opacity duration-500 group-hover:opacity-80">
          {(p.lines.length ? p.lines : [p.type]).map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </div>
      )}
      <h3 className="font-serif text-xl md:text-3xl leading-none mt-3 break-words group-hover:italic">{p.title}</h3>
      <p className="meta mt-1">{p.type}</p>
      {p.guests && <p className="meta text-g1">{p.guests}</p>}
    </Link>
  )
}
