import { dictionaryErrorMessages } from '@loadup-cloud/admin-dictionary'
import { fileErrorMessages } from '@loadup-cloud/admin-file'
import { inboxErrorMessages, NotificationBell, NotificationUnreadProvider } from '@loadup-cloud/admin-inbox'
import { transferErrorMessages } from '@loadup-cloud/admin-transfer'
import { notificationAdminErrorMessages } from './modules/notification-admin'
import { createDeploymentCodeResolver, type AdminProfile } from '@loadup-cloud/admin-core'
import { loadSystemMenu, systemErrorMessages } from '@loadup-cloud/admin-system'

const errorMessages: Record<string, string> = {
  ...systemErrorMessages,
  ...dictionaryErrorMessages,
  ...fileErrorMessages,
  ...transferErrorMessages,
  ...inboxErrorMessages,
  ...notificationAdminErrorMessages,
}

export const profile: AdminProfile = {
  SessionProvider: NotificationUnreadProvider,
  HeaderAction: NotificationBell,
  title: 'LoadUp Admin',
  homePath: '/workbench',
  repositoryUrl: 'https://github.com/itsyujay/react-admin-dashboard',
  footer: `React Admin Dashboard ©${new Date().getFullYear()} Created by Yujian Xue`,
  http: {
    resolveDeploymentCode: createDeploymentCodeResolver(import.meta.env.VITE_LOADUP_TENANT_CODE || 'local', import.meta.env.DEV),
    errorMessages,
  },
  loadMenu: loadSystemMenu,
}
