import IntroVideo from '@/components/home/IntroVideo'
import Hero from '@/components/home/Hero'
import SelectedWork from '@/components/home/SelectedWork'
import Experience from '@/components/home/Experience'
import Services from '@/components/home/Services'
import Scy from '@/components/home/Scy'
import ContactCta from '@/components/home/ContactCta'
import {getProjects} from '@/lib/projects-store'
import {getVideos} from '@/lib/videos-store'
import {pageMeta} from '@/lib/seo'

export const metadata = pageMeta({
  title: 'Chef privado en Buenos Aires — ZETA',
  description: 'Chef privado en Buenos Aires: cenas privadas, asados, eventos y pop ups por Damián Lezcano. Contanos qué querés hacer y lo cocinamos.',
  path: '/',
})

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [projects, videos] = await Promise.all([getProjects(), getVideos()])
  return (
    <main>
      <IntroVideo />
      <Hero />
      <Services />
      <Experience videos={videos} />
      <SelectedWork projects={projects} />
      <Scy />
      <ContactCta />
    </main>
  )
}
