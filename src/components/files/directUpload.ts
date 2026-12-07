import { UpmsError } from '../../utils/upms'
import type { useUpms } from '../../utils/useUpms'

type Request = ReturnType<typeof useUpms>
type UploadSession = { token: string; partSize: number; partCount: number; expiresAt: string }
type UploadGrant = { url: string; headers: Record<string, string> }
export type UploadStatus = 'OPEN' | 'READY' | 'QUEUED' | 'ARCHIVED' | 'ARCHIVE_FAILED' | 'EXPIRED'

export type UploadAttempt = {
  session?: UploadSession
  sent: Set<number>
}

export const maxFileSize = 5_000_000_000

const uploadsPath = '/files/uploads'
const uploadPath = (token: string) => `${uploadsPath}/${encodeURIComponent(token)}`
const parallelParts = 3
const attemptsPerPart = 3

class StorageUploadError extends Error {
  constructor(readonly status: number) {
    super(status ? `存储上传失败（HTTP ${status}）。` : '无法连接对象存储，请重试。')
  }
}

async function put(grant: UploadGrant, body: Blob, signal: AbortSignal) {
  let response: Response
  try {
    response = await fetch(grant.url, {
      method: 'PUT',
      body,
      headers: grant.headers,
      credentials: 'omit',
      redirect: 'error',
      signal,
    })
  } catch {
    signal.throwIfAborted()
    throw new StorageUploadError(0)
  }
  if (!response.ok) throw new StorageUploadError(response.status)
}

async function uploadPart(
  request: Request, session: UploadSession, part: number, body: Blob, signal: AbortSignal,
) {
  const path = `${uploadPath(session.token)}/grant${session.partSize ? `?partNumber=${part}` : ''}`
  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted()
    try {
      const { data: grant } = await request<UploadGrant>(path)
      signal.throwIfAborted()
      if (!grant?.url || !grant.headers) throw new UpmsError('INVALID_RESPONSE', '未获取到上传授权。')
      await put(grant, body, signal)
      return
    } catch (error) {
      signal.throwIfAborted()
      // A lost response can leave a successful conditional PUT. The backend verifies it at completion.
      if (!session.partSize && error instanceof StorageUploadError && error.status === 412) return
      const retryable = error instanceof StorageUploadError
        ? [0, 403, 408, 429].includes(error.status) || error.status >= 500
        : error instanceof UpmsError && error.code === 'NETWORK_ERROR'
      if (!retryable || attempt === attemptsPerPart - 1) throw error
      await new Promise<void>((resolve) => setTimeout(resolve, 250 * 2 ** attempt))
    }
  }
}

export async function stageFile(
  request: Request, file: File, attempt: UploadAttempt, signal: AbortSignal, progress: (value: number) => void,
) {
  if (file.size > maxFileSize) throw new Error('单个附件不能超过 5 GB。')
  if (!attempt.session || Date.parse(attempt.session.expiresAt) <= Date.now()) {
    signal.throwIfAborted()
    const { data } = await request<UploadSession>(uploadsPath, {
      filename: file.name, contentType: file.type || 'application/octet-stream', size: file.size,
    })
    if (!data?.token || !Number.isSafeInteger(data.partSize) || data.partSize < 0
        || data.partCount !== (data.partSize ? Math.ceil(file.size / data.partSize) : 1)
        || !Number.isFinite(Date.parse(data.expiresAt))) {
      throw new UpmsError('INVALID_RESPONSE', '未获取到有效的上传会话。')
    }
    attempt.session = data
    attempt.sent.clear()
  }

  const session = attempt.session
  const remaining = Array.from({ length: session.partCount }, (_, index) => index + 1)
    .filter((part) => !attempt.sent.has(part))
  let firstError: unknown
  const workers = Array.from({ length: Math.min(remaining.length, parallelParts) }, async () => {
    while (remaining.length && !firstError && !signal.aborted) {
      const part = remaining.shift()!
      const start = (part - 1) * session.partSize
      const body = session.partSize ? file.slice(start, start + session.partSize) : file
      try {
        await uploadPart(request, session, part, body, signal)
        attempt.sent.add(part)
        progress(Math.round(100 * attempt.sent.size / session.partCount))
      } catch (error) {
        firstError ??= error
      }
    }
  })
  await Promise.all(workers)
  signal.throwIfAborted()
  if (firstError) throw firstError

  try {
    await request<void>(`${uploadPath(session.token)}/complete`)
  } catch (error) {
    if (error instanceof UpmsError && error.code === 'FILE_UPLOAD_INCOMPLETE') attempt.sent.clear()
    throw error
  }
  signal.throwIfAborted()
  return session.token
}

export async function getUploadStatus(request: Request, token: string) {
  const { data } = await request<{ state: UploadStatus }>(uploadPath(token), undefined, 'GET')
  if (!data?.state) throw new UpmsError('INVALID_RESPONSE', '未获取到附件状态。')
  return data.state
}

export async function confirmFileResource(request: Request, token: string) {
  await request<void>(`${uploadPath(token)}/archive`)
}
