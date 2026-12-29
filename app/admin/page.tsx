import type {Metadata} from 'next'
import AdminPanel from '@/components/admin/AdminPanel'

export const metadata: Metadata = {title: 'Admin', robots: {index: false, follow: false}}

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-paper text-ink px-6 md:px-8 pt-28 pb-20">
      <AdminPanel />
    </main>
  )
}
