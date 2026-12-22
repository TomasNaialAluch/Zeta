'use client'
import dynamic from 'next/dynamic'

/** La tira se descarga aparte, solo cuando se muestra: mientras está apagada no pesa en /contacto. */
export default dynamic(() => import('@/components/contact/tira/ContactWizard'))
