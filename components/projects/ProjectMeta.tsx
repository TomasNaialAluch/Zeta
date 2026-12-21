import type {Project} from '@/content/projects'

export default function ProjectMeta({p}: {p: Project}) {
  return (
    <div className="meta">
      <div>PROYECTO {p.n}</div>
      <div>{p.type}</div>
      {p.date && <div>{p.date}</div>}
      {p.place && <div>{p.place}</div>}
    </div>
  )
}
