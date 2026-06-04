import { AppStatus } from '@/types'

export const APP_STATUSES: AppStatus[] = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Ghosted']

export const STATUS_COLORS: Record<AppStatus, string> = {
  Applied: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Assessment: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  Interview: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  Offer: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  Ghosted: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
}

export const STORAGE_KEYS = {
  HR_CONTACTS: 'crm_hr_contacts',
  JOB_APPLICATIONS: 'crm_job_applications',
  NOTES: 'crm_notes',
  FOLLOW_UPS: 'crm_follow_ups',
  ACTIVITIES: 'crm_activities',
} as const

export const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: 'LayoutDashboard' },
  { href: '/hr-contacts', label: 'HR Contacts', icon: 'Users' },
  { href: '/applications', label: 'Applications', icon: 'Briefcase' },
  { href: '/notes', label: 'Notes', icon: 'FileText' },
  { href: '/follow-ups', label: 'Follow-Ups', icon: 'Bell' },
  { href: '/timeline', label: 'Timeline', icon: 'Activity' },
] as const
