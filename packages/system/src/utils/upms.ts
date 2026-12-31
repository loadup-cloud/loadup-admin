import { get, parseSession, post, toTablePage, UpmsError, type Session } from '@loadup-cloud/admin-core'

export type LoginCredentials = { username: string; password: string }

export type UpmsUser = {
  id: string
  username: string
  nickname?: string | null
  deptName?: string | null
  email?: string | null
  mobile?: string | null
  status?: number | null
  accountNonLocked?: boolean | null
  canAssignRoles?: boolean
  canAssignRolesWhenEnabled?: boolean
  lockedTime?: string | null
  roles?: { id: string; roleName: string; roleCode: string }[] | null
  lastLoginTime?: string | null
}

export function roleAssignmentBlockReason(user: UpmsUser | undefined, status = user?.status) {
  if (user?.status === 2 || user?.accountNonLocked === false) return '账号已锁定'
  if (status !== 1) return '账号未启用'
  if (!user) return undefined
  if (user.accountNonLocked !== true || (user.status !== 0 && user.status !== 1)) return '账号状态未知'
  const eligible = user.status === 0 ? user.canAssignRolesWhenEnabled : user.canAssignRoles
  if (eligible == null) return '无法确认角色分配资格'
  return eligible === true ? undefined : '账号或凭据已失效'
}

export type PasswordCharacterClass = 'UPPERCASE' | 'LOWERCASE' | 'DIGIT' | 'SYMBOL'

export type PasswordPolicy = {
  name: string
  minCharacters: number
  maxUtf8Bytes: number
  requiredCharacterClasses: PasswordCharacterClass[]
}

export type NewPasswordFields = { newPassword: string; confirmPassword: string }

export type ResetPasswordFields = NewPasswordFields & { username: string; verificationCode: string }

export type AccountAction = 'lock' | 'unlock'

export async function getPasswordPolicy(signal: AbortSignal) {
  const { data } = await get<PasswordPolicy>('/auth/password-policy', signal)
  if (!data || typeof data.name !== 'string' ||
      !Number.isSafeInteger(data.minCharacters) || data.minCharacters < 1 ||
      !Number.isSafeInteger(data.maxUtf8Bytes) || data.maxUtf8Bytes < data.minCharacters ||
      !Array.isArray(data.requiredCharacterClasses) ||
      data.requiredCharacterClasses.some((kind) => !['UPPERCASE', 'LOWERCASE', 'DIGIT', 'SYMBOL'].includes(kind))) {
    throw new UpmsError('INVALID_RESPONSE', 'UPMS 未返回密码要求。')
  }
  return data
}

export function isPasswordPolicyError(error: unknown) {
  return error instanceof UpmsError && ['UPMS_INVALID_PASSWORD', 'UPMS_PASSWORD_STRENGTH_REQUIRED'].includes(error.code)
}

export function sendPasswordResetCode(email: string) {
  return post<void>('/auth/password-reset/code', { email: email.trim() })
}

export function resetPassword(values: ResetPasswordFields) {
  return post<void>('/auth/password-reset', { ...values, username: values.username.trim(), verificationType: 'EMAIL' })
}

export async function login(credentials: LoginCredentials): Promise<Session> {
  const { data } = await post<{ accessToken: string }>('/auth/login', {
    username: credentials.username.trim(),
    password: credentials.password,
  })
  if (!data?.accessToken) throw new UpmsError('INVALID_TOKEN', 'UPMS 未返回登录令牌。')
  const session = parseSession(data.accessToken)
  if (session.expiresAt <= Date.now()) throw new UpmsError('UNAUTHENTICATED', '登录令牌已过期。')
  return session
}

export async function listUsers(
  session: Session,
  options: { page: number; size: number; keyword?: string },
) {
  return toTablePage(await post<UpmsUser[]>(
    '/upms/user/list',
    { page: options.page, size: options.size, keyword: options.keyword?.trim() || undefined },
    session.accessToken,
  ))
}

export async function changeAccountLock(session: Session, action: AccountAction, id: string) {
  await post<void>(`/upms/user/${action}`, { id }, session.accessToken)
}
