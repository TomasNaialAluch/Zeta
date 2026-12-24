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
    <main className="on-dark bg-ink text-paper px-5 md:px-14 pt-[104px] md:pt-[136px] pb-20 md:pb-28">
      {/* La foto va arriba, junto al nombre: se ve al entrar, sin bajar (en celular, antes del texto). */}
      <div className="grid md:grid-cols-12 md:grid-rows-[auto_1fr] gap-x-8 gap-y-8 md:gap-y-12">
        <h1 className="t-serif text-[clamp(56px,17vw,82px)] uppercase !leading-[.88] md:text-[clamp(84px,9.4vw,150px)] text-canela md:col-span-7">Damián<br />Lezcano</h1>
        <div className="md:col-span-5 md:col-start-8 md:row-start-1 md:row-span-2">
          <Photo
            img={{src: photo, kind: 'Damián Lezcano, cocinero de ZETA', ratio: '4/5', size: 'full'}}
            sizes="(min-width:768px) 42vw,100vw"
            priority
          />
        </div>
        <div className="md:col-span-6 max-w-[620px] space-y-5 text-lg leading-[1.5] md:text-[21px]">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {phrase && <p className="font-serif text-[30px] italic leading-tight md:text-[38px]">{phrase}</p>}
          {closing && <p className="text-soft">{closing}</p>}
        </div>
      </div>
    </main>
  )
}
