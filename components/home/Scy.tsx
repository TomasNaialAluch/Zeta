import Image from 'next/image'
import Link from 'next/link'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import {scy} from '@/content/scy'

/** SCY en el inicio: unidad aparte, con su color y su propio WhatsApp. */
export default function Scy() {
  return (
    <section id="scy" className="mt-[72px] bg-scy md:mt-[110px] md:grid md:min-h-[520px] md:grid-cols-2">
      <div className="flex flex-col items-start justify-center px-5 pb-11 pt-9 md:px-14 md:py-16">
        <h2 className="t-serif text-[116px] !leading-[.85] text-verde md:text-[150px]">{scy.name}</h2>
        <h3 className="t-serif mb-[18px] mt-3.5 text-[31px] uppercase md:text-[38px]">{scy.title}</h3>
        <p className="mb-7 max-w-[500px] text-lg md:text-xl">{scy.short}</p>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          <WhatsAppLink message={scy.whatsapp} className="btn btn-p !px-[min(18px,4.4vw)] md:!px-[26px]">
            Menú de la semana por WhatsApp
          </WhatsAppLink>
          <Link href="/scy" className="py-2 underline decoration-1 underline-offset-4 hover:text-verde">
            Conocer SCY
          </Link>
        </div>
      </div>
      <div className="relative h-[250px] md:h-auto">
        {/* Provisoria: cambiarla cuando haya una foto de las viandas. */}
        <Image src="/home/scy.jpg" alt="Morrones verdes" fill sizes="(min-width:768px) 50vw,100vw" className="object-cover brightness-[.62]" />
      </div>
    </section>
  )
}
