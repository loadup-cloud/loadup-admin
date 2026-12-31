import type { InboxAdminAction } from './actions'
import { LazyRoute, type AdminRouterItem } from '@loadup-cloud/admin-core'
import { BellOutlined } from '@ant-design/icons'
import { lazy } from 'react'

const NotificationsPage = lazy(() => import('.'))

export default function createInboxRoutes(adminActions: readonly InboxAdminAction[] = []): AdminRouterItem[] {
  return [
    {
      path: 'notifications',
      element: <LazyRoute><NotificationsPage adminActions={adminActions} /></LazyRoute>,
      meta: { key: '/notifications', label: '通知管理', title: '通知管理', icon: <BellOutlined />, order: 9 },
    },
  ]
}
