import IntroVideo from '@/components/home/IntroVideo'
import Hero from '@/components/home/Hero'
import SelectedWork from '@/components/home/SelectedWork'
import Experience from '@/components/home/Experience'
import Services from '@/components/home/Services'
import ContactCta from '@/components/home/ContactCta'
import {pageMeta} from '@/lib/seo'

export const metadata = pageMeta({
  title: 'Chef privado en Buenos Aires — ZETA',
  description: 'Chef privado en Buenos Aires: cenas privadas, asados, eventos y pop ups por Damián Lezcano. Contanos qué querés hacer y lo cocinamos.',
  path: '/',
})

export default function HomePage() {
  return (
    <main>
      <IntroVideo />
      <Hero />
      <Experience />
      <SelectedWork />
      <Services />
      <ContactCta />
    </main>
  )
}
