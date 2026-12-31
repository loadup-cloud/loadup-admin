import { Navigate } from 'react-router-dom'
import { useAdminRoutes } from '../../router/registry'
import useUserStore from '../../store/user'

export default function AccountHome() {
  const { homePath } = useAdminRoutes()
  const session = useUserStore((state) => state.session)
  if (!session) return <Navigate to="/auth/login" replace />
  return <Navigate to={homePath} replace />
}
