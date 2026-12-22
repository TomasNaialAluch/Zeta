import IntroVideo from '@/components/home/IntroVideo'
import Hero from '@/components/home/Hero'
import SelectedWork from '@/components/home/SelectedWork'
import Experience from '@/components/home/Experience'
import Services from '@/components/home/Services'
import Formats from '@/components/home/Formats'
import Hiring from '@/components/home/Hiring'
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
    <main className="on-dark bg-ink text-paper">
      <IntroVideo />
      <Hero />
      <Services />
      <Formats />
      <Hiring />
      <SelectedWork projects={projects} />
      <Experience videos={videos} />
      <Scy />
      <ContactCta />
    </main>
  )
}
