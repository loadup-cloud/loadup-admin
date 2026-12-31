import type { ComponentType, ReactNode } from 'react'
import type { MenuEntry } from './components/auth/menuAccess'
import type { AdminHttpOptions, Session } from './utils/upms'

export interface AdminProfile {
  title: string
  homePath: string
  repositoryUrl?: string
  footer?: ReactNode
  http: AdminHttpOptions
  loadMenu: (session: Session) => Promise<MenuEntry[] | null>
  SessionProvider?: ComponentType<{ children: ReactNode }>
  HeaderAction?: ComponentType
}
