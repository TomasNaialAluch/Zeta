import {terms, termsIntro, termsTitle} from '@/content/terms'
import {pageMeta} from '@/lib/seo'

export const metadata = pageMeta({
  title: `${termsTitle} — ZETA`,
  description: 'Reserva de fecha, seña, cancelación, reprogramación y demás condiciones para contratar a ZETA.',
  path: '/terminos',
})

export default function TermsPage() {
  return (
    <main className="on-dark bg-ink text-paper px-5 md:px-14 pt-[104px] md:pt-[136px] pb-20 md:pb-28">
      <h1 className="t-serif text-[46px] uppercase md:text-[clamp(64px,6.67vw,96px)] max-w-5xl">{termsTitle}</h1>
      <p className="mt-7 max-w-[760px] text-lg leading-[1.5] text-soft md:text-[21px]">{termsIntro}</p>
      <div className="mt-14">
        {terms.map(({n, title, body}) => (
          <section key={n} className="grid md:grid-cols-12 gap-x-10 gap-y-3 border-t border-paper/20 py-8 md:py-10">
            <h2 className="md:col-span-5 flex gap-4 font-serif text-[30px] leading-[1.05] md:text-[34px]">
              <span className="w-9 shrink-0 text-oro">{n}</span>
              {title}
            </h2>
            <div className="md:col-span-7 max-w-2xl space-y-3 text-[17px] leading-relaxed md:text-lg">
              {body.map((block, i) =>
                typeof block === 'string' ? (
                  <p key={i}>{block}</p>
                ) : (
                  <ul key={i} className="list-disc pl-5 space-y-1">
                    {block.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ),
              )}
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
