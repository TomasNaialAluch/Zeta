import {terms, termsIntro, termsTitle, termsValidity} from '@/content/terms'
import {pageMeta} from '@/lib/seo'

export const metadata = pageMeta({
  title: `${termsTitle} — ZETA`,
  description: 'Reserva de fecha, seña, cancelación, reprogramación y demás condiciones para contratar a ZETA.',
  path: '/terminos',
})

export default function TermsPage() {
  return (
    <main className="px-5 md:px-10 pt-28 pb-16">
      <p className="meta">{termsValidity}</p>
      <h1 className="font-serif text-5xl md:text-8xl leading-[.95] mt-6 max-w-5xl">{termsTitle}</h1>
      <p className="font-serif text-2xl md:text-3xl mt-8 max-w-3xl">{termsIntro}</p>
      <div className="mt-14">
        {terms.map(({n, title, body}) => (
          <section key={n} className="grid md:grid-cols-12 gap-x-10 gap-y-3 border-t border-g2 py-8">
            <h2 className="md:col-span-5 flex gap-4 font-serif text-3xl leading-none">
              <span className="meta text-g1 pt-1">{n}</span>
              {title}
            </h2>
            <div className="md:col-span-7 max-w-2xl space-y-3 leading-relaxed">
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
