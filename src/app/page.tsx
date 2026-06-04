'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Users, Briefcase, Bell, Calendar, FileText, Activity, TrendingUp, ArrowRight } from 'lucide-react'
import { HRContact, JobApplication, FollowUp, Note, Activity as ActivityType } from '@/types'
import { STORAGE_KEYS, STATUS_COLORS } from '@/constants'
import { getData, timeAgo } from '@/utils/storage'
import { CardSkeleton } from '@/components/Skeleton'

interface StatCard {
  label: string
  value: number
  icon: React.ElementType
  color: string
  bg: string
  href: string
  sub?: string
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    hrContacts: 0, applications: 0, pendingFollowUps: 0,
    scheduledInterviews: 0, notes: 0,
  })
  const [recentApps, setRecentApps] = useState<JobApplication[]>([])
  const [recentActivities, setRecentActivities] = useState<ActivityType[]>([])

  useEffect(() => {
    const contacts = getData<HRContact>(STORAGE_KEYS.HR_CONTACTS)
    const apps = getData<JobApplication>(STORAGE_KEYS.JOB_APPLICATIONS)
    const followUps = getData<FollowUp>(STORAGE_KEYS.FOLLOW_UPS)
    const notes = getData<Note>(STORAGE_KEYS.NOTES)
    const activities = getData<ActivityType>(STORAGE_KEYS.ACTIVITIES)

    setStats({
      hrContacts: contacts.length,
      applications: apps.length,
      pendingFollowUps: followUps.filter(f => f.status === 'Pending').length,
      scheduledInterviews: apps.filter(a => a.status === 'Interview').length,
      notes: notes.length,
    })
    setRecentApps([...apps].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5))
    setRecentActivities(activities.slice(0, 8))
    setLoading(false)
  }, [])

  const cards: StatCard[] = [
    { label: 'HR Contacts', value: stats.hrContacts, icon: Users, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/20', href: '/hr-contacts', sub: 'Total connections' },
    { label: 'Applications', value: stats.applications, icon: Briefcase, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20', href: '/applications', sub: 'Jobs tracked' },
    { label: 'Pending Follow-Ups', value: stats.pendingFollowUps, icon: Bell, color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-50 dark:bg-yellow-900/20', href: '/follow-ups', sub: 'Awaiting action' },
    { label: 'Interviews', value: stats.scheduledInterviews, icon: Calendar, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20', href: '/applications', sub: 'In interview stage' },
    { label: 'Notes', value: stats.notes, icon: FileText, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20', href: '/notes', sub: 'Daily entries' },
  ]

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
          <TrendingUp size={16} className="text-indigo-600 dark:text-indigo-400" />
          <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Job Search in Progress</span>
        </div>
      </div>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {cards.map(card => (
            <Link key={card.label} href={card.href} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-800 transition-all group">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center`}>
                  <card.icon size={20} className={card.color} />
                </div>
                <ArrowRight size={14} className="text-gray-300 dark:text-gray-700 group-hover:text-indigo-400 transition-colors" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mt-0.5">{card.label}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{card.sub}</p>
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">Recent Applications</h2>
            <Link href="/applications" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">View all</Link>
          </div>
          {recentApps.length === 0 ? (
            <div className="py-10 text-center text-gray-400 dark:text-gray-600">
              <p className="text-sm">No applications yet</p>
              <Link href="/applications" className="mt-2 inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
                <span>Add your first application</span> <ArrowRight size={12} />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 dark:divide-gray-800/50">
              {recentApps.map(app => (
                <div key={app.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold shrink-0">
                    {app.companyName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{app.companyName}</p>
                    <p className="text-xs text-gray-400 truncate">{app.jobRole}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${STATUS_COLORS[app.status]}`}>
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
            <Link href="/timeline" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">View all</Link>
          </div>
          {recentActivities.length === 0 ? (
            <div className="py-10 text-center text-gray-400 dark:text-gray-600">
              <p className="text-sm">No activity yet</p>
              <p className="text-xs mt-1">Activities appear here as you use the app</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 dark:divide-gray-800/50">
              {recentActivities.map(a => (
                <div key={a.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 dark:text-gray-300 truncate">{a.title}</p>
                    <p className="text-xs text-gray-400 truncate">{a.description}</p>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">{timeAgo(a.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { href: '/hr-contacts', label: 'Add HR Contact', icon: Users, color: 'indigo' },
            { href: '/applications', label: 'Track Application', icon: Briefcase, color: 'blue' },
            { href: '/notes', label: 'Write a Note', icon: FileText, color: 'green' },
            { href: '/follow-ups', label: 'Add Follow-Up', icon: Bell, color: 'yellow' },
          ].map(({ href, label, icon: Icon, color }) => (
            <Link key={href} href={href}
              className={`flex items-center gap-3 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-${color}-200 dark:hover:border-${color}-800 hover:shadow-sm transition-all group`}>
              <Activity size={18} className="text-gray-400 group-hover:text-indigo-500 transition-colors" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
