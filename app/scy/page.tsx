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
    <main className="px-5 md:px-10 pt-28 pb-16 min-h-[80svh]">
      <p className="meta">VIANDAS ARTESANALES</p>
      <h1 className="h-xl mt-8">{scy.name}</h1>
      <div className="mt-8 max-w-3xl space-y-5 font-serif text-2xl md:text-3xl">
        {scy.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <WhatsAppLink message={scy.whatsapp} className="meta mt-10 inline-flex min-h-14 items-center px-8 py-4 bg-ink text-paper hover:opacity-80 transition-opacity">
        CONSULTAR EL MENÚ SEMANAL →
      </WhatsAppLink>
    </main>
  )
}
