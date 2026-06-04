import { STORAGE_KEYS } from '@/constants'
import { Activity, ActivityType } from '@/types'

export function getData<T>(key: string): T[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(key) || '[]') as T[]
  } catch {
    return []
  }
}

export function saveData<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(data))
}

export function addItem<T extends { id: string }>(key: string, item: T): void {
  const data = getData<T>(key)
  saveData(key, [...data, item])
}

export function updateItem<T extends { id: string }>(key: string, updated: T): void {
  const data = getData<T>(key)
  saveData(key, data.map(item => item.id === updated.id ? updated : item))
}

export function deleteItem<T extends { id: string }>(key: string, id: string): void {
  const data = getData<T>(key)
  saveData(key, data.filter(item => item.id !== id))
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function addActivity(type: ActivityType, title: string, description: string): void {
  const activity: Activity = {
    id: generateId(),
    type,
    title,
    description,
    createdAt: new Date().toISOString(),
  }
  const activities = getData<Activity>(STORAGE_KEYS.ACTIVITIES)
  saveData(STORAGE_KEYS.ACTIVITIES, [activity, ...activities].slice(0, 100))
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}
