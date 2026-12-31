import { type AdminRouterItem, LazyRoute } from '@loadup-cloud/admin-core'
import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import { LoginOutlined } from '@ant-design/icons'

const LoginPage = lazy(() => import('./login'))
const PasswordResetPage = lazy(() => import('./password-reset'))

export default function createAuthRoutes(passwordResetEnabled: boolean, title: string): AdminRouterItem[] {
  return [
    {
      path: 'auth/password-reset',
      element: passwordResetEnabled
        ? <LazyRoute><PasswordResetPage /></LazyRoute>
        : <Navigate to="/auth/login" replace />,
    },
    {
      path: 'auth/login',
      element: (
        <LazyRoute>
          <LoginPage title={title} passwordResetEnabled={passwordResetEnabled} />
        </LazyRoute>
      ),
      meta: {
        label: '登录',
        title: '登录',
        key: '/auth/login',
        icon: <LoginOutlined />,
        hideInMenu: true, // Hide in menu
      },
    },
  ]
}
