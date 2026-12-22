'use client'

import {Fragment, useEffect, useRef, useState} from 'react'
import VideoDialog from '@/components/ui/VideoDialog'
import {stripFocus, type ExperienceVideo} from '@/content/experience'
import {HEIGHTS, SPICES} from '@/content/spices'

// Los dos primeros videos de "La experiencia" ocupan el lugar de un lomo cada uno.
// El lugar cambia entre compu y celular, donde entran menos.
const SLOTS = {desktop: [12, 14], mobile: [9, 13]}

const START_MS = 150 // negro puro antes de empezar
const STAGGER_MS = 50 // retraso entre lomo y lomo
const ENTRY_MS = SPICES.length * STAGGER_MS + 1200
// Color representativo de cada lomo (mismo orden que SPICES), ajustado para leerse sobre fondo oscuro.
const SPINE_COLORS = ['hsl(9 61% 61%)','hsl(358 82% 58%)','hsl(2 59% 69%)','hsl(10 69% 58%)','hsl(3 72% 58%)','hsl(12 82% 58%)','hsl(359 58% 58%)','hsl(39 81% 60%)','hsl(22 72% 58%)','hsl(32 90% 58%)','hsl(43 90% 63%)','hsl(96 55% 58%)','hsl(76 79% 58%)','hsl(19 68% 58%)','hsl(32 55% 58%)','hsl(28 55% 58%)','hsl(32 55% 58%)','hsl(25 55% 58%)']
const BLINK_MS = 900 // parpadeo en negro del lomo tocado
const FLIGHT_MS = 750 // viaje del color hasta el texto

const IDLE_MS = 1800 // sin mover el mouse, el brillo se pasea solo cada tanto

/**
 * Fondo del Hero: negro al principio. Al apoyar el mouse (o tocar) aparecen lomos de
 * especias como en una estantería, inclinados, y se quedan. El brillo de cristal
 * sigue al mouse; si el mouse está quieto, se pasea solo por los lomos al azar.
 * Dos de las tiras son videos de eventos: al tocarlas se abren a pantalla completa.
 */
export default function SpiceCollage({videos}: {videos: ExperienceVideo[]}) {
  const root = useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = useState(false)
  const [entered, setEntered] = useState(false) // terminó la entrada escalonada
  const [lit, setLit] = useState<number | null>(null)
  const [blink, setBlink] = useState<number | null>(null)
  const [open, setOpen] = useState<ExperienceVideo | null>(null)
  const lastMove = useRef(0)
  const nextLine = useRef(0) // a cuál de los 4 textos le toca el próximo color

  // Entrada: negro al cargar y, enseguida, los lomos aparecen de izquierda a derecha y quedan.
  // Si la intro en video está en pantalla, se espera a que termine (evento `zeta:intro-done`).
  useEffect(() => {
    let t1 = 0
    let t2 = 0
    const start = () => {
      window.clearTimeout(t1)
      window.removeEventListener('zeta:intro-done', start)
      // Con "reducir movimiento" la entrada sigue, pero solo como fundido (ver globals.css).
      t1 = window.setTimeout(() => {
        lastMove.current = Date.now() + ENTRY_MS // el brillo solitario espera a que termine la entrada
        setRevealed(true)
      }, START_MS)
      t2 = window.setTimeout(() => setEntered(true), START_MS + ENTRY_MS)
    }
    if (document.documentElement.dataset.intro === 'playing') {
      window.addEventListener('zeta:intro-done', start, {once: true})
      t1 = window.setTimeout(start, 30000) // tope de seguridad: nunca quedar en negro esperando
    } else {
      start()
    }
    return () => {
      window.removeEventListener('zeta:intro-done', start)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])

  // El collage escucha al <section> que lo contiene, porque el texto del Hero queda por encima.
  useEffect(() => {
    const host = root.current?.parentElement
    if (!host) return

    const onMove = (e: PointerEvent) => {
      lastMove.current = Date.now()
      const spine = document
        .elementsFromPoint(e.clientX, e.clientY)
        .find(el => (el as HTMLElement).dataset?.spine !== undefined) as HTMLElement | undefined
      setLit(spine ? Number(spine.dataset.spine) : null)
    }
    const onLeave = () => setLit(null)

    // Clic/toque en un lomo: parpadea en negro y su color viaja al siguiente texto del Hero.
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('a,button,dialog')) return
      const spine = document
        .elementsFromPoint(e.clientX, e.clientY)
        .find(el => (el as HTMLElement).dataset?.spine !== undefined) as HTMLElement | undefined
      if (!spine) return
      const i = Number(spine.dataset.spine)
      lastMove.current = Date.now()

      setBlink(null)
      requestAnimationFrame(() => setBlink(i))
      window.setTimeout(() => setBlink(prev => (prev === i ? null : prev)), BLINK_MS)

      const lines = Array.from(host.querySelectorAll<HTMLElement>('[data-hero-line]'))
      if (!lines.length) return
      const target = lines[nextLine.current % lines.length]
      nextLine.current += 1
      const color = SPINE_COLORS[i]
      const paint = () => {
        target.style.transition = 'color .6s ease'
        target.style.color = color
      }

      // Una bolita del color del lomo vuela desde el toque hasta el texto y lo tiñe al llegar.
      // La pide la persona con su click: se anima siempre, incluso con "reducir movimiento".
      // Se mide la palabra y no su renglón, que ocupa todo el ancho: si no, la bolita cae al costado.
      const word = document.createRange()
      word.selectNodeContents(target)
      const box = word.getBoundingClientRect()
      const orb = document.createElement('div')
      orb.setAttribute('aria-hidden', 'true')
      orb.style.cssText = `position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;pointer-events:none;z-index:50;background:${color};box-shadow:0 0 28px 6px ${color}`
      document.body.appendChild(orb)
      const tx = box.left + box.width / 2
      const ty = box.top + box.height / 2
      const mx = (e.clientX + tx) / 2
      const my = Math.min(e.clientY, ty) - 90 // pasa por arriba, en arco
      const anim = orb.animate(
        [
          {transform: `translate(${e.clientX}px,${e.clientY}px) scale(.6)`, opacity: 0.2, offset: 0},
          {transform: `translate(${e.clientX}px,${e.clientY}px) scale(1.1)`, opacity: 1, offset: 0.12},
          {transform: `translate(${mx}px,${my}px) scale(1)`, opacity: 1, offset: 0.55},
          {transform: `translate(${tx}px,${ty}px) scale(.7)`, opacity: 0.9, offset: 1},
        ],
        {duration: FLIGHT_MS, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards'},
      )
      anim.onfinish = () => {
        orb.remove()
        paint()
      }
    }

    host.addEventListener('pointerenter', onMove)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerdown', onMove)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('click', onClick)
    return () => {
      host.removeEventListener('pointerenter', onMove)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerdown', onMove)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('click', onClick)
    }
  }, [])

  // Brillo aleatorio de a uno cuando el mouse está quieto.
  useEffect(() => {
    if (!revealed) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const id = window.setInterval(() => {
      if (Date.now() - lastMove.current < IDLE_MS) return
      setLit(prev => {
        let next = Math.floor(Math.random() * SPICES.length)
        if (next === prev) next = (next + 1) % SPICES.length
        return next
      })
    }, 1400)
    return () => window.clearInterval(id)
  }, [revealed])

  /** Los videos que van en el lugar del lomo `i`, y en qué pantallas. */
  const slots = (i: number) =>
    videos.slice(0, 2).flatMap((video, v) => [
      ...(SLOTS.desktop[v] === i ? [{video, show: 'hidden md:block'}] : []),
      ...(SLOTS.mobile[v] === i ? [{video, show: 'md:hidden'}] : []),
    ])
  const hiddenFor = (i: number) => slots(i).map(({show}) => (show === 'md:hidden' ? 'hidden md:block' : 'md:hidden')).join(' ')

  return (
    <div ref={root} className="spice-shelf absolute inset-0 overflow-clip pointer-events-none">
      <div aria-hidden className={`spice-tilt ${revealed ? 'is-on' : ''}`}>
        {SPICES.map((name, i) => {
          const delay = revealed && !entered ? `${i * STAGGER_MS}ms` : '0ms'
          return (
            <Fragment key={name}>
              {slots(i).map(({video, show}) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={show} src={video.poster} alt="" draggable={false} className={`spice-video ${show} min-w-0 object-cover`} style={{transitionDelay: delay, objectPosition: stripFocus[video.src]}} />
              ))}
              <div
                data-spine={i}
                className={`spice-spine ${hiddenFor(i)} ${lit === i ? 'is-lit' : ''} ${lit !== null && lit !== i ? 'is-dim' : ''} ${blink === i ? 'is-blink' : ''}`}
                style={{height: `${HEIGHTS[i]}%`, transitionDelay: delay}}
              >
                {revealed && (
                  // Tiras ya recortadas y comprimidas (public/especias/lomos): livianas, sin pasar por el optimizador.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/especias/lomos/${name}.webp`}
                    alt=""
                    decoding="async"
                    draggable={false}
                    className="spice-img absolute inset-0 h-full w-full object-cover"
                  />
                )}
                <span className="spice-sheen" />
              </div>
            </Fragment>
          )
        })}
      </div>
      {/* oscurece abajo/izquierda para que el texto del Hero se siga leyendo */}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,#0E0E0E_12%,#0E0E0Ec4_55%,#0E0E0E18_90%)] md:bg-[linear-gradient(to_top,#0E0E0E_4%,#0E0E0Eb0_45%,#0E0E0E10_85%),linear-gradient(to_right,#0E0E0Ecc,#0E0E0E00_70%)]" />
      {/* La misma estantería, vacía, por encima del velo: ubica el botón justo sobre la tira de cada video. */}
      <div className="spice-tilt spice-slot">
        {SPICES.map((name, i) => (
          <Fragment key={name}>
            {slots(i).map(({video, show}) => (
              <button
                key={show}
                type="button"
                aria-label={`Ver video: ${video.title}`}
                onClick={() => setOpen(video)}
                className={`spice-video !opacity-100 !transform-none !shadow-none ${show} group pointer-events-auto min-w-0`}
              >
                <span className="absolute left-1/2 top-[8%] md:top-[13%] flex -translate-x-1/2 rotate-[7deg] md:rotate-[9deg] flex-col items-center gap-2 font-semibold text-paper">
                  <span className="grid h-[52px] w-[52px] md:h-[76px] md:w-[76px] place-items-center rounded-full bg-paper text-ink shadow-[0_0_0_6px_#0E0E0E55] transition-transform duration-300 group-hover:scale-110">
                    <svg viewBox="0 0 10 10" className="w-1/3" aria-hidden><path d="M2 0L10 5L2 10z" fill="currentColor" /></svg>
                  </span>
                  <span className="whitespace-nowrap bg-ink px-2 py-1 text-[15px] md:px-3 md:text-[17px]">Ver video</span>
                </span>
              </button>
            ))}
            <span aria-hidden className={hiddenFor(i)} />
          </Fragment>
        ))}
      </div>
      {open && <VideoDialog src={open.src} poster={open.poster} title={open.title} onClose={() => setOpen(null)} />}
    </div>
  )
}
