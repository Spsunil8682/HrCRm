'use client'
import { useState } from 'react'
import { JobApplication, AppStatus } from '@/types'
import { APP_STATUSES } from '@/constants'
import { generateId } from '@/utils/storage'

interface AppFormProps {
  initial?: JobApplication | null
  onSubmit: (data: JobApplication) => void
  onCancel: () => void
}

export default function AppForm({ initial, onSubmit, onCancel }: AppFormProps) {
  const [form, setForm] = useState<JobApplication>(
    initial ?? { id: '', companyName: '', jobRole: '', jobLink: '', applicationDate: '', status: 'Applied', notes: '', createdAt: '' }
  )
  const set = (k: keyof JobApplication) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ ...form, id: form.id || generateId(), createdAt: form.createdAt || new Date().toISOString() })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {[
          { key: 'companyName', label: 'Company Name *', type: 'text', required: true },
          { key: 'jobRole', label: 'Job Role *', type: 'text', required: true },
          { key: 'applicationDate', label: 'Application Date', type: 'date' },
        ].map(({ key, label, type, required }) => (
          <div key={key}>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
            <input type={type} value={(form as unknown as Record<string, string>)[key]} onChange={set(key as keyof JobApplication)} required={required}
              className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        ))}
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Status</label>
          <select value={form.status} onChange={set('status')}
            className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            {APP_STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Job Link</label>
          <input type="url" value={form.jobLink} onChange={set('jobLink')}
            className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Notes</label>
          <textarea value={form.notes} onChange={set('notes')} rows={3} className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">{initial ? 'Update' : 'Add'} Application</button>
      </div>
    </form>
  )
}
