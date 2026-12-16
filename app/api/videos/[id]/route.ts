import {readFile} from 'fs/promises'
import path from 'path'
import {esLocal} from '@/lib/dev-store'

export const dynamic = 'force-dynamic'

/** Sirve los videos subidos en local (con Range, para poder adelantarlos). */
export async function GET(request: Request, {params}: {params: {id: string}}) {
  if (!esLocal || !/^[A-Za-z0-9]+$/.test(params.id)) return new Response(null, {status: 404})
  let data: Buffer
  try {
    data = await readFile(path.join(process.cwd(), '.dev-data', 'videos', `${params.id}.mp4`))
  } catch {
    return new Response(null, {status: 404})
  }
  const headers = {'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes'}
  const m = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '')
  if (!m) return new Response(new Uint8Array(data), {headers})
  const start = Number(m[1])
  const end = Math.min(m[2] ? Number(m[2]) : Infinity, data.length - 1)
  if (start > end) return new Response(null, {status: 416})
  return new Response(new Uint8Array(data.subarray(start, end + 1)), {
    status: 206,
    headers: {...headers, 'Content-Range': `bytes ${start}-${end}/${data.length}`},
  })
}
