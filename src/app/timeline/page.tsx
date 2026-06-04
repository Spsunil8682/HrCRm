'use client'
import { useState, useEffect } from 'react'
import { Users, Briefcase, Bell, FileText, Calendar, Zap } from 'lucide-react'
import { Activity, ActivityType } from '@/types'
import { STORAGE_KEYS } from '@/constants'
import { getData, timeAgo } from '@/utils/storage'

const ACTIVITY_CONFIG: Record<ActivityType, { icon: React.ElementType; color: string; bg: string }> = {
  hr_added: { icon: Users, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-900/30' },
  application_submitted: { icon: Briefcase, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  followup_created: { icon: Bell, color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
  note_added: { icon: FileText, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-900/30' },
  interview_scheduled: { icon: Calendar, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  status_updated: { icon: Zap, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-100 dark:bg-orange-900/30' },
}

export default function TimelinePage() {
  const [activities, setActivities] = useState<Activity[]>([])

  useEffect(() => {
    setActivities(getData<Activity>(STORAGE_KEYS.ACTIVITIES))
  }, [])

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Activity Timeline</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{activities.length} activities recorded</p>
      </div>

      {activities.length === 0 ? (
        <div className="py-16 text-center text-gray-400 dark:text-gray-600">
          <p className="text-lg">No activity yet</p>
          <p className="text-sm mt-1">Your activities will appear here as you use the app</p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-800" />
          <div className="space-y-4">
            {activities.map(activity => {
              const { icon: Icon, color, bg } = ACTIVITY_CONFIG[activity.type]
              return (
                <div key={activity.id} className="flex gap-4 relative">
                  <div className={`w-10 h-10 rounded-full ${bg} ${color} flex items-center justify-center shrink-0 z-10`}>
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{activity.title}</p>
                      <span className="text-xs text-gray-400 shrink-0">{timeAgo(activity.createdAt)}</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{activity.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
