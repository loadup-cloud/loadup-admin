import { createElement } from 'react'
import { createSystemModules, UpmsUserSelect } from '@loadup-cloud/admin-system'
import type { AdminModule } from '@loadup-cloud/admin-core'
import { approvalRoutes } from '@loadup-cloud/admin-approval'
import deviceRequest from './modules/device-request/device-request.router'
import { notificationAdminActions } from './modules/notification-admin'
import { dictionaryRoutes } from '@loadup-cloud/admin-dictionary'
import { createFilesRoutes } from '@loadup-cloud/admin-file'
import { createFormDesignRoutes } from '@loadup-cloud/admin-form'
import { createInboxRoutes } from '@loadup-cloud/admin-inbox'
import { createTransferRoutes } from '@loadup-cloud/admin-transfer'
import workbench from './views/workbench/workbench.router'

const system = createSystemModules({
  passwordResetEnabled: import.meta.env.VITE_LOADUP_PASSWORD_RESET !== 'false',
})

function renderOwnerFilter() {
  return createElement(UpmsUserSelect, { label: '所有者', placeholder: '搜索账号、昵称或输入所有者 ID' })
}

// 保留基础版入口的注册顺序，同序号菜单按此顺序展示。
export const modules = [
  { id: 'approval', routes: approvalRoutes },
  system.audit,
  system.auth,
  { id: 'device-request', routes: deviceRequest },
  { id: 'dictionaries', routes: dictionaryRoutes },
  { id: 'files', routes: createFilesRoutes(renderOwnerFilter) },
  { id: 'form-design', routes: createFormDesignRoutes('ASSET') },
  { id: 'notifications', routes: createInboxRoutes(notificationAdminActions) },
  { id: 'transfer', routes: createTransferRoutes(renderOwnerFilter) },
  system.upms,
  system.users,
  { id: 'workbench', routes: workbench },
] satisfies AdminModule[]
