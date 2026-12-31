import { AdminRouterItem, LazyRoute } from '@loadup-cloud/admin-core'
import { lazy } from 'react'
import { TeamOutlined } from '@ant-design/icons'

const CustomersPage = lazy(() => import('.'))

const customersRoutes: AdminRouterItem[] = [
  {
    path: 'customers',
    element: (
      <LazyRoute>
        <CustomersPage />
      </LazyRoute>
    ),
    meta: {
      label: 'Customers',
      title: 'Customers',
      key: '/customers',
      icon: <TeamOutlined />,
      order: 2,
    },
  },
]

export default customersRoutes
