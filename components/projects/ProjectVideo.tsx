'use client'
import {useState} from 'react'
import VideoDialog from '@/components/ui/VideoDialog'

/** "Ver el video" de un trabajo. */
export default function ProjectVideo(video: {src: string; poster: string; title: string}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="btn flex-1 !px-2 md:flex-none md:!px-[26px]" onClick={() => setOpen(true)}>
        Ver el video
      </button>
      {open && <VideoDialog {...video} onClose={() => setOpen(false)} />}
    </>
  )
}
