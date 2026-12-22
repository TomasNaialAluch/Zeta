'use client'
import NavLink from '@/components/layout/NavLink'
import {savePreset, type QuotePreset} from '@/lib/quote-preset'

/** Botón de cotizar que llega al formulario con lo elegido ya marcado. */
export default function QuoteLink({preset, className, children}: {preset: QuotePreset; className?: string; children: React.ReactNode}) {
  return (
    <NavLink href="/contacto" className={className} onNavigate={() => savePreset(preset)}>
      {children}
    </NavLink>
  )
}
