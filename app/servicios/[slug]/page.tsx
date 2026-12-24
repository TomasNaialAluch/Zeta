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
    <main className="on-dark bg-ink text-paper px-5 md:px-14 pt-[104px] md:pt-[136px] pb-20 md:pb-28">
      <h1 className="t-serif text-[clamp(56px,17vw,82px)] uppercase !leading-[.88] md:text-[clamp(84px,9.4vw,150px)] text-oro">{s.title}</h1>
      <div className="grid md:grid-cols-12 gap-8 mt-12">
        <div className="md:col-span-5">
          <p className="font-serif text-[28px] leading-[1.15] md:text-[34px]">{s.intro}</p>
          {s.sections.map(([heading, text]) => (
            <section key={heading} className="mt-10">
              <h2 className="font-serif text-[28px] leading-tight md:text-[32px]">{heading}</h2>
              <p className="mt-2 text-[17px] leading-[1.5] text-soft md:text-lg">{text}</p>
            </section>
          ))}
          <section className="mt-16">
            <h2 className="font-serif text-[34px] leading-tight md:text-[42px]">Preguntas frecuentes</h2>
            {faq.map(([question, answer, link]) => (
              <details key={question} className="border-t border-paper/20 py-4 first-of-type:mt-3">
                <summary className="cursor-pointer text-lg font-medium md:text-xl">{question}</summary>
                <p className="mt-3 text-[17px] leading-[1.5] text-soft md:text-lg">{answer}</p>
                {link && (
                  <Link href={link.href} className="mt-3 inline-block underline underline-offset-4">
                    {link.label}
                  </Link>
                )}
              </details>
            ))}
          </section>
          <QuoteLink preset={{ocasion: s.occasion}} className="btn btn-p mt-12">
            Pedir cotización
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
