import type { AdminProfile } from '../profile'
import { configureHttp } from '../utils/upms'
import { createBrowserRouter } from 'react-router-dom'
import App from '../App'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import AccountHome from '../components/auth/AccountHome'
import { AdminRoutesContext, collectRoutes, type AdminModule, type AdminRouterItem } from './registry'

export type { AdminRouterItem } from './registry'

function wrapWithProtectedRoute(route: AdminRouterItem): AdminRouterItem {
  return {
    ...route,
    element: route.element
      ? <ProtectedRoute
          requiresSuperAdmin={route.meta?.requiresSuperAdmin}
          menuPath={route.meta?.requiresMenuGrant ? String(route.meta.key) : undefined}
        >{route.element}</ProtectedRoute>
      : route.element,
    children: route.children?.map(wrapWithProtectedRoute),
  } as AdminRouterItem
}

export function createAdminRouter(modules: readonly AdminModule[], profile: AdminProfile) {
  const authRoutes: AdminRouterItem[] = []
  const protectedRoutes: AdminRouterItem[] = []
  for (const route of collectRoutes(modules)) {
    if (route.path?.startsWith('auth/')) authRoutes.push(route)
    else protectedRoutes.push(wrapWithProtectedRoute(route))
  }

  configureHttp(profile.http)
  const routes: AdminRouterItem[] = [
    ...authRoutes,
    ...protectedRoutes,
    { index: true, element: <AccountHome /> },
    { path: '*', element: <AccountHome /> },
  ]

  return createBrowserRouter([{
    path: '/',
    element: <AdminRoutesContext.Provider value={{ routes, homePath: profile.homePath }}><App profile={profile} /></AdminRoutesContext.Provider>,
    children: routes,
  }])
}
