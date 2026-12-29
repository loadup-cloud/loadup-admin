import { FileProtectOutlined } from '@ant-design/icons'
import { lazy } from 'react'
import LazyRoute from '../../components/common/LazyRoute'
import type { AdminRouterItem } from '../../router'

const ContractPage = lazy(() => import('.'))

const routes: AdminRouterItem[] = [
  {
    path: 'contracts',
    element: <LazyRoute><ContractPage /></LazyRoute>,
    meta: { key: '/contracts', label: '收单合约', title: '收单合约', icon: <FileProtectOutlined />, requiresMenuGrant: true, order: 10 },
  },
]

export default routes
