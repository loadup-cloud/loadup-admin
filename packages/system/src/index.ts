import type { AdminModule } from '@loadup-cloud/admin-core'
import audit from './views/audit/audit.router'
import createAuthRoutes from './views/auth/auth.router'
import upms from './views/upms.router'
import users from './views/users/users.router'

export { loadSystemMenu, systemErrorMessages } from './integration'
export { default as UpmsUserSelect } from './components/common/UpmsUserSelect'

// 宿主决定各模块在全量路由表中的位置，重置入口和登录页共用同一开关。
export function createSystemModules({ passwordResetEnabled, title = 'LoadUp Admin' }: { passwordResetEnabled: boolean; title?: string }) {
  return {
    audit: { id: 'audit', routes: audit },
    auth: { id: 'auth', routes: createAuthRoutes(passwordResetEnabled, title) },
    upms: { id: 'upms', routes: upms },
    users: { id: 'users', routes: users },
  } satisfies Record<string, AdminModule>
}
