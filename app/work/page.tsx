import ProjectCard from '@/components/projects/ProjectCard'
import {getProjects} from '@/lib/projects-store'
import {pageMeta} from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata = pageMeta({
  title: 'Cenas privadas y eventos gastronómicos — ZETA',
  description: 'Cenas privadas, asados, pizza omakase y eventos gastronómicos que cocinó ZETA en Buenos Aires. Mirá los trabajos de Damián Lezcano.',
  path: '/trabajos',
})

export default async function WorkPage() {
  const projects = await getProjects()
  return (
    <main className="px-5 md:px-10 pt-28 pb-16">
      <h1 className="h-xl mb-12">TRABAJOS</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 md:gap-x-6 md:gap-y-12">
        {projects.map((p) => (
          <ProjectCard key={p.slug} p={p} />
        ))}
      </div>
    </main>
  )
}
