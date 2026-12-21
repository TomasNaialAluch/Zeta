import Link from 'next/link'
import {notFound} from 'next/navigation'
import ProjectMeta from '@/components/projects/ProjectMeta'
import ProjectGallery from '@/components/projects/ProjectGallery'
import {gallery} from '@/content/projects'
import {getProjects} from '@/lib/projects-store'
import {projectMeta} from '@/lib/seo'
import {projectMore, projectTexts} from '@/content/project-texts'

export const dynamic = 'force-dynamic'

type Params = {params: {slug: string}}

export const generateMetadata = async ({params}: Params) => {
  const project = (await getProjects()).find((p) => p.slug === params.slug)
  return project ? projectMeta(project) : {}
}

export default async function ProjectPage({params}: Params) {
  const projects = await getProjects()
  const index = projects.findIndex((p) => p.slug === params.slug)
  if (index < 0) notFound()

  const project = projects[index]
  const next = projects[(index + 1) % projects.length]
  const images = project.images ?? gallery
  const text = project.context || projectTexts[project.slug]
  const more = project.context ? undefined : projectMore[project.slug]

  return (
    <main className="pt-28">
      <section className="px-5 md:px-10">
        <ProjectMeta p={project} />
        {project.guests && <p className="meta mt-1">{project.guests}</p>}
        <h1 className="h-xl mt-8">{project.title}</h1>
        <div className="font-serif text-3xl md:text-5xl mt-8 space-y-1">
          {project.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        {text && (
          <div className="mt-8 max-w-md space-y-4">
            {text.split(/\n\s*\n/).map((parrafo, i) => (
              <p key={i}>{parrafo}</p>
            ))}
          </div>
        )}
      </section>

      <ProjectGallery images={images} />

      {more && (
        <section className="px-5 md:px-10 pt-16 md:pt-24 max-w-2xl space-y-4">
          {more.split(/\n\s*\n/).map((parrafo, i) => (
            <p key={i}>{parrafo.replace(/\*/g, '')}</p>
          ))}
        </section>
      )}

      <div className="px-5 md:px-10 pt-16">
        <Link href="/contacto" className="meta inline-flex h-14 items-center px-10 bg-ink text-paper hover:opacity-80 transition-opacity">
          PEDIR COTIZACIÓN →
        </Link>
      </div>

      <Link href={`/trabajos/${next.slug}`} className="block px-5 md:px-10 py-24">
        <span className="meta">PRÓXIMO PROYECTO →</span>
        <span className="h-xl block mt-2">{next.title}</span>
      </Link>
    </main>
  )
}
