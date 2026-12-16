import Link from 'next/link'
import WorkDial from '@/components/home/WorkDial'
import ProjectEntry from '@/components/projects/ProjectEntry'
import type {Project} from '@/content/projects'

export default function SelectedWork({projects}: {projects: Project[]}) {
  return (
    <section id="work">
      <WorkDial projects={projects} />
      <div className="px-5 md:px-10 pt-16 meta flex justify-between">
        <span>TRABAJOS SELECCIONADOS</span>
        <span>({projects.length})</span>
      </div>
      {projects.map((project, index) => (
        <ProjectEntry key={project.slug} p={project} i={index} />
      ))}
      <div className="px-5 md:px-10 pb-16">
        <Link href="/trabajos" className="meta underline underline-offset-4">
          VER TODOS LOS TRABAJOS →
        </Link>
      </div>
    </section>
  )
}
