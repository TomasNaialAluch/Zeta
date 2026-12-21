import Link from 'next/link'

export default function ContactCta() {
  return (
    <section data-quote-end className="bg-ink text-paper px-5 md:px-10 py-24">
      <Link href="/contacto" className="block">
        <span className="h-xl block">HAGAMOS<br />ALGO.</span>
        <span className="meta mt-8 block">PEDIR COTIZACIÓN →</span>
      </Link>
    </section>
  )
}
