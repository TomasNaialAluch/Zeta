import {site} from '@/content/site'

const MESSAGE = 'Hola ZETA, quiero cotizar un evento.'

/** Acceso directo a WhatsApp. El número está en content/site.ts; si queda vacío, no se muestra. */
export default function WhatsAppLink({className = '', children = 'WHATSAPP', message = MESSAGE}: {className?: string; message?: string; children?: React.ReactNode}) {
  if (!site.whatsapp) return null
  return (
    <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  )
}
