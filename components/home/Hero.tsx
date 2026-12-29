import NavLink from '@/components/layout/NavLink'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import SpiceWord from '@/components/home/SpiceWord'

/**
 * Portada: qué hace ZETA y cómo pedirlo. ZETA se arma con especias en 3D dentro de
 * `data-zeta-stage` (ver SpiceWord); la palabra en letras queda para lectores de pantalla y para equipos
 * sin 3D. Los textos con `data-hero-line` toman el color de la letra que se toca.
 * Los tamaños se miden también contra el alto, para que en notebooks bajas el título no se suba al encabezado.
 */
export default function Hero() {
  return (
    <section className="relative flex h-[100svh] min-h-[600px] flex-col justify-end bg-ink px-5 pb-[26px] text-paper md:px-14 md:pb-[clamp(20px,5svh,48px)]">
      <SpiceWord />
      <div data-zeta-stage aria-hidden className="mb-[2.4svh] mt-[84px] min-h-0 flex-1 md:mb-[3svh] md:mt-[92px]" />
      <p className="hero-zeta relative self-start">
        <span data-hero-line="0" className="t-serif inline-block !leading-[.8] text-oro text-[clamp(72px,min(29vw,13.5svh),176px)] md:text-[clamp(96px,min(12.2vw,19.5svh),176px)]">
          ZETA
        </span>
      </p>
      <h1 className="t-serif relative max-w-[900px] text-[clamp(34px,min(11.8vw,5.6svh),46px)] md:text-[clamp(40px,min(5.14vw,8.2svh),74px)]">
        Chef privado para cenas y eventos en Buenos Aires.
      </h1>
      <p className="relative mb-5 mt-3.5 max-w-[660px] text-[clamp(16px,2.2svh,18px)] leading-[1.45] md:mb-[3svh] md:mt-[2.2svh] md:text-[clamp(17px,2.4svh,21px)]">
        Diseñamos el menú, hacemos las compras, cocinamos donde sea tu evento y dejamos limpio el espacio de trabajo.
      </p>
      <div className="relative flex gap-3.5 md:self-start">
        <NavLink href="/contacto" className="btn btn-p flex-1 !px-2.5 md:flex-none md:!px-[26px]">
          Pedir cotización
        </NavLink>
        <WhatsAppLink className="btn flex-1 !px-2.5 md:flex-none md:!px-[26px]">WhatsApp</WhatsAppLink>
      </div>
      <div className="pointer-events-none relative mt-5 flex flex-col-reverse gap-2.5 md:mt-[3.7svh] md:flex-row md:items-end md:justify-between">
        <p className="font-serif text-2xl italic leading-none">
          <span data-hero-line="1">Producto.</span> <span data-hero-line="2">Oficio.</span> <span data-hero-line="3">Hospitalidad.</span>
        </p>
        <span>Respondemos dentro de las 24 horas hábiles</span>
      </div>
    </section>
  )
}
