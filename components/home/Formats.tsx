import Image from 'next/image'
import SectionHead from '@/components/home/SectionHead'
import SpiceLine from '@/components/home/SpiceLine'
import QuoteLink from '@/components/ui/QuoteLink'
import {formats} from '@/content/services'

/** Fila de cada especia en la hoja de granos: cúrcuma, ají molido y orégano. */
const SPICE_ROW = {'text-oro': 0, 'text-rojo': 1, 'text-verde': 2}

/** Los formatos que se pueden pedir, cada uno con algo que ya se hizo. */
export default function Formats() {
  return (
    <section id="formatos">
      <SectionHead title="Cómo puede ser">Tres formatos que ya hicimos y podés pedir para tu evento.</SectionHead>
      <div className="group relative space-y-10 md:space-y-9">
        {formats.map(({name, text, example, cta, color, bar, photo}, i) => (
          <article key={name} data-spice-block={SPICE_ROW[color]} className="bg-coal md:grid md:min-h-[clamp(420px,33.3vw,560px)] md:grid-cols-2">
            <div className={`relative h-[290px] md:h-auto ${i % 2 ? '' : 'md:order-2'}`}>
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width:768px) 50vw,100vw" className="object-cover" style={{objectPosition: photo.position}} />
            </div>
            <div data-spice-column className="flex flex-col items-start justify-center px-5 pb-[26px] pt-[22px] md:px-14 md:py-[50px]">
              <h3 data-spice-title className={`spice-title t-serif text-[min(45px,12.4vw)] uppercase md:text-[clamp(38px,5.28vw,76px)] ${color}`}>{name}</h3>
              <p className="mb-[18px] mt-2.5 max-w-[520px] text-lg leading-[1.4] md:mb-6 md:mt-[18px] md:text-[22px]">{text}</p>
              <div data-spice-bar className={`mb-[22px] max-w-[520px] border-l-4 pl-[22px] group-data-[spice-ready]:border-transparent text-[17px] md:mb-7 md:text-lg ${bar}`}>
                <h4 className="mb-1 font-serif text-[30px] leading-[1.1]">{example.title}</h4>
                <p>{example.text}</p>
              </div>
              <QuoteLink preset={{formato: name}} className="btn btn-p w-full md:w-auto">
                {cta}
              </QuoteLink>
            </div>
          </article>
        ))}
        <SpiceLine />
      </div>
    </section>
  )
}
