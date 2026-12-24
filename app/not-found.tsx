import NavLink from '@/components/layout/NavLink'

export const metadata = {title: 'Página no encontrada', robots: {index: false}}

export default function NotFound() {
  return (
    <main className="on-dark flex min-h-[80svh] flex-col items-start justify-center bg-ink px-5 pb-16 pt-[104px] text-paper md:px-14">
      <h1 className="t-serif text-[56px] uppercase md:text-[clamp(72px,7.5vw,120px)]">Esta página no está.</h1>
      <p className="mt-5 max-w-[520px] text-lg text-soft md:text-[21px]">Puede que el link esté mal escrito o que la hayamos movido.</p>
      <div className="mt-8 flex flex-wrap gap-3.5">
        <NavLink href="/" className="btn btn-p">
          Ir al inicio
        </NavLink>
        <NavLink href="/trabajos" className="btn">
          Ver trabajos
        </NavLink>
      </div>
    </main>
  )
}
