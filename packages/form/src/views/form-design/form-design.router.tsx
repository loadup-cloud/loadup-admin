import { LazyRoute, type AdminRouterItem } from '@loadup-cloud/admin-core'
import {LayoutOutlined} from '@ant-design/icons'
import {lazy} from 'react'

const FormDesignPage = lazy(() => import('.'))

export default function createFormDesignRoutes(initialNamespace = ''): AdminRouterItem[] {
  return [{
      path: 'forms/design',
      element: <LazyRoute><FormDesignPage initialNamespace={initialNamespace} /></LazyRoute>,
      meta: {
          key: '/forms/design',
          label: '表单设计',
          title: '表单设计',
          icon: <LayoutOutlined/>,
          requiresMenuGrant: true,
          order: 9
      },
  }]
}
