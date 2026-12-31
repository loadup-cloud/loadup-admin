import { LazyRoute, type AdminRouterItem } from '@loadup-cloud/admin-core'
import { AuditOutlined } from '@ant-design/icons'
import { lazy } from 'react'

const ApprovalPage = lazy(() => import('.'))

const routes: AdminRouterItem[] = [{
  path: 'approval',
  element: <LazyRoute><ApprovalPage /></LazyRoute>,
  meta: { key: '/approval', label: '审批管理', title: '审批管理', icon: <AuditOutlined />, requiresMenuGrant: true, order: 10 },
}]

export default routes
