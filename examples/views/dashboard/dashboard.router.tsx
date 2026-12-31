import { AdminRouterItem, LazyRoute } from '@loadup-cloud/admin-core'
import { lazy } from 'react'
import { DashboardOutlined } from '@ant-design/icons'

const DashboardPage = lazy(() => import('.'))

const dashboardRoutes: AdminRouterItem[] = [
  {
    path: 'dashboard',
    element: (
      <LazyRoute>
        <DashboardPage />
      </LazyRoute>
    ),
    meta: {
      label: 'Dashboard',
      title: 'Dashboard',
      key: '/dashboard',
      icon: <DashboardOutlined />,
      order: 1,
    },
  },
]

export default dashboardRoutes
