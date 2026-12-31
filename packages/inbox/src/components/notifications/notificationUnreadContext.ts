import { type useUpmsData } from '@loadup-cloud/admin-core'
import { createContext, useContext } from 'react'

export const NotificationUnreadContext = createContext<ReturnType<typeof useUpmsData<{ count: number }>> | null>(null)

export function useNotificationUnread() {
  const unread = useContext(NotificationUnreadContext)
  if (!unread) throw new Error('Notification unread state requires a provider.')
  return unread
}
