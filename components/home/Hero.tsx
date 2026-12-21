import NavLink from '@/components/layout/NavLink'
import IntroVideo from '@/components/home/IntroVideo'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import SpiceCollage from '@/components/home/SpiceCollage'

export default function Hero() {
  return (
    <section className="relative h-[100svh] bg-ink text-paper flex flex-col justify-end px-5 md:px-10 pb-8">
      <SpiceCollage />
      <h1 className="relative">
        <span data-hero-line="0" className="h-xl block">ZETA</span>
        <span className="relative font-serif text-[clamp(1.75rem,5vw,3.75rem)] leading-[.95] block mt-4">
          <span data-hero-line="1" className="block">PRODUCTO.</span>
          <span data-hero-line="2" className="block">OFICIO.</span>
          <span data-hero-line="3" className="block">HOSPITALIDAD.</span>
        </span>
      </h1>
      <p className="relative font-serif text-2xl md:text-4xl leading-tight mt-6 max-w-3xl">
        Chef privado en Buenos Aires. Eventos privados, catering a medida y experiencias gastronómicas a domicilio.
      </p>
      <p className="relative font-serif italic text-xl mt-2">Cocinamos para que algo suceda.</p>
      <div className="relative flex flex-wrap gap-3 mt-6">
        <NavLink href="/contacto" className="meta inline-flex h-12 items-center px-6 bg-paper text-ink hover:opacity-80 transition-opacity">
          PEDIR COTIZACIÓN
        </NavLink>
        <WhatsAppLink className="meta inline-flex h-12 items-center px-6 border border-paper hover:bg-paper hover:text-ink transition-colors" />
        <NavLink href="/#servicios" className="meta inline-flex h-12 items-center px-6 border border-paper hover:bg-paper hover:text-ink transition-colors">
          VER SERVICIOS
        </NavLink>
        <IntroVideo />
      </div>
      <div className="relative meta mt-6 flex flex-col md:flex-row md:justify-between gap-1">
        <span>CABA Y GRAN BUENOS AIRES</span>
        <span>TODO EL PAÍS, CON COORDINACIÓN PREVIA</span>
      </div>
    </section>
  )
}
