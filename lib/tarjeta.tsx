import {readFile} from 'fs/promises'
import path from 'path'
import {ImageResponse} from 'next/og'
import {codigoReserva, estadoReserva, filasReserva, type Reserva} from '@/lib/reserva'

// next.config.js incluye esta carpeta en el servidor (outputFileTracingIncludes).
const archivo = (nombre: string) => readFile(path.join(process.cwd(), 'public/mails', nombre))
const foto = async (nombre: string) => `data:image/jpeg;base64,${(await archivo(nombre)).toString('base64')}`

export const TARJETA = {width: 720, height: 1110}
const ANCHO = 656

/** El comprobante como imagen (PNG): el mismo que se ve en el mail (ver tarjeta() en lib/mails.ts). */
export async function tarjetaPng(r: Reserva) {
  const [fuente, arriba, especias] = await Promise.all([archivo('InstrumentSerif-Regular.ttf'), foto(r.foto), foto('especias.jpg')])
  const parte = (o: Intl.DateTimeFormatOptions) => new Date(`${r.fechaISO}T12:00:00Z`).toLocaleDateString('es-AR', {...o, timeZone: 'UTC'})
  const muesca = {position: 'absolute', top: -18, width: 36, height: 36, borderRadius: 18, background: '#0E0E0E'} as const
  const imagen = new ImageResponse(
    (
      <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#0E0E0E', padding: 32, fontFamily: 'Serif', color: '#0E0E0E'}}>
        <div style={{display: 'flex', position: 'relative', height: 330, overflow: 'hidden'}}>
          <img src={arriba} width={ANCHO} height={416} alt="" style={{position: 'absolute', left: 0, top: -24}} />
          <div style={{position: 'absolute', display: 'flex', left: 0, top: 0, width: ANCHO, height: 330, backgroundImage: 'linear-gradient(to top, rgba(14,14,14,.85), rgba(14,14,14,0) 75%)'}} />
          <div style={{position: 'absolute', display: 'flex', left: 34, bottom: 14, fontSize: 118, lineHeight: 0.9, color: '#F5C04C'}}>ZETA</div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', flex: 1, background: '#F4F1EB'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '22px 34px 20px'}}>
            <div style={{fontSize: 34}}>Comprobante de pedido</div>
            <div style={{fontSize: 34}}>{codigoReserva(r.id)}</div>
          </div>
          <div style={{display: 'flex', position: 'relative', height: 0, borderTop: '3px dashed #9b958b', margin: '0 26px'}}>
            <div style={{...muesca, left: -44}} />
            <div style={{...muesca, right: -44}} />
          </div>
          <div style={{display: 'flex', alignItems: 'center', padding: '20px 34px 12px'}}>
            <div style={{fontSize: 160, lineHeight: 0.95, marginRight: 28}}>{parte({day: 'numeric'})}</div>
            <div style={{display: 'flex', flexDirection: 'column', fontSize: 40, lineHeight: 1.1}}>
              <div>{parte({weekday: 'long'})}</div>
              <div>{`${parte({month: 'long'})} ${parte({year: 'numeric'})}`}</div>
              <div style={{marginTop: 10, padding: '5px 14px 7px', fontSize: 26, background: r.confirmada ? '#2C3B1C' : '#0E0E0E', color: '#F4F1EB', alignSelf: 'flex-start'}}>{estadoReserva(r)}</div>
            </div>
          </div>
          <div style={{display: 'flex', flexDirection: 'column', padding: '0 34px'}}>
            {filasReserva(r).map(([k, v]) => (
              <div key={k} style={{display: 'flex', borderTop: '1px solid #c9c4ba', padding: '9px 0 11px', fontSize: 30, lineHeight: 1.15}}>
                <div style={{width: 160, color: '#5c574f'}}>{k}</div>
                <div style={{display: 'flex', flex: 1}}>{v}</div>
              </div>
            ))}
          </div>
        </div>
        <img src={especias} width={ANCHO} height={82} alt="" />
      </div>
    ),
    {...TARJETA, fonts: [{name: 'Serif', data: fuente, weight: 400}]},
  )
  return Buffer.from(await imagen.arrayBuffer())
}
