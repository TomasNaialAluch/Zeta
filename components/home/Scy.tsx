import Link from 'next/link'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import {scy} from '@/content/scy'

/** SCY en el inicio: una franja corta después de los trabajos, para no competir con los eventos. */
export default function Scy() {
  return (
    <section id="scy" className="grid md:grid-cols-12 gap-x-10 gap-y-4 border-t border-g2 px-5 md:px-10 py-12 md:py-16">
      <div className="md:col-span-4">
        <p className="meta">VIANDAS ARTESANALES</p>
        <h2 className="font-serif text-6xl md:text-7xl leading-none mt-2">{scy.name}</h2>
      </div>
      <div className="md:col-span-8 max-w-2xl">
        <p className="font-serif text-xl md:text-2xl">{scy.paragraphs[0]}</p>
        <div className="flex flex-wrap gap-x-8 gap-y-2 mt-5">
          <WhatsAppLink message={scy.whatsapp} className="meta py-2 underline underline-offset-4 hover:opacity-60 transition-opacity">
            CONSULTAR EL MENÚ SEMANAL →
          </WhatsAppLink>
          <Link href="/scy" className="meta py-2 underline underline-offset-4 hover:opacity-60 transition-opacity">
            CONOCER SCY →
          </Link>
        </div>
      </div>
    </section>
  )
}
