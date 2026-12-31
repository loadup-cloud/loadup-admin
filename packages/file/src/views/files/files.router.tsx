import { LazyRoute, type AdminRouterItem } from '@loadup-cloud/admin-core'
import { FolderOpenOutlined } from '@ant-design/icons'
import { lazy, type ReactElement } from 'react'

const FilesPage = lazy(() => import('.'))

export default function createFilesRoutes(renderOwnerFilter: () => ReactElement): AdminRouterItem[] {
  return [
    {
      path: 'files',
      element: <LazyRoute><FilesPage renderOwnerFilter={renderOwnerFilter} /></LazyRoute>,
      meta: { key: '/files', label: '文件资源', title: '文件资源', icon: <FolderOpenOutlined />, requiresMenuGrant: true, order: 7 },
    },
  ]
}
