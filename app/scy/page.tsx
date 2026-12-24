import Image from 'next/image'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import {scy} from '@/content/scy'
import {pageMeta} from '@/lib/seo'

export const metadata = pageMeta({
  title: 'SCY, viandas artesanales — ZETA',
  description: 'Viandas artesanales de ZETA, con un menú que cambia semanalmente. Consultá el menú de la semana por WhatsApp.',
  path: '/scy',
})

export default function ScyPage() {
  return (
    <main className="on-dark bg-scy text-paper md:grid md:min-h-[100svh] md:grid-cols-2">
      <div className="flex flex-col items-start justify-center px-5 pb-12 pt-[104px] md:px-14 md:pb-20 md:pt-[124px]">
        <h1 className="t-serif text-[116px] !leading-[.85] text-verde md:text-[clamp(150px,14vw,220px)]">{scy.name}</h1>
        <p className="t-serif mb-6 mt-4 text-[31px] uppercase md:text-[42px]">{scy.title}</p>
        <div className="max-w-[560px] space-y-4 text-lg leading-[1.5] md:text-[21px]">
          {scy.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <WhatsAppLink message={scy.whatsapp} className="btn btn-p mt-9 !px-[min(18px,4.4vw)] md:!px-[26px]">
          Menú de la semana por WhatsApp
        </WhatsAppLink>
      </div>
      <div className="relative h-[300px] md:h-auto">
        {/* Provisoria, la misma del inicio: cambiarla cuando haya una foto de las viandas. */}
        <Image src="/home/scy.jpg" alt="Morrones verdes" fill priority sizes="(min-width:768px) 50vw,100vw" className="object-cover brightness-[.62]" />
      </div>
    </main>
  )
}
