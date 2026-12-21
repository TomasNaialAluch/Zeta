import Photo from '@/components/ui/Photo'
import {getSobreMi} from '@/lib/about-store'
import {pageMeta} from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata = pageMeta({
  title: 'Damián Lezcano, chef privado en Buenos Aires — ZETA',
  description: 'Damián Lezcano es el cocinero detrás de ZETA: producto, oficio y hospitalidad en cenas privadas, eventos y colaboraciones en Buenos Aires.',
  path: '/sobre-mi',
})

export default async function AboutPage() {
  const {photo, paragraphs, phrase, closing} = await getSobreMi()
  return (
    <main className="px-5 md:px-10 pt-28 pb-16">
      {/* La foto va arriba, junto al nombre: se ve al entrar, sin bajar (en celular, antes del texto). */}
      <div className="grid md:grid-cols-12 md:grid-rows-[auto_1fr] gap-x-8 gap-y-8 md:gap-y-12">
        <h1 className="h-xl md:col-span-7">DAMIÁN<br />LEZCANO</h1>
        <div className="md:col-span-5 md:col-start-8 md:row-start-1 md:row-span-2">
          <Photo
            img={{src: photo, kind: 'Damián Lezcano, cocinero de ZETA', ratio: '4/5', size: 'full'}}
            sizes="(min-width:768px) 42vw,100vw"
            priority
          />
        </div>
        <div className="md:col-span-6 font-serif text-2xl space-y-5">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {phrase && <p className="italic">{phrase}</p>}
          {closing && <p className="meta">{closing}</p>}
        </div>
      </div>
    </main>
  )
}
