'use client'
import {useState} from 'react'
import Image from 'next/image'
import NavLink from '@/components/layout/NavLink'
import WorkDial from '@/components/home/WorkDial'
import type {Project} from '@/content/projects'
import {SPICES} from '@/content/spices'
import {projectSummary} from '@/lib/project-labels'

/** Todos los trabajos juntos: la rueda y las fotos marcan siempre el mismo. Tocar cualquiera de las dos lo abre. */
export default function WorkArchive({projects}: {projects: Project[]}) {
  const [active, setActive] = useState(0)
  return (
    <div className="md:grid md:grid-cols-[minmax(250px,27.8vw)_1fr] md:gap-5 md:pr-14">
      <WorkDial projects={projects} active={active} onActive={setActive} />
      <div id="work-grid" className="grid grid-cols-2 content-start gap-x-3 gap-y-6 px-5 md:grid-cols-3 md:gap-x-3.5 md:gap-y-[26px] md:px-0 lg:grid-cols-4">
        {projects.map((p, i) => {
          const photo = p.images?.find((img) => img.src)
          const on = i === active
          return (
            <article key={p.slug} id={`work-${p.slug}`} onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)} onFocus={() => setActive(i)}>
              <NavLink href={`/trabajos/${p.slug}`} className="block">
                <div className={`relative aspect-[1/1.02] overflow-hidden bg-coal outline outline-[3px] transition-[outline-color] duration-200 ${on ? 'outline-oro' : 'outline-transparent'}`}>
                  {photo ? (
                    <Image src={photo.src!} alt={photo.kind} fill sizes="(min-width:768px) 18vw,50vw" className="object-cover object-[50%_75%]" />
                  ) : (
                    // Todavía sin fotos: una especia, apagada.
                    <Image src={`/especias/lomos/${SPICES[(i * 5 + 1) % SPICES.length]}.webp`} alt="" fill sizes="(min-width:768px) 18vw,50vw" className="object-cover brightness-[.6]" />
                  )}
                </div>
                <h3 className={`t-serif mt-3 text-2xl uppercase md:text-[27px] ${on ? 'italic text-oro' : ''}`}>{p.title}</h3>
                <p className="mt-1 text-[15px] leading-[1.35] text-soft md:text-base">{projectSummary(p)}</p>
              </NavLink>
            </article>
          )
        })}
      </div>
    </div>
  )
}
