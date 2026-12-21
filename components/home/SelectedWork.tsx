import Link from 'next/link'
import WorkDial from '@/components/home/WorkDial'
import ProjectCard from '@/components/projects/ProjectCard'
import Reveal from '@/components/ui/Reveal'
import type {Project} from '@/content/projects'

export default function SelectedWork({projects}: {projects: Project[]}) {
  // "Referencias" es material de inspiración, no un trabajo hecho: queda solo en /trabajos.
  const done = projects.filter((p) => p.type !== 'REFERENCIAS')
  return (
    <section id="work" className="px-5 md:px-10 py-14 md:py-20 border-t border-g2">
      <div className="meta flex justify-between">
        <h2>TRABAJOS REALIZADOS</h2>
        <span>({done.length})</span>
      </div>
      <p className="font-serif text-2xl md:text-3xl mt-3 mb-8 max-w-2xl">
        Cenas, eventos y colaboraciones que ya cocinamos. Girá la rueda y elegí uno, o miralos todos abajo.
      </p>
      <WorkDial projects={done} />
      <Reveal className="mt-14 md:mt-20 grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 md:gap-x-6 md:gap-y-12">
        {done.map((project) => (
          <ProjectCard key={project.slug} p={project} />
        ))}
      </Reveal>
      <Link href="/trabajos" className="meta underline underline-offset-4 inline-block mt-10">
        VER TODOS LOS TRABAJOS →
      </Link>
    </section>
  )
}
