import { LazyRoute, type AdminRouterItem } from '@loadup-cloud/admin-core'
import { SwapOutlined } from '@ant-design/icons'
import { lazy, type ReactElement } from 'react'

const TransferPage = lazy(() => import('.'))

export default function createTransferRoutes(renderOwnerFilter: () => ReactElement): AdminRouterItem[] {
  return [
    {
      path: 'transfer',
      element: <LazyRoute><TransferPage renderOwnerFilter={renderOwnerFilter} /></LazyRoute>,
      meta: { key: '/transfer', label: '导入导出任务', title: '导入导出任务', icon: <SwapOutlined />, requiresMenuGrant: true, order: 8 },
    },
  ]
}
