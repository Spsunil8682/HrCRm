'use client'
import { useState, useEffect, useMemo } from 'react'
import { Plus, Edit2, Trash2, ExternalLink } from 'lucide-react'
import { JobApplication, AppStatus } from '@/types'
import { STORAGE_KEYS, APP_STATUSES, STATUS_COLORS } from '@/constants'
import { getData, addItem, updateItem, deleteItem, addActivity, formatDate } from '@/utils/storage'
import { useToast } from '@/components/Toast'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import SearchInput from '@/components/SearchInput'
import AppForm from '@/components/AppForm'
import { RowSkeleton } from '@/components/Skeleton'

const PAGE_SIZE = 10

export default function ApplicationsPage() {
  const [apps, setApps] = useState<JobApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<AppStatus | 'All'>('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<JobApplication | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const { toast } = useToast()

  useEffect(() => {
    setApps(getData<JobApplication>(STORAGE_KEYS.JOB_APPLICATIONS))
    setLoading(false)
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return apps.filter(a =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (a.companyName.toLowerCase().includes(q) || a.jobRole.toLowerCase().includes(q))
    )
  }, [apps, search, statusFilter])

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)

  const handleSave = (data: JobApplication) => {
    if (editing) {
      updateItem(STORAGE_KEYS.JOB_APPLICATIONS, data)
      if (data.status === 'Interview') addActivity('interview_scheduled', 'Interview Scheduled', `Interview at ${data.companyName} for ${data.jobRole}`)
      else addActivity('status_updated', 'Application Updated', `${data.companyName} - ${data.jobRole} → ${data.status}`)
    } else {
      addItem(STORAGE_KEYS.JOB_APPLICATIONS, data)
      addActivity('application_submitted', 'Application Submitted', `Applied to ${data.companyName} for ${data.jobRole}`)
    }
    setApps(getData<JobApplication>(STORAGE_KEYS.JOB_APPLICATIONS))
    toast(editing ? 'Application updated' : 'Application added')
    setModalOpen(false)
    setEditing(null)
  }

  const handleDelete = (id: string) => {
    deleteItem(STORAGE_KEYS.JOB_APPLICATIONS, id)
    setApps(getData<JobApplication>(STORAGE_KEYS.JOB_APPLICATIONS))
    toast('Application deleted', 'error')
  }

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { All: apps.length }
    APP_STATUSES.forEach(s => { counts[s] = apps.filter(a => a.status === s).length })
    return counts
  }, [apps])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Job Applications</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{apps.length} applications total</p>
        </div>
        <button onClick={() => { setEditing(null); setModalOpen(true) }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
          <Plus size={16} /> Add Application
        </button>
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2">
        {(['All', ...APP_STATUSES] as const).map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1) }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-indigo-300'
            }`}>
            {s} ({statusCounts[s] ?? 0})
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }} placeholder="Search company or role..." />
        </div>

        {loading ? (
          <div>{Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400 dark:text-gray-600">
            <p className="text-lg">No applications found</p>
            <p className="text-sm mt-1">Start tracking your job applications</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {['Company', 'Role', 'Status', 'Applied', 'Link', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map(a => (
                    <tr key={a.id} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{a.companyName}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{a.jobRole}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[a.status]}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(a.applicationDate)}</td>
                      <td className="px-4 py-3">
                        {a.jobLink && (
                          <a href={a.jobLink} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                            <ExternalLink size={13} />View
                          </a>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => { setEditing(a); setModalOpen(true) }} className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                            <Edit2 size={15} />
                          </button>
                          <button onClick={() => setDeleteId(a.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
                </p>
                <div className="flex gap-1">
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button key={i} onClick={() => setPage(i + 1)}
                      className={`w-8 h-8 text-xs rounded ${page === i + 1 ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null) }} title={editing ? 'Edit Application' : 'Add Application'} size="lg">
        <AppForm initial={editing} onSubmit={handleSave} onCancel={() => { setModalOpen(false); setEditing(null) }} />
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteId && handleDelete(deleteId)} />
    </div>
  )
}
