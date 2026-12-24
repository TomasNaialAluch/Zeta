'use client'
import {useEffect, useState} from 'react'
import {usePublicPath} from '@/hooks/usePublicPath'

const HIDDEN = {past: false, show: false}
const HEADER_H = 68

/** ¿Hay un botón de cotizar de la página (no del encabezado ni el flotante) a la vista? */
const quoteInView = () =>
  Array.from(document.querySelectorAll('main a[href="/contacto"]')).some((a) => {
    const {top, bottom} = a.getBoundingClientRect()
    return bottom > HEADER_H && top < window.innerHeight
  })

/**
 * `past`: se dejó atrás la primera pantalla y todavía no apareció el cierre de la página
 * (`data-quote-end` o el pie). Ahí el botón del encabezado se retira.
 * `show`: además, no hay otro botón de cotizar a la vista, así que corresponde el flotante.
 */
export function useQuoteFab() {
  const pathname = usePublicPath()
  const [state, setState] = useState(HIDDEN)

  useEffect(() => {
    if (pathname.startsWith('/contacto') || pathname.startsWith('/admin')) {
      setState(HIDDEN)
      return
    }
    let frame = 0
    const update = () => {
      frame = 0
      const end = document.querySelector('[data-quote-end], footer')
      const ended = !!end && end.getBoundingClientRect().top < window.innerHeight * 0.85
      const past = window.scrollY > window.innerHeight * 0.85 && !ended
      const show = past && !quoteInView()
      setState((prev) => (prev.past === past && prev.show === show ? prev : {past, show}))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, {passive: true})
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  return state
}
