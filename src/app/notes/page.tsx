'use client'
import { useState, useEffect, useMemo } from 'react'
import { Plus, Edit2, Trash2, Tag } from 'lucide-react'
import { Note } from '@/types'
import { STORAGE_KEYS } from '@/constants'
import { getData, addItem, updateItem, deleteItem, generateId, addActivity, formatDate } from '@/utils/storage'
import { useToast } from '@/components/Toast'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import SearchInput from '@/components/SearchInput'
import { CardSkeleton } from '@/components/Skeleton'

function NoteForm({ initial, onSubmit, onCancel }: { initial?: Note | null; onSubmit: (n: Note) => void; onCancel: () => void }) {
  const [form, setForm] = useState({ title: initial?.title ?? '', description: initial?.description ?? '', date: initial?.date ?? '', tags: initial?.tags.join(', ') ?? '' })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const note: Note = {
      id: initial?.id || generateId(),
      title: form.title,
      description: form.description,
      date: form.date,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      createdAt: initial?.createdAt || new Date().toISOString(),
    }
    onSubmit(note)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Title *</label>
        <input type="text" value={form.title} onChange={set('title')} required className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Date</label>
        <input type="date" value={form.date} onChange={set('date')} className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tags (comma-separated)</label>
        <input type="text" value={form.tags} onChange={set('tags')} placeholder="e.g. interview, dsa, recruiter" className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Description</label>
        <textarea value={form.description} onChange={set('description')} rows={5} className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">{initial ? 'Update' : 'Add'} Note</button>
      </div>
    </form>
  )
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Note | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    setNotes(getData<Note>(STORAGE_KEYS.NOTES))
    setLoading(false)
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return notes.filter(n =>
      n.title.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q) ||
      n.tags.some(t => t.toLowerCase().includes(q))
    )
  }, [notes, search])

  const handleSave = (note: Note) => {
    if (editing) {
      updateItem(STORAGE_KEYS.NOTES, note)
    } else {
      addItem(STORAGE_KEYS.NOTES, note)
      addActivity('note_added', 'Note Added', note.title)
    }
    setNotes(getData<Note>(STORAGE_KEYS.NOTES))
    toast(editing ? 'Note updated' : 'Note added')
    setModalOpen(false)
    setEditing(null)
  }

  const handleDelete = (id: string) => {
    deleteItem(STORAGE_KEYS.NOTES, id)
    setNotes(getData<Note>(STORAGE_KEYS.NOTES))
    toast('Note deleted', 'error')
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Daily Notes</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{notes.length} notes total</p>
        </div>
        <button onClick={() => { setEditing(null); setModalOpen(true) }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
          <Plus size={16} /> Add Note
        </button>
      </div>

      <SearchInput value={search} onChange={setSearch} placeholder="Search notes and tags..." />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-gray-400 dark:text-gray-600">
          <p className="text-lg">No notes found</p>
          <p className="text-sm mt-1">Capture your daily job search activities</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(note => (
            <div key={note.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2">{note.title}</h3>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => { setEditing(note); setModalOpen(true) }} className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => setDeleteId(note.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              {note.description && <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-3">{note.description}</p>}
              <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100 dark:border-gray-800">
                <span className="text-xs text-gray-400">{formatDate(note.date || note.createdAt)}</span>
                {note.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap justify-end">
                    {note.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="flex items-center gap-0.5 px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs rounded">
                        <Tag size={10} />{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null) }} title={editing ? 'Edit Note' : 'Add Note'}>
        <NoteForm initial={editing} onSubmit={handleSave} onCancel={() => { setModalOpen(false); setEditing(null) }} />
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteId && handleDelete(deleteId)} />
    </div>
  )
}
