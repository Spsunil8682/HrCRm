'use client'
import { useState, useEffect, useMemo } from 'react'
import { Plus, Edit2, Trash2, ExternalLink, Mail, Phone } from 'lucide-react'
import { HRContact } from '@/types'
import { STORAGE_KEYS } from '@/constants'
import { getData, addItem, updateItem, deleteItem, addActivity, formatDate } from '@/utils/storage'
import { useToast } from '@/components/Toast'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import SearchInput from '@/components/SearchInput'
import HRForm from '@/components/HRForm'
import { RowSkeleton } from '@/components/Skeleton'

const PAGE_SIZE = 10

export default function HRContactsPage() {
  const [contacts, setContacts] = useState<HRContact[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<HRContact | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const { toast } = useToast()

  useEffect(() => {
    setContacts(getData<HRContact>(STORAGE_KEYS.HR_CONTACTS))
    setLoading(false)
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return contacts.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q) ||
      c.designation.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q)
    )
  }, [contacts, search])

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)

  const handleSave = (data: HRContact) => {
    if (editing) {
      updateItem(STORAGE_KEYS.HR_CONTACTS, data)
      setContacts(getData<HRContact>(STORAGE_KEYS.HR_CONTACTS))
      toast('Contact updated')
    } else {
      addItem(STORAGE_KEYS.HR_CONTACTS, data)
      addActivity('hr_added', 'HR Contact Added', `Added ${data.name} from ${data.company}`)
      setContacts(getData<HRContact>(STORAGE_KEYS.HR_CONTACTS))
      toast('Contact added')
    }
    setModalOpen(false)
    setEditing(null)
  }

  const handleDelete = (id: string) => {
    deleteItem(STORAGE_KEYS.HR_CONTACTS, id)
    setContacts(getData<HRContact>(STORAGE_KEYS.HR_CONTACTS))
    toast('Contact deleted', 'error')
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">HR Contacts</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{contacts.length} contacts total</p>
        </div>
        <button
          onClick={() => { setEditing(null); setModalOpen(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
        >
          <Plus size={16} /> Add Contact
        </button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }} placeholder="Search by name, company, email..." />
        </div>

        {loading ? (
          <div>{Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400 dark:text-gray-600">
            <p className="text-lg">No contacts found</p>
            <p className="text-sm mt-1">Add your first HR contact to get started</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {['Name', 'Company', 'Designation', 'Contact', 'Date Connected', 'Last Follow-Up', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map(c => (
                    <tr key={c.id} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-semibold text-sm shrink-0">
                            {c.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.company}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{c.designation || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1">
                          {c.email && <a href={`mailto:${c.email}`} className="flex items-center gap-1 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400"><Mail size={12} />{c.email}</a>}
                          {c.phone && <a href={`tel:${c.phone}`} className="flex items-center gap-1 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400"><Phone size={12} />{c.phone}</a>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(c.dateConnected)}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(c.lastFollowUpDate)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {c.linkedinUrl && (
                            <a href={c.linkedinUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                              <ExternalLink size={15} />
                            </a>
                          )}
                          <button onClick={() => { setEditing(c); setModalOpen(true) }} className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                            <Edit2 size={15} />
                          </button>
                          <button onClick={() => setDeleteId(c.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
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
                    <button
                      key={i}
                      onClick={() => setPage(i + 1)}
                      className={`w-8 h-8 text-xs rounded ${page === i + 1 ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null) }} title={editing ? 'Edit Contact' : 'Add HR Contact'} size="lg">
        <HRForm initial={editing} onSubmit={handleSave} onCancel={() => { setModalOpen(false); setEditing(null) }} />
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
      />
    </div>
  )
}
