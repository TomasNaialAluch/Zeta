import Image from 'next/image'
import {notFound} from 'next/navigation'
import NavLink from '@/components/layout/NavLink'
import ProjectGallery from '@/components/projects/ProjectGallery'
import ProjectVideo from '@/components/projects/ProjectVideo'
import QuoteLink from '@/components/ui/QuoteLink'
import {videoProject} from '@/content/experience'
import {projectMore, projectTexts} from '@/content/project-texts'
import {SPICES} from '@/content/spices'
import {projectFacts} from '@/lib/project-labels'
import {getProjects} from '@/lib/projects-store'
import {projectMeta} from '@/lib/seo'
import {getVideos} from '@/lib/videos-store'

export const dynamic = 'force-dynamic'

type Params = {params: {slug: string}}

const THUMBS = 4
const paragraphs = (text?: string) => text?.split(/\n\s*\n/).filter(Boolean) ?? []

export const generateMetadata = async ({params}: Params) => {
  const project = (await getProjects()).find((p) => p.slug === params.slug)
  return project ? projectMeta(project) : {}
}

export default async function ProjectPage({params}: Params) {
  const [projects, videos] = await Promise.all([getProjects(), getVideos()])
  const index = projects.findIndex((p) => p.slug === params.slug)
  if (index < 0) notFound()

  const project = projects[index]
  const next = projects[(index + 1) % projects.length]
  const [main, ...rest] = (project.images ?? []).filter((i) => i.src)
  const facts = projectFacts(project)
  // "Parrilla." repite el formato que ya está en la ficha.
  const motto = project.lines.filter((l) => !facts.some((f) => f.value.toLowerCase() === l.replace(/\.$/, '').toLowerCase())).join(' ')
  // El título se achica hasta que entre su palabra más larga, para que no se corte al medio.
  const longestWord = Math.max(...project.title.split(/\s+/).map((w) => w.length))
  const video = videos.find((v) => videoProject[v.src] === project.slug)
  // Arriba va el primer párrafo; el resto, abajo de las fotos.
  const [lead, ...more] = [...paragraphs(project.context || projectTexts[project.slug]), ...(project.context ? [] : paragraphs(projectMore[project.slug]))]

  return (
    <main className="on-dark bg-ink text-paper">
      <div className="md:grid md:min-h-[100svh] md:grid-cols-2">
        <div className="relative h-[330px] md:sticky md:top-0 md:h-[100svh]">
          {main ? (
            <Image src={main.src!} alt={main.kind} fill priority sizes="(min-width:768px) 50vw,100vw" className="object-cover object-[50%_80%]" />
          ) : (
            // Todavía sin fotos: una especia, apagada, como en el inicio.
            <Image src={`/especias/lomos/${SPICES[(index * 5 + 1) % SPICES.length]}.webp`} alt="" fill priority sizes="(min-width:768px) 50vw,100vw" className="object-cover brightness-[.6]" />
          )}
        </div>
        <div className="px-5 pb-6 pt-[22px] md:px-14 md:pb-14 md:pt-[104px]">
          <h1
            style={{'--letras': longestWord} as React.CSSProperties}
            className="t-serif text-[min(82px,17vw,calc((100vw-40px)/var(--letras)/.54))] uppercase !leading-[.86] text-oro md:text-[min(128px,7vw,calc((50vw-128px)/var(--letras)/.54))]"
          >
            {project.title}
          </h1>
          <dl className="mb-3.5 mt-3.5 flex flex-wrap gap-x-6 gap-y-3 md:mb-[22px] md:mt-[26px] md:gap-x-11">
            {facts.map(({label, value}) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="text-[15px] text-soft md:text-lg">{label}</dt>
                <dd className="font-serif text-[26px] leading-[1.1] md:text-[34px]">{value}</dd>
              </div>
            ))}
          </dl>
          {motto && <p className="mb-3.5 max-w-[560px] font-serif text-2xl italic leading-tight md:mb-5 md:text-[28px]">{motto}</p>}
          {lead && <p className="mb-[18px] max-w-[560px] text-[17px] md:mb-[26px] md:text-xl">{lead}</p>}
          <div className="flex gap-3.5">
            <QuoteLink preset={{mensaje: `Me gustaría algo como ${project.title}.`}} className="btn btn-p flex-1 !px-2 md:flex-none md:!px-[26px]">
              Cotizar algo así
            </QuoteLink>
            {video && <ProjectVideo src={video.src} poster={video.poster} title={video.title} />}
          </div>
          {rest.length > 0 && (
            <a href="#fotos" aria-label="Ver todas las fotos" className="mt-[18px] grid grid-cols-3 gap-2.5 md:mt-[34px] md:grid-cols-4">
              {rest.slice(0, THUMBS).map((img, i) => (
                <span key={img.src} className={`relative h-[120px] transition-opacity hover:opacity-80 md:h-[clamp(130px,13.2vw,190px)] ${i === THUMBS - 1 ? 'hidden md:block' : ''}`}>
                  <Image src={img.src!} alt={img.kind} fill sizes="(min-width:768px) 12vw,33vw" className="object-cover" />
                </span>
              ))}
            </a>
          )}
        </div>
      </div>

      {more.length > 0 && (
        <section className="max-w-[760px] space-y-4 px-5 pt-14 text-[17px] text-soft md:px-14 md:pt-24 md:text-xl">
          {more.map((p, i) => (
            <p key={i}>{p.replace(/\*/g, '')}</p>
          ))}
        </section>
      )}

      {rest.length > 0 && (
        <div id="fotos" className="scroll-mt-20">
          <ProjectGallery images={rest} />
        </div>
      )}

      <NavLink href={`/trabajos/${next.slug}`} className="group block px-5 py-16 md:px-14 md:py-24">
        <span className="text-lg text-soft">Próximo trabajo</span>
        <span className="t-serif mt-2 block break-words text-[clamp(52px,17vw,82px)] uppercase transition-colors group-hover:text-oro md:text-[clamp(72px,10vw,150px)]">{next.title}</span>
      </NavLink>
    </main>
  )
}
