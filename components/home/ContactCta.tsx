import NavLink from '@/components/layout/NavLink'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import {HEIGHTS, SPICES} from '@/content/spices'

/** Cierre del inicio: la estantería de especias otra vez, quieta, y los dos caminos para cotizar. */
export default function ContactCta() {
  return (
    <section data-quote-end className="relative flex h-[480px] flex-col justify-end overflow-hidden bg-ink px-5 pb-10 md:h-[560px] md:px-14 md:pb-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="spice-tilt is-on">
          {SPICES.map((name, i) => (
            <div key={name} className="spice-spine" style={{height: `${HEIGHTS[i]}%`}}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/especias/lomos/${name}.webp`} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-ink/60" />
      </div>
      <h2 className="t-serif relative mb-2.5 text-[clamp(64px,20vw,78px)] uppercase md:text-[clamp(90px,10.4vw,150px)]">Hagamos algo.</h2>
      <p className="relative mb-[30px] font-serif text-[26px] italic leading-none md:text-[34px]">Cocinamos para que algo suceda.</p>
      <div className="relative flex gap-3.5">
        <NavLink href="/contacto" className="btn btn-p flex-1 !px-2.5 md:flex-none md:!px-[26px]">
          Pedir cotización
        </NavLink>
        <WhatsAppLink className="btn flex-1 !px-2.5 md:flex-none md:!px-[26px]">WhatsApp</WhatsAppLink>
      </div>
    </section>
  )
}
