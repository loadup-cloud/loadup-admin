import type { InboxAdminAction } from '@loadup-cloud/admin-inbox'
import { lazy } from 'react'

export { notificationAdminErrorMessages } from './errors'

export const notificationAdminActions = [
  { key: 'routes', label: '服务编码', Dialog: lazy(() => import('./NotificationRoutesDialog')) },
  { key: 'accounts', label: '系统发送配置', Dialog: lazy(() => import('./GotoneAccountsDialog')) },
  { key: 'deliveries', label: '投递记录', Dialog: lazy(() => import('./GotoneDeliveryDialog')) },
  { key: 'publish', label: '发布通知', primary: true, Dialog: lazy(() => import('./PublishNotificationDialog')) },
] satisfies InboxAdminAction[]
