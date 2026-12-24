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
  // Los títulos se achican lo justo para que la palabra más larga entre entera en su tarjeta, y quedan todos iguales.
  const longestWord = Math.max(1, ...projects.flatMap((p) => p.title.split(/\s+/)).map((w) => w.length))
  return (
    <main className="on-dark bg-ink text-paper px-5 md:px-14 pt-[104px] md:pt-[136px] pb-20 md:pb-28">
      <h1 className="t-serif text-[clamp(56px,17vw,82px)] uppercase !leading-[.88] md:text-[clamp(84px,9.4vw,150px)] mb-9 text-oro md:mb-14">Trabajos</h1>
      <div style={{'--letras': longestWord} as React.CSSProperties} className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-9 md:gap-x-6 md:gap-y-12">
        {projects.map((p) => (
          <ProjectCard key={p.slug} p={p} />
        ))}
      </div>
    </main>
  )
}
