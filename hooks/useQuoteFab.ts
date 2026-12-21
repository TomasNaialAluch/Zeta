'use client'
import {useEffect, useState} from 'react'
import {usePathname} from 'next/navigation'

/**
 * true cuando corresponde el botón flotante de cotizar: pasada la primera pantalla y hasta que
 * aparece el cierre de la página (`data-quote-end` o el pie), que ya tiene sus propios links.
 */
export function useQuoteFab() {
  const pathname = usePathname()
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (pathname.startsWith('/contacto') || pathname.startsWith('/admin')) {
      setShow(false)
      return
    }
    let frame = 0
    const update = () => {
      frame = 0
      const end = document.querySelector('[data-quote-end], footer')
      const ended = !!end && end.getBoundingClientRect().top < window.innerHeight * 0.85
      setShow(window.scrollY > window.innerHeight * 0.85 && !ended)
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

  return show
}
