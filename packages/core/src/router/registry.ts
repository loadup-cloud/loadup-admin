import { createContext, useContext, type ReactNode } from 'react'
import type { RouteObject } from 'react-router-dom'

export type AdminRouterItem = RouteObject & {
  meta?: {
    key: string
    label?: ReactNode
    icon?: ReactNode
    title?: string
    hideInMenu?: boolean
    requiresAuth?: boolean
    requiresSuperAdmin?: boolean
    requiresMenuGrant?: boolean
    order?: number
  }
  children?: AdminRouterItem[]
}

export interface AdminModule {
  id: string
  routes: readonly AdminRouterItem[]
}

export const AdminRoutesContext = createContext<{
  routes: readonly AdminRouterItem[]
  homePath: string
} | null>(null)

export function useAdminRoutes() {
  const context = useContext(AdminRoutesContext)
  if (!context) throw new Error('缺少管理端路由上下文')
  return context
}

export function collectRoutes(modules: readonly AdminModule[]) {
  const ids = new Set<string>()
  const paths = new Set(['/', '/*'])
  const keys = new Set<string>()

  function check(route: AdminRouterItem, parent: string) {
    const path = route.path?.startsWith('/') ? route.path : parent + '/' + (route.path ?? '')
    const fullPath = path.replace(/\/+/g, '/').replace(/\/$/, '') || '/'
    if (route.path != null) {
      const normalized = fullPath.toLowerCase()
      if (paths.has(normalized)) throw new Error('重复路由路径 ' + fullPath)
      paths.add(normalized)
    }
    const key = route.meta?.key
    if (route.meta?.requiresMenuGrant && (typeof key !== 'string' || !key.trim())) {
      throw new Error('授权路由缺少菜单 key ' + fullPath)
    }
    if (key != null) {
      if (keys.has(String(key))) throw new Error('重复菜单 key ' + key)
      keys.add(String(key))
    }
    route.children?.forEach(child => check(child, fullPath))
  }

  return modules.flatMap(({ id, routes }) => {
    if (ids.has(id)) throw new Error('重复模块 ID ' + id)
    ids.add(id)
    routes.forEach(route => check(route, ''))
    return routes
  })
}
