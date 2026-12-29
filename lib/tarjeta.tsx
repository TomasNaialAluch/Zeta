import {readFile} from 'fs/promises'
import path from 'path'
import {ImageResponse} from 'next/og'
import {codigoReserva, diaComanda, estadoReserva, filasReserva, itemsReserva, type Reserva} from '@/lib/reserva'

// next.config.js incluye esta carpeta en el servidor (outputFileTracingIncludes). Nunca una de public/: si el build
// ya trae public/, App Hosting no copia el resto y la web queda sin fotos ni videos.
const archivo = (nombre: string) => readFile(path.join(process.cwd(), 'assets-src/tarjeta', nombre))
const foto = async (nombre: string) => `data:image/${nombre.endsWith('png') ? 'png' : 'jpeg'};base64,${(await archivo(nombre)).toString('base64')}`

export const TARJETA = {width: 720, height: 1190}
const BORDE = 43 // 6%, igual que las imágenes de arriba y de abajo (assets-src/mails.py)

/** El comprobante como imagen (PNG): la misma comanda que se ve en el mail (ver comanda() en lib/mails.ts). */
export async function tarjetaPng(r: Reserva) {
  const estado = estadoReserva(r)
  const [normal, negrita, riel, picos, sello] = await Promise.all([
    archivo('CourierPrime-Regular.ttf'),
    archivo('CourierPrime-Bold.ttf'),
    foto(r.foto),
    foto('picos.png'),
    foto(estado.sello),
  ])
  const corte = <div style={{display: 'flex', borderTop: '4px dashed #0E0E0E', margin: '22px 0'}} />
  const imagen = new ImageResponse(
    (
      <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#0E0E0E', fontFamily: 'Mono', color: '#0E0E0E', fontSize: 28}}>
        <img src={riel} width={720} height={372} alt="" />
        <div style={{display: 'flex', flexDirection: 'column', flex: 1, margin: `0 ${BORDE}px`, padding: '22px 48px 0', background: '#FBF9F4', position: 'relative'}}>
          <div style={{display: 'flex', justifyContent: 'center'}}>{`Comanda ${codigoReserva(r.id)}`}</div>
          {corte}
          <div style={{display: 'flex', fontSize: 50, fontWeight: 700}}>{diaComanda(r.fechaISO)}</div>
          <div style={{display: 'flex'}}>{r.fechaISO.slice(0, 4)}</div>
          {corte}
          {filasReserva(r).map(([k, v]) => (
            <div key={k} style={{display: 'flex', justifyContent: 'space-between', padding: '4px 0'}}>
              <div style={{display: 'flex', width: 180}}>{k}</div>
              <div style={{display: 'flex', flex: 1, justifyContent: 'flex-end', textAlign: 'right', fontWeight: 700}}>{v}</div>
            </div>
          ))}
          {corte}
          {itemsReserva(r.tipo, r.personas).map(([n, t]) => (
            <div key={t} style={{display: 'flex', padding: '4px 0', fontSize: 31, fontWeight: 700}}>
              <div style={{display: 'flex', minWidth: 58, marginRight: 14}}>{n}</div>
              <div style={{display: 'flex', flex: 1}}>{t}</div>
            </div>
          ))}
          {corte}
          <div style={{display: 'flex', fontSize: 26}}>{r.pedida && `Pedido el ${r.pedida}`}</div>
          <img src={sello} width={300} height={126} alt="" style={{position: 'absolute', right: 34, bottom: 0}} />
        </div>
        <img src={picos} width={720} height={22} alt="" style={{marginBottom: 24}} />
      </div>
    ),
    {
      ...TARJETA,
      fonts: [
        {name: 'Mono', data: normal, weight: 400},
        {name: 'Mono', data: negrita, weight: 700},
      ],
    },
  )
  return Buffer.from(await imagen.arrayBuffer())
}
