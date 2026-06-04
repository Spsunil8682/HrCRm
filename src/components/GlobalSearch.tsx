'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X, Users, Briefcase, FileText } from 'lucide-react'
import { HRContact, JobApplication, Note } from '@/types'
import { STORAGE_KEYS } from '@/constants'
import { getData } from '@/utils/storage'

interface Result { type: 'hr' | 'app' | 'note'; id: string; title: string; sub: string; href: string }

export default function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Result[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setOpen(true) }
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50)
  }, [open])

  useEffect(() => {
    if (!query.trim()) { setResults([]); return }
    const q = query.toLowerCase()
    const hrs = getData<HRContact>(STORAGE_KEYS.HR_CONTACTS)
      .filter(h => h.name.toLowerCase().includes(q) || h.company.toLowerCase().includes(q))
      .map(h => ({ type: 'hr' as const, id: h.id, title: h.name, sub: h.company, href: '/hr-contacts' }))
    const apps = getData<JobApplication>(STORAGE_KEYS.JOB_APPLICATIONS)
      .filter(a => a.companyName.toLowerCase().includes(q) || a.jobRole.toLowerCase().includes(q))
      .map(a => ({ type: 'app' as const, id: a.id, title: a.companyName, sub: a.jobRole, href: '/applications' }))
    const notes = getData<Note>(STORAGE_KEYS.NOTES)
      .filter(n => n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q))
      .map(n => ({ type: 'note' as const, id: n.id, title: n.title, sub: n.tags.join(', ') || 'Note', href: '/notes' }))
    setResults([...hrs, ...apps, ...notes].slice(0, 8))
  }, [query])

  const go = (href: string) => { router.push(href); setOpen(false); setQuery('') }

  const ICONS = { hr: Users, app: Briefcase, note: FileText }
  const LABELS = { hr: 'HR Contact', app: 'Application', note: 'Note' }

  if (!open) return (
    <button onClick={() => setOpen(true)} className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
      <Search size={14} />
      <span>Search</span>
      <kbd className="ml-2 text-xs bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded px-1">⌘K</kbd>
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <Search size={16} className="text-gray-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search HR contacts, applications, notes..."
            className="flex-1 text-sm bg-transparent text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none"
          />
          <button onClick={() => setOpen(false)} className="ml-2 text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
        </div>
        {results.length > 0 ? (
          <ul className="py-2 max-h-80 overflow-y-auto">
            {results.map(r => {
              const Icon = ICONS[r.type]
              return (
                <li key={r.id}>
                  <button onClick={() => go(r.href)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 text-left">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                      <Icon size={15} className="text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{r.title}</p>
                      <p className="text-xs text-gray-400 truncate">{LABELS[r.type]} · {r.sub}</p>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : query ? (
          <div className="py-8 text-center text-sm text-gray-400">No results for &quot;{query}&quot;</div>
        ) : (
          <div className="py-6 text-center text-sm text-gray-400">Start typing to search across all records</div>
        )}
      </div>
    </div>
  )
}
