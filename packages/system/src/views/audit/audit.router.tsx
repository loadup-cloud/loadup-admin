import { LazyRoute, type AdminRouterItem } from '@loadup-cloud/admin-core'
import { AuditOutlined } from '@ant-design/icons'
import { lazy } from 'react'

const AuditPage = lazy(() => import('.'))

const routes: AdminRouterItem[] = [
  {
    path: 'audit',
    element: <LazyRoute><AuditPage /></LazyRoute>,
    meta: { key: '/audit', label: '审计日志', title: '审计日志', icon: <AuditOutlined />, order: 5, requiresSuperAdmin: true },
  },
]

export default routes
