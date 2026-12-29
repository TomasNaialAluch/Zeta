import Image from 'next/image'
import SectionHead from '@/components/home/SectionHead'
import QuoteLink from '@/components/ui/QuoteLink'
import {services} from '@/content/services'

/** Qué se puede contratar, según la ocasión. Va apenas termina la portada. */
export default function Services() {
  return (
    <section id="servicios">
      <SectionHead title="Qué podés contratar">Elegí la ocasión. El menú y el presupuesto se arman a medida.</SectionHead>
      <div className="pan">
        {services.map(({name, text, cta, preset, color, photo}) => (
          <article key={name}>
            <div className="pan-in">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width:768px) 45vw,100vw" className="object-cover" style={{objectPosition: photo.position}} />
              <div className="pan-tx">
                <h3 className={`t-serif text-[42px] uppercase md:text-[clamp(32px,3.7vw,53px)] ${color}`}>{name}</h3>
                <p className="mb-4 mt-2.5 text-[17px] leading-[1.42] md:mb-[22px] md:mt-4 md:min-h-[81px] md:text-[clamp(16px,1.32vw,19px)]">{text}</p>
                <QuoteLink preset={preset} className="btn lg:!px-[26px] md:!px-4">
                  {cta}
                </QuoteLink>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
