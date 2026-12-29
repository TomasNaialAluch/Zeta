import Reveal from '@/components/ui/Reveal'

/** Título grande de sección, con una bajada corta al costado. */
export default function SectionHead({title, children}: {title: string; children?: React.ReactNode}) {
  return (
    <Reveal className="px-5 pb-7 pt-[72px] md:flex md:items-end md:justify-between md:gap-[60px] md:px-14 md:pb-11 md:pt-[110px]">
      <h2 className="t-serif text-[clamp(44px,14vw,54px)] uppercase md:text-[clamp(54px,6.67vw,96px)]">{title}</h2>
      {children && <p className="mt-3.5 max-w-[430px] text-lg text-soft md:mt-0 md:text-[21px]">{children}</p>}
    </Reveal>
  )
}
