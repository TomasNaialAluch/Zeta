import Link from 'next/link'
import {notFound} from 'next/navigation'
import Photo from '@/components/ui/Photo'
import QuoteLink from '@/components/ui/QuoteLink'
import {faq, servicePages} from '@/content/service-pages'
import {pageMeta} from '@/lib/seo'

type Params = {params: {slug: string}}

export const dynamicParams = false
export const generateStaticParams = () => servicePages.map(({slug}) => ({slug}))

export const generateMetadata = ({params}: Params) => {
  const s = servicePages.find((p) => p.slug === params.slug)
  return s ? pageMeta({title: s.seoTitle, description: s.description, path: `/servicios/${s.slug}`, image: s.photos[0]?.src}) : {}
}

export default function ServicePage({params}: Params) {
  const s = servicePages.find((p) => p.slug === params.slug)
  if (!s) notFound()

  return (
    <main className="px-5 md:px-10 pt-28 pb-16">
      <p className="meta">SERVICIOS — BUENOS AIRES</p>
      <h1 className="h-xl mt-8">{s.title}</h1>
      <div className="grid md:grid-cols-12 gap-8 mt-12">
        <div className="md:col-span-5">
          <p className="font-serif text-2xl md:text-3xl">{s.intro}</p>
          {s.sections.map(([heading, text]) => (
            <section key={heading} className="mt-10">
              <h2 className="meta">{heading}</h2>
              <p className="mt-3">{text}</p>
            </section>
          ))}
          <section className="mt-16">
            <h2 className="meta">PREGUNTAS FRECUENTES</h2>
            {faq.map(([question, answer, link]) => (
              <details key={question} className="border-t border-g2 py-4 first-of-type:mt-3">
                <summary className="cursor-pointer font-serif text-xl">{question}</summary>
                <p className="mt-3">{answer}</p>
                {link && (
                  <Link href={link.href} className="meta mt-3 inline-block underline underline-offset-4">
                    {link.label} →
                  </Link>
                )}
              </details>
            ))}
          </section>
          <QuoteLink preset={{ocasion: s.occasion}} className="meta mt-12 inline-flex h-14 items-center px-10 bg-ink text-paper hover:opacity-80 transition-opacity">
            PEDIR COTIZACIÓN →
          </QuoteLink>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          {s.photos.map((f) => (
            <Photo key={f.src} img={{src: f.src, kind: f.alt, ratio: '4/5', size: 'full'}} sizes="(min-width:768px) 50vw,100vw" priority />
          ))}
        </div>
      </div>
    </main>
  )
}
