import Link from 'next/link'
import WorkDial from '@/components/home/WorkDial'
import ProjectEntry from '@/components/projects/ProjectEntry'
import type {Project} from '@/content/projects'

export default function SelectedWork({projects}: {projects: Project[]}) {
  // "Referencias" es material de inspiración, no un trabajo hecho: queda solo en /trabajos.
  const done = projects.filter((p) => p.type !== 'REFERENCIAS')
  return (
    <section id="work" className="pl-14 pr-5 md:pl-28 md:pr-10 py-14 md:py-20 border-t border-g2">
      <div className="meta flex justify-between">
        <h2>TRABAJOS REALIZADOS</h2>
        <span>({done.length})</span>
      </div>
      <p className="font-serif text-2xl md:text-3xl mt-3 mb-8 max-w-2xl">
        Cenas, eventos y colaboraciones que ya cocinamos. Elegí uno con la rueda del costado o seguí bajando.
      </p>
      <WorkDial projects={done} />
      {done.map((project) => (
        <ProjectEntry key={project.slug} p={project} />
      ))}
      <Link href="/trabajos" className="meta underline underline-offset-4 inline-block mt-10">
        VER TODOS LOS TRABAJOS →
      </Link>
    </section>
  )
}
