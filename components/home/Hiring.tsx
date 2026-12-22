import Link from 'next/link'
import SectionHead from '@/components/home/SectionHead'
import Reveal from '@/components/ui/Reveal'
import {extras, hiringSteps, included, zones} from '@/content/services'

const List = ({title, items, className}: {title: string; items: string[]; className?: string}) => (
  <div className="mb-2.5 bg-coal2 px-[22px] py-7 md:mb-0 md:px-11 md:pb-12 md:pt-11">
    <h3 className={`t-serif mb-4 text-4xl uppercase md:mb-[26px] md:text-[clamp(34px,3.2vw,46px)] ${className ?? ''}`}>{title}</h3>
    <ul className="gap-x-9 lg:columns-2">
      {items.map((item) => (
        <li key={item} className="break-inside-avoid border-t border-white/[.17] py-[9px] text-lg md:py-[11px] md:text-[clamp(17px,1.46vw,21px)]">
          {item}
        </li>
      ))}
    </ul>
  </div>
)

/** Cómo se contrata, qué entra en el precio y dónde se trabaja. */
export default function Hiring() {
  return (
    <section id="contratar">
      <SectionHead title="Contratar son tres pasos" />
      <Reveal>
        <ol className="px-5 md:grid md:grid-cols-3 md:gap-12 md:px-14">
          {hiringSteps.map(({title, text, color, link}, i) => (
            <li key={title} className="mb-[34px] grid grid-cols-[84px_1fr] md:mb-0 md:block">
              <span aria-hidden className={`row-span-2 block font-serif text-[110px] leading-[.8] md:text-[clamp(120px,11.8vw,170px)] ${color}`}>
                {i + 1}
              </span>
              <h3 className="t-serif mb-1.5 text-[33px] uppercase md:mb-3 md:mt-6 md:text-[clamp(32px,2.9vw,42px)]">{title}</h3>
              <p className="max-w-[370px] text-[17px] md:text-[19px]">
                {text}
                {link && (
                  <>
                    {' '}
                    <Link href={link.href} className="underline decoration-1 underline-offset-4 hover:text-oro">
                      {link.label}
                    </Link>
                    .
                  </>
                )}
              </p>
            </li>
          ))}
        </ol>
      </Reveal>
      <Reveal className="px-5 pt-6 md:grid md:grid-cols-[1.25fr_1fr] md:gap-2.5 md:px-14 md:pt-20">
        <List title="Esto ya está incluido" items={included} className="text-oro" />
        <List title="Se cotiza aparte" items={extras} />
      </Reveal>
      <p className="px-5 pt-[26px] font-serif text-[28px] leading-[1.2] md:px-14 md:pt-11 md:text-[34px]">{zones}</p>
    </section>
  )
}
