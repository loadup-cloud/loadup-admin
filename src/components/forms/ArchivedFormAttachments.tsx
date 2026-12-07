import { Button, Flex, Tag, Typography } from 'antd'
import { useEffect, useState } from 'react'
import type { FileResource } from '../../utils/fileResources'
import useFileDownload from '../../utils/useFileDownload'
import { upmsErrorText, useUpms } from '../../utils/useUpms'
import { getUploadStatus, type UploadStatus } from '../files/directUpload'

type StatusEntry = { state?: UploadStatus; filename?: string; error?: string }

export default function ArchivedFormAttachments({ ids }: { ids: string[] }) {
  const request = useUpms()
  const download = useFileDownload()
  const [entries, setEntries] = useState<Record<string, StatusEntry>>({})
  const [downloadError, setDownloadError] = useState<string>()
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout>
    const archived: Record<string, StatusEntry> = {}
    async function refresh() {
      const next = await Promise.all(ids.map(async (id): Promise<[string, StatusEntry]> => {
        if (archived[id]) return [id, archived[id]]
        try {
          const state = await getUploadStatus(request, id)
          if (state !== 'ARCHIVED') return [id, { state }]
          const { data } = await request<FileResource>('/files/detail', { id })
          archived[id] = { state, filename: data?.filename }
          return [id, archived[id]]
        } catch (error) {
          return [id, { error: upmsErrorText(error) }]
        }
      }))
      if (!active) return
      setEntries(Object.fromEntries(next))
      if (next.some(([, entry]) => entry.state === 'QUEUED')) {
        timer = setTimeout(() => void refresh(), 3000)
      }
    }
    void refresh()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [ids, request, revision])

  return (
    <Flex vertical gap="small" aria-label="提交附件">
      <Typography.Text strong>附件</Typography.Text>
      {ids.map((id) => {
        const entry = entries[id]
        return (
          <Flex wrap align="center" gap="small" key={id}>
            <Typography.Text style={{ overflowWrap: 'anywhere' }}>{entry?.filename ?? id}</Typography.Text>
            <Tag color={entry?.state === 'ARCHIVED' ? 'success' : entry?.error || entry?.state === 'ARCHIVE_FAILED' ? 'error' : 'processing'}>
              {entry?.state === 'ARCHIVED' ? '已归档' : entry?.error ? '暂时无法查询'
                : entry?.state === 'ARCHIVE_FAILED' ? '归档失败' : entry?.state === 'QUEUED' ? '待归档' : '查询中'}
            </Tag>
            {entry?.state === 'ARCHIVED' && (
              <Button type="link" onClick={() => {
                setDownloadError(undefined)
                void download(id, entry.filename).catch((error: unknown) => setDownloadError(upmsErrorText(error)))
              }}>下载附件</Button>
            )}
            {entry?.error && (
              <Button size="small" title={entry.error}
                onClick={() => setRevision((value) => value + 1)}>刷新状态</Button>
            )}
          </Flex>
        )
      })}
      {downloadError && <Typography.Text type="danger" role="alert">{downloadError}</Typography.Text>}
    </Flex>
  )
}
