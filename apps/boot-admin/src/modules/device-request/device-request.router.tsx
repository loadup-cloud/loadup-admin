import { LazyRoute, type AdminRouterItem } from '@loadup-cloud/admin-core'
import { FormOutlined } from '@ant-design/icons'
import { lazy } from 'react'

const DeviceRequestPage = lazy(() => import('.'))

const routes: AdminRouterItem[] = [
  {
    path: 'forms/device-request',
    element: <LazyRoute><DeviceRequestPage /></LazyRoute>,
    meta: {
      key: '/forms/device-request',
      label: '设备领用申请',
      title: '设备领用申请',
      icon: <FormOutlined />,
      requiresMenuGrant: true,
      order: 10,
    },
  },
]

export default routes
