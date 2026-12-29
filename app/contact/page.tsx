import QuoteForm from '@/components/contact/QuoteForm'
import ContactWizard from '@/components/contact/tira'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import {quoteForm, site} from '@/content/site'
import {pageMeta} from '@/lib/seo'

export const metadata = pageMeta({
  title: 'Contratar chef para cena o evento — ZETA',
  description: 'Contanos la fecha, el lugar y cuántos son. Armamos tu cena privada, asado o evento en Buenos Aires con el chef Damián Lezcano.',
  path: '/contacto',
})

export default function ContactPage() {
  // Cuál se muestra se elige en content/site.ts. La tira está apagada: ver components/contact/tira/README.md.
  if (quoteForm === 'pantalla') return <QuoteForm />
  return (
    <main className="bg-paper text-ink px-5 md:px-10 pt-28 pb-10 min-h-[100svh] flex flex-col">
      <h1 className="sr-only">Contratar un chef para tu cena privada o evento en Buenos Aires</h1>
      <p className="meta mb-10">
        HAGAMOS ALGO. — Buenos Aires, Argentina ·{' '}
        <a href={`https://instagram.com/${site.ig}`} className="underline mr-3">
          @{site.ig}
        </a>{' '}
        <WhatsAppLink className="underline mr-3" />{' '}
        <a href={`mailto:${site.email}`} className="underline">
          {site.email}
        </a>
      </p>
      <ContactWizard />
    </main>
  )
}
