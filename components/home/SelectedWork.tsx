import SectionHead from '@/components/home/SectionHead'
import WorkArchive from '@/components/home/WorkArchive'
import type {Project} from '@/content/projects'

export default function SelectedWork({projects}: {projects: Project[]}) {
  // "Referencias" es material de inspiración, no un trabajo hecho: queda solo en /trabajos.
  const done = projects.filter((p) => p.type !== 'REFERENCIAS')
  return (
    <section id="work">
      <SectionHead title="Lo que ya cocinamos">Girá la rueda o tocá una foto para ver el trabajo completo.</SectionHead>
      <WorkArchive projects={done} />
    </section>
  )
}
