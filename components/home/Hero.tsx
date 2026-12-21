import NavLink from '@/components/layout/NavLink'
import IntroVideo from '@/components/home/IntroVideo'
import SpiceCollage from '@/components/home/SpiceCollage'

export default function Hero() {
  return (
    <section className="relative h-[100svh] bg-ink text-paper flex flex-col justify-end px-5 md:px-10 pb-8">
      <SpiceCollage />
      <h1 className="relative">
        <span className="sr-only">Chef privado en Buenos Aires: cocina para cenas privadas y eventos. </span>
        <span data-hero-line="0" className="h-xl block">ZETA</span>
        <span className="relative font-serif text-[clamp(2.2rem,8vw,6rem)] leading-[.95] block mt-4">
          <span data-hero-line="1" className="block">PRODUCTO.</span>
          <span data-hero-line="2" className="block">OFICIO.</span>
          <span data-hero-line="3" className="block">HOSPITALIDAD.</span>
        </span>
      </h1>
      <p className="relative font-serif italic text-2xl mt-6">Cocinamos para que algo suceda.</p>
      <div className="relative flex flex-wrap gap-3 mt-6">
        <NavLink href="/contacto" className="meta inline-flex h-12 items-center px-6 bg-paper text-ink hover:opacity-80 transition-opacity">
          ENVIAR CONSULTA
        </NavLink>
        <NavLink href="/#servicios" className="meta inline-flex h-12 items-center px-6 border border-paper hover:bg-paper hover:text-ink transition-colors">
          VER SERVICIOS
        </NavLink>
        <IntroVideo />
      </div>
      <div className="relative meta mt-6 flex flex-col md:flex-row md:justify-between gap-1">
        <span>Buenos Aires — Argentina</span>
        <span>CENAS PRIVADAS / EVENTOS / POP UPS / COLABORACIONES</span>
      </div>
    </section>
  )
}
