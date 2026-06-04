'use client'
import { useState } from 'react'
import { HRContact } from '@/types'
import { generateId } from '@/utils/storage'

interface HRFormProps {
  initial?: HRContact | null
  onSubmit: (data: HRContact) => void
  onCancel: () => void
}

const EMPTY = { name: '', company: '', designation: '', email: '', phone: '', linkedinUrl: '', dateConnected: '', lastFollowUpDate: '', notes: '' }

export default function HRForm({ initial, onSubmit, onCancel }: HRFormProps) {
  const [form, setForm] = useState(initial ? { ...initial } : { ...EMPTY, id: '', createdAt: '' })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ ...form, id: form.id || generateId(), createdAt: form.createdAt || new Date().toISOString() })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {[
          { key: 'name', label: 'Name', type: 'text' },
          { key: 'company', label: 'Company', type: 'text' },
          { key: 'designation', label: 'Designation', type: 'text' },
          { key: 'email', label: 'Email', type: 'email' },
          { key: 'phone', label: 'Phone', type: 'tel' },
          { key: 'dateConnected', label: 'Date Connected', type: 'date' },
          { key: 'lastFollowUpDate', label: 'Last Follow-Up', type: 'date' },
        ].map(({ key, label, type }) => (
          <div key={key}>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
            <input
              type={type}
              value={(form as Record<string, string>)[key]}
              onChange={set(key)}
              className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        ))}
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">LinkedIn URL</label>
          <input
            type="url"
            value={form.linkedinUrl}
            onChange={set('linkedinUrl')}
            className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Notes</label>
          <textarea
            value={form.notes}
            onChange={set('notes')}
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
          Cancel
        </button>
        <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
          {initial ? 'Update' : 'Add'} Contact
        </button>
      </div>
    </form>
  )
}
