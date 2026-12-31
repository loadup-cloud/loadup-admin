export type Envelope<T> = {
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

export class UpmsError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message)
  }
}

export interface AdminHttpOptions {
  resolveDeploymentCode: () => Promise<string>
  errorMessages: Readonly<Record<string, string>>
}

let options: AdminHttpOptions | undefined

export function configureHttp(config: AdminHttpOptions) {
  options = config
}

type FetchOptions = NonNullable<Parameters<typeof fetch>[1]>

async function fetchApi(path: string, init: FetchOptions, accessToken?: string) {
  if (!options) throw new Error('请先通过 createAdminRouter 初始化宿主 HTTP 配置')
  const headers = new Headers(init.headers)
  headers.set('X-Tenant-Code', await options.resolveDeploymentCode())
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
      options?.errorMessages[code] || payload?.result?.message || `UPMS 返回异常响应（HTTP ${response.status}）。`,
      payload?.data,
    )
  }
  return payload
}

export async function post<T>(path: string, body: unknown, accessToken?: string) {
  const init: FetchOptions = body instanceof FormData
    ? { method: 'POST', body }
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  return readJson<T>(await fetchApi(path, init, accessToken))
}

export async function get<T>(path: string, signal: AbortSignal) {
  return readJson<T>(await fetchApi(path, { method: 'GET', signal }))
}

const sessionKey = 'loadup-admin.access-token'

export function parseSession(accessToken: string): Session {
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
