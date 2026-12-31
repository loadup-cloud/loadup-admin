import { useUpmsData } from '@loadup-cloud/admin-core'
import type { ReactNode } from 'react'
import { NotificationUnreadContext } from './notificationUnreadContext'

export default function NotificationUnreadProvider({ children }: { children: ReactNode }) {
  const unread = useUpmsData<{ count: number }>('/inbox/unread-count')
  return <NotificationUnreadContext.Provider value={unread}>{children}</NotificationUnreadContext.Provider>
}
