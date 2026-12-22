import Link from 'next/link'
import Reveal from '@/components/ui/Reveal'
import {conditions, hiringSteps, services} from '@/content/services'

/** Qué ofrece ZETA y cómo se contrata. Va apenas empieza la página, después del hero. */
export default function Services() {
  return (
    <section id="servicios" className="px-5 md:px-10 py-14 md:py-20">
      <p className="meta mb-6">SERVICIOS</p>
      <Reveal className="grid md:grid-cols-3 gap-x-10">
        {services.map(({name, description, links}) => (
          <div key={name} className="border-t border-g2 py-6">
            <h2 className="font-serif text-4xl leading-none md:min-h-[2em]">{name}</h2>
            <p className="font-serif text-xl mt-3 max-w-md">{description}</p>
            <div className="flex flex-wrap gap-x-6 mt-2">
              {links.map(({label, href}) => (
                <Link key={label} href={href} className="meta py-2 underline underline-offset-4 hover:opacity-60 transition-opacity">
                  {label} →
                </Link>
              ))}
            </div>
          </div>
        ))}
      </Reveal>

      <Reveal className="border-t border-g2 pt-6 mt-6">
        <h2 className="meta mb-6">CÓMO CONTRATAR</h2>
        <ol className="grid md:grid-cols-3 gap-6 md:gap-10">
          {hiringSteps.map(({text, link}, i) => (
            <li key={text} className="flex gap-4">
              <span className="meta text-g1 pt-1">{i + 1}</span>
              <div>
                <p className="font-serif text-2xl leading-tight">{text}</p>
                {link && (
                  <Link href={link.href} className="meta inline-block py-2 underline underline-offset-4 hover:opacity-60 transition-opacity">
                    {link.label} →
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>
        <dl className="grid md:grid-cols-3 gap-6 md:gap-10 border-t border-g2 mt-10 pt-6">
          {conditions.map(({title, text}) => (
            <div key={title}>
              <dt className="meta">{title}</dt>
              <dd className="mt-2">{text}</dd>
            </div>
          ))}
        </dl>
        <Link href="/contacto" className="meta mt-10 inline-flex h-14 items-center px-10 bg-ink text-paper hover:opacity-80 transition-opacity">
          PEDIR COTIZACIÓN →
        </Link>
      </Reveal>
    </section>
  )
}
