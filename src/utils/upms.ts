type Envelope<T> = {
  result: { code: string; status: string; message?: string }
  data: T | null
  pageInfo?: { totalCount: number }
}

export type Session = {
  accessToken: string
  userId: string
  username: string
  roles: string[]
  permissions?: string[]
  expiresAt: number
}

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

export class UpmsError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message)
  }
}

const errorMessages: Record<string, string> = {
  UNAUTHENTICATED: '登录凭据无效或会话已过期。',
  ACCESS_DENIED: '当前账号没有执行此操作的权限。',
  PARAM_ILLEGAL: '请检查输入内容。',
  USER_NOT_FOUND: '该用户已不存在，请刷新列表。',
  UPMS_INVALID_PASSWORD: '请输入至少 8 个字符、UTF-8 编码不超过 72 字节的密码。',
  UPMS_PASSWORD_STRENGTH_REQUIRED: '密码不符合当前的强度要求，请按页面提示修改。',
  UPMS_VERIFICATION_CODE_IS_INVALID_OR_EXPIRED: '验证码无效或已过期，请重新获取。',
  UPMS_PASSWORD_RESET_UNAVAILABLE: '邮件重置暂不可用，请联系管理员。',
  UPMS_USER_NOT_FOUND: '该用户已不存在，请刷新列表。',
  UPMS_USERNAME_ALREADY_EXISTS: '该用户名已存在，请使用其他用户名。',
  UPMS_EMAIL_IS_ALREADY_REGISTERED: '该邮箱已被使用。',
  UPMS_PHONE_NUMBER_IS_ALREADY_REGISTERED: '该手机号已被使用。',
  UPMS_DEPARTMENT_DOES_NOT_EXIST_OR_IS_DISABLED: '所选部门不存在或已停用，请重新选择。',
  UPMS_USER_ROLES_CHANGED: '用户角色已被其他人修改，请关闭编辑框并重新打开后再保存。',
  UPMS_ACCOUNT_IS_NOT_ACTIVE: '账号未启用、已锁定或已过期，请先恢复账号。',
  UPMS_USER_DOES_NOT_EXIST: '该用户已不存在，请刷新列表。',
  UPMS_ROLE_NOT_FOUND: '所选角色已不存在，请刷新列表。',
  UPMS_ROLE_CHANGED: '角色状态、权限或数据范围已变化，请刷新列表后重新编辑。',
  UPMS_ROLE_IS_DISABLED: '角色已停用，不能新增授权，请先启用角色。',
  UPMS_PERMISSION_NOT_FOUND: '权限已不存在，请刷新权限树。',
  UPMS_PARENT_PERMISSION_DOES_NOT_EXIST: '上级权限不存在，请检查权限层级。',
  UPMS_PERMISSION_CONTAINS_CHILD_PERMISSIONS: '该权限仍有子权限，请先移动或删除子权限。',
  UPMS_PERMISSION_HIERARCHY_CONTAINS_A_CYCLE: '权限层级形成循环，请检查上级权限。',
  UPMS_PERMISSION_IS_DISABLED: '所选权限已停用，请移除新增的停用权限。',
  UPMS_ROLE_DOES_NOT_EXIST_OR_IS_DISABLED: '所选角色不存在或已停用，请重新选择。',
  UPMS_MASKED_VALUES_CANNOT_BE_SAVED: '请输入新的姓名或联系方式，或留空保留原值。',
  DICTIONARY_DICTIONARY_TYPE_CODE_ALREADY_EXISTS: '该字典编码已存在。',
  DICTIONARY_DICTIONARY_TYPE_NOT_EMPTY: '请先删除此字典下的所有字典项。',
  DICTIONARY_DICTIONARY_TYPE_NOT_FOUND: '字典已不存在，请刷新列表。',
  DICTIONARY_DICTIONARY_ITEM_NOT_FOUND: '字典项已不存在，请刷新列表。',
  DICTIONARY_INVALID_DICTIONARY_CODE: '字典编码格式不正确。',
  FILE_UPLOAD_EXPIRED: '上传会话已过期，请重试以创建新会话。',
  FILE_UPLOAD_INCOMPLETE: '存储尚未确认全部文件内容，请重试。',
  FILE_UPLOAD_INVALID: '文件信息或分片不符合上传要求。',
  FILE_FILE_NOT_FOUND: '文件已不存在，请刷新列表。',
  FILE_FILENAME_CONTAINS_INVALID_CHARACTERS: '文件名含有非法字符。',
  FILE_FILE_IS_REFERENCED_BY_A_BUSINESS_OBJECT: '此文件仍有业务引用，暂无法删除。',
  TRANSFER_TASK_NOT_FOUND: '任务已不存在或当前账号不可查看。',
  TRANSFER_UNKNOWN_TRANSFER_HANDLER: '当前服务未注册此类型的处理器，请核对处理器标识。',
  TRANSFER_TASK_HAS_NO_RESULT_FILE: '此任务暂无可下载的结果文件。',
  TRANSFER_SOURCE_FILE_EXCEEDS_IMPORT_LIMIT: '源文件超过导入大小限制，请选择较小的文件。',
  TRANSFER_IMPORT_SOURCE_REQUIRED: '请选择一个导入源文件。',
  TRANSFER_DIRECT_UPLOAD_UNAVAILABLE: '当前服务未启用直传，请选择已有文件。',
  NOTIFICATION_NOTIFICATION_NOT_FOUND: '通知已不存在，请刷新列表。',
  NOTIFICATION_RECIPIENTS_MUST_CONTAIN_1_TO_100_USERS: '请选择 1 至 100 位收件人。',
  NOTIFICATION_INVALID_ACTION_URL: '跳转地址必须是以 / 开头的有效站内路径。',
  DEPLOYMENT_CODE_REQUIRED: 'UPMS 要求提供部署代码。',
  DEPLOYMENT_CODE_INVALID: '部署代码格式不正确。',
  DEPLOYMENT_CODE_MISMATCH: '部署代码与当前 UPMS 实例不匹配。',
}

export const passwordResetEnabled = import.meta.env.VITE_LOADUP_PASSWORD_RESET !== 'false'

type FetchOptions = NonNullable<Parameters<typeof fetch>[1]>

let deploymentCode: Promise<string> | undefined

function resolveDeploymentCode() {
  const standaloneCode = import.meta.env.VITE_LOADUP_TENANT_CODE || 'local'
  if (import.meta.env.DEV) return Promise.resolve(standaloneCode)

  deploymentCode ??= fetch('/admin-config.json', { cache: 'no-store' })
    .then(async (response) => {
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return standaloneCode
      const config: { deploymentCode?: unknown } = await response.json()
      return typeof config.deploymentCode === 'string' && config.deploymentCode ? config.deploymentCode : standaloneCode
    })
    .catch(() => standaloneCode)
  return deploymentCode
}

async function fetchApi(path: string, init: FetchOptions, accessToken?: string) {
  const headers = new Headers(init.headers)
  headers.set('X-Tenant-Code', await resolveDeploymentCode())
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)

  try {
    return await fetch(`/api${path}`, { ...init, headers, cache: 'no-store' })
  } catch {
    throw new UpmsError('NETWORK_ERROR', '无法连接 UPMS，请确认服务已启动。')
  }
}

async function readJson<T>(response: Response): Promise<Envelope<T>> {
  const payload: Envelope<T> | null = await response.json().catch(() => null)
  if (!response.ok || payload?.result?.status !== 'S') {
    const code = response.status === 401 ? 'UNAUTHENTICATED'
      : response.status === 403 ? 'ACCESS_DENIED'
        : payload?.result?.code || 'INVALID_RESPONSE'
    throw new UpmsError(
      code,
      errorMessages[code] || payload?.result?.message || `UPMS 返回异常响应（HTTP ${response.status}）。`,
      payload?.data,
    )
  }
  return payload
}

async function post<T>(path: string, body: unknown, accessToken?: string) {
  const init: FetchOptions = body instanceof FormData
    ? { method: 'POST', body }
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  return readJson<T>(await fetchApi(path, init, accessToken))
}

export async function getPasswordPolicy(signal: AbortSignal) {
  const { data } = await readJson<PasswordPolicy>(
    await fetchApi('/auth/password-policy', { method: 'GET', signal }),
  )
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

const sessionKey = 'loadup-admin.access-token'

function parseSession(accessToken: string): Session {
  try {
    const encoded = accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0))
    const { exp, sub, username, roles, permissions } = JSON.parse(new TextDecoder().decode(bytes))
    if (
      !Number.isFinite(exp) ||
      typeof sub !== 'string' ||
      typeof username !== 'string' ||
      !Array.isArray(roles) ||
      roles.some((role) => typeof role !== 'string')
    ) {
      throw new Error('Invalid UPMS token claims')
    }
    return {
      accessToken, expiresAt: exp * 1000, userId: sub, username, roles,
      permissions: Array.isArray(permissions) ? permissions.filter((value): value is string => typeof value === 'string') : [],
    }
  } catch {
    throw new UpmsError('INVALID_TOKEN', 'UPMS 返回的登录令牌无法读取。')
  }
}

export function readSession(): Session | null {
  const token = sessionStorage.getItem(sessionKey)
  if (!token) return null
  try {
    const session = parseSession(token)
    if (session.expiresAt > Date.now()) return session
  } catch {
    // Discard a stored token that UPMS cannot use.
  }
  sessionStorage.removeItem(sessionKey)
  return null
}

export function saveSession(session: Session | null) {
  if (session) {
    sessionStorage.setItem(sessionKey, session.accessToken)
  } else {
    sessionStorage.removeItem(sessionKey)
  }
}

export function isSuperAdmin(session: Session | null) {
  return session?.roles.some((role) => role === 'SUPER_ADMIN' || role === 'ROLE_SUPER_ADMIN') ?? false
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

export function toTablePage<T>({ data, pageInfo }: Envelope<T[]>) {
  if (!Array.isArray(data) || !pageInfo || !Number.isFinite(pageInfo.totalCount)) {
    throw new UpmsError('INVALID_RESPONSE', 'UPMS 返回的分页数据格式异常。')
  }
  return { data, total: pageInfo.totalCount, success: true }
}

export async function requestUpms<T>(
  session: Session, path: string, body: object = {}, method: 'GET' | 'POST' | 'PUT' | 'PATCH' = 'POST',
  extraHeaders?: Record<string, string>,
) {
  const headers = new Headers(extraHeaders)
  const payload = method === 'GET' ? undefined : body
  const content = payload instanceof FormData ? payload : JSON.stringify(payload)
  if (typeof content === 'string') headers.set('Content-Type', 'application/json')
  return readJson<T>(await fetchApi(path, { method, headers, body: content }, session.accessToken))
}

export async function requestUpmsBlob(session: Session, path: string) {
  const response = await fetchApi(path, { method: 'GET' }, session.accessToken)
  const contentType = response.headers.get('Content-Type')?.split(';')[0]
  if (!response.ok || contentType !== 'application/octet-stream') {
    await readJson(response)
    throw new UpmsError('INVALID_RESPONSE', '后端未返回可下载的文件。')
  }
  return response.blob()
}

export async function changeAccountLock(session: Session, action: AccountAction, id: string) {
  await post<void>(`/upms/user/${action}`, { id }, session.accessToken)
}
