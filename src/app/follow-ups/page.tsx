'use client'
import { useState, useEffect, useMemo } from 'react'
import { Plus, Edit2, Trash2, CheckCircle } from 'lucide-react'
import { FollowUp, FollowUpStatus } from '@/types'
import { STORAGE_KEYS } from '@/constants'
import { getData, addItem, updateItem, deleteItem, generateId, addActivity, formatDate } from '@/utils/storage'
import { useToast } from '@/components/Toast'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import SearchInput from '@/components/SearchInput'
import { RowSkeleton } from '@/components/Skeleton'

function FollowUpForm({ initial, onSubmit, onCancel }: { initial?: FollowUp | null; onSubmit: (f: FollowUp) => void; onCancel: () => void }) {
  const [form, setForm] = useState<Omit<FollowUp, 'id' | 'createdAt'>>(
    initial ? { hrName: initial.hrName, company: initial.company, followUpDate: initial.followUpDate, message: initial.message, status: initial.status }
    : { hrName: '', company: '', followUpDate: '', message: '', status: 'Pending' }
  )
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ ...form, id: initial?.id || generateId(), createdAt: initial?.createdAt || new Date().toISOString() })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {[
          { key: 'hrName', label: 'HR Name *', type: 'text', required: true },
          { key: 'company', label: 'Company *', type: 'text', required: true },
          { key: 'followUpDate', label: 'Follow-Up Date', type: 'date' },
        ].map(({ key, label, type, required }) => (
          <div key={key}>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
            <input type={type} value={(form as Record<string, string>)[key]} onChange={set(key)} required={required}
              className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        ))}
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Status</label>
          <select value={form.status} onChange={set('status')} className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option>Pending</option>
            <option>Completed</option>
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Message</label>
          <textarea value={form.message} onChange={set('message')} rows={3} className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">{initial ? 'Update' : 'Add'} Follow-Up</button>
      </div>
    </form>
  )
}

export default function FollowUpsPage() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<FollowUpStatus | 'All'>('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<FollowUp | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    setFollowUps(getData<FollowUp>(STORAGE_KEYS.FOLLOW_UPS))
    setLoading(false)
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return followUps.filter(f =>
      (statusFilter === 'All' || f.status === statusFilter) &&
      (f.hrName.toLowerCase().includes(q) || f.company.toLowerCase().includes(q))
    )
  }, [followUps, search, statusFilter])

  const handleSave = (data: FollowUp) => {
    if (editing) {
      updateItem(STORAGE_KEYS.FOLLOW_UPS, data)
    } else {
      addItem(STORAGE_KEYS.FOLLOW_UPS, data)
      addActivity('followup_created', 'Follow-Up Created', `Follow-up with ${data.hrName} at ${data.company}`)
    }
    setFollowUps(getData<FollowUp>(STORAGE_KEYS.FOLLOW_UPS))
    toast(editing ? 'Follow-up updated' : 'Follow-up added')
    setModalOpen(false)
    setEditing(null)
  }

  const markComplete = (id: string) => {
    const item = followUps.find(f => f.id === id)!
    updateItem(STORAGE_KEYS.FOLLOW_UPS, { ...item, status: 'Completed' })
    setFollowUps(getData<FollowUp>(STORAGE_KEYS.FOLLOW_UPS))
    toast('Marked as completed')
  }

  const handleDelete = (id: string) => {
    deleteItem(STORAGE_KEYS.FOLLOW_UPS, id)
    setFollowUps(getData<FollowUp>(STORAGE_KEYS.FOLLOW_UPS))
    toast('Follow-up deleted', 'error')
  }

  const pending = followUps.filter(f => f.status === 'Pending').length

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Follow-Up Tracker</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{pending} pending follow-ups</p>
        </div>
        <button onClick={() => { setEditing(null); setModalOpen(true) }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
          <Plus size={16} /> Add Follow-Up
        </button>
      </div>

      <div className="flex gap-2">
        {(['All', 'Pending', 'Completed'] as const).map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-indigo-300'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by HR name or company..." />
        </div>

        {loading ? (
          <div>{Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400 dark:text-gray-600">
            <p className="text-lg">No follow-ups found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-gray-800/50">
            {filtered.map(f => (
              <div key={f.id} className="flex items-center gap-4 px-4 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                <div className={`w-2 h-2 rounded-full shrink-0 ${f.status === 'Pending' ? 'bg-yellow-400' : 'bg-green-500'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-gray-900 dark:text-white">{f.hrName}</span>
                    <span className="text-gray-400">·</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{f.company}</span>
                  </div>
                  {f.message && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate">{f.message}</p>}
                </div>
                <span className="text-xs text-gray-400 shrink-0">{formatDate(f.followUpDate)}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${f.status === 'Pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}>
                  {f.status}
                </span>
                <div className="flex gap-1 shrink-0">
                  {f.status === 'Pending' && (
                    <button onClick={() => markComplete(f.id)} className="p-1.5 text-gray-400 hover:text-green-600 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Mark complete">
                      <CheckCircle size={15} />
                    </button>
                  )}
                  <button onClick={() => { setEditing(f); setModalOpen(true) }} className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                    <Edit2 size={15} />
                  </button>
                  <button onClick={() => setDeleteId(f.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null) }} title={editing ? 'Edit Follow-Up' : 'Add Follow-Up'}>
        <FollowUpForm initial={editing} onSubmit={handleSave} onCancel={() => { setModalOpen(false); setEditing(null) }} />
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteId && handleDelete(deleteId)} />
    </div>
  )
}
