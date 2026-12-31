import type { ComponentType } from 'react'

export interface InboxAdminAction {
  key: string
  label: string
  primary?: boolean
  Dialog: ComponentType<{ onClose: () => void; onPublished: () => void }>
}
