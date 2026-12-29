import Link from 'next/link'
import Photo from '@/components/ui/Photo'
import type {Project} from '@/content/projects'
import {projectSummary} from '@/lib/project-labels'

/** Tarjeta compacta de un trabajo. Si todavía no tiene fotos, muestra el menú sobre un fondo apenas más claro. */
export default function ProjectCard({p}: {p: Project}) {
  const photo = p.images?.find((i) => i.src)
  return (
    <Link href={`/trabajos/${p.slug}`} className="group block min-w-0 [container-type:inline-size]">
      {photo ? (
        <Photo
          img={{...photo, ratio: '4/5'}}
          sizes="(min-width:768px) 25vw,50vw"
          className="transition-opacity duration-500 group-hover:opacity-80"
        />
      ) : (
        <div className="aspect-[4/5] overflow-hidden bg-coal2 text-paper p-4 md:p-5 flex flex-col justify-end font-serif italic text-lg md:text-2xl leading-tight transition-opacity duration-500 group-hover:opacity-80">
          {(p.lines.length ? p.lines : [p.type]).map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </div>
      )}
      <h3 className="font-serif text-[min(26px,calc(100cqw/var(--letras)/.5))] md:text-[min(34px,calc(100cqw/var(--letras)/.5))] uppercase leading-none mt-3.5 break-words transition-colors group-hover:text-oro">{p.title}</h3>
      <p className="mt-1.5 text-base text-soft md:text-lg">{projectSummary(p)}</p>
    </Link>
  )
}
