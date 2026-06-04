export type AppStatus = 'Applied' | 'Assessment' | 'Interview' | 'Offer' | 'Rejected' | 'Ghosted'
export type FollowUpStatus = 'Pending' | 'Completed'

export interface HRContact {
  id: string
  name: string
  company: string
  designation: string
  email: string
  phone: string
  linkedinUrl: string
  dateConnected: string
  lastFollowUpDate: string
  notes: string
  createdAt: string
}

export interface JobApplication {
  id: string
  companyName: string
  jobRole: string
  jobLink: string
  applicationDate: string
  status: AppStatus
  notes: string
  createdAt: string
}

export interface Note {
  id: string
  title: string
  description: string
  date: string
  tags: string[]
  createdAt: string
}

export interface FollowUp {
  id: string
  hrName: string
  company: string
  followUpDate: string
  message: string
  status: FollowUpStatus
  createdAt: string
}

export type ActivityType = 'hr_added' | 'application_submitted' | 'followup_created' | 'note_added' | 'interview_scheduled' | 'status_updated'

export interface Activity {
  id: string
  type: ActivityType
  title: string
  description: string
  createdAt: string
}
