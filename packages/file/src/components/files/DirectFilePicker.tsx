import { upmsErrorText, useUpms } from '@loadup-cloud/admin-core'
import { Button, Flex, Progress, Tag, Typography } from 'antd'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { fileSize } from '../../utils/fileResources'
import { maxFileSize, stageFile, type UploadAttempt } from './directUpload'

export type DirectFileSelection = { uploadTokens: string[]; incomplete: boolean }

type Attachment = {
  id: string
  file: File
  attempt: UploadAttempt
  status: 'uploading' | 'ready' | 'failed'
  progress: number
  token?: string
  error?: string
}

export default function DirectFilePicker({
  onChange, disabled = false, maxFiles = 20, maxBytes = maxFileSize, label = '附件',
}: {
  onChange: (selection: DirectFileSelection) => void
  disabled?: boolean
  maxFiles?: number
  maxBytes?: number
  label?: string
}) {
  const request = useUpms()
  const input = useRef<HTMLInputElement>(null)
  const running = useRef(new Map<string, AbortController>())
  const active = useRef(false)
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [selectionError, setSelectionError] = useState<string>()
  const limit = Math.min(maxFileSize, maxBytes)
  const limitLabel = limit === maxFileSize ? '5 GB' : fileSize(limit)
  const uploading = attachments.some((attachment) => attachment.status === 'uploading')
  const notifyChange = useEffectEvent(onChange)

  useEffect(() => {
    active.current = true
    const controllers = running.current
    return () => {
      active.current = false
      controllers.forEach((controller) => controller.abort())
    }
  }, [])

  useEffect(() => {
    notifyChange({
      uploadTokens: attachments.flatMap(({ token }) => token ? [token] : []),
      incomplete: attachments.some(({ status }) => status !== 'ready'),
    })
  }, [attachments])

  function update(id: string, patch: Partial<Attachment>) {
    setAttachments((items) => items.map((entry) => entry.id === id ? { ...entry, ...patch } : entry))
  }

  async function upload(attachment: Attachment) {
    if (!active.current || attachment.file.size > limit || running.current.has(attachment.id)) return
    const controller = new AbortController()
    running.current.set(attachment.id, controller)
    update(attachment.id, { status: 'uploading', error: undefined })
    try {
      const token = await stageFile(request, attachment.file, attachment.attempt, controller.signal,
        (progress) => update(attachment.id, { progress }))
      update(attachment.id, { status: 'ready', token })
    } catch (error) {
      if (!controller.signal.aborted) {
        update(attachment.id, { status: 'failed', error: upmsErrorText(error) })
      }
    } finally {
      running.current.delete(attachment.id)
    }
  }

  async function add(files: FileList) {
    if (files.length + attachments.length > maxFiles) {
      setSelectionError(`最多可添加 ${maxFiles} 个${label}，请减少本次选择的文件。`)
      return
    }
    setSelectionError(undefined)
    const additions = Array.from(files).map<Attachment>((file) => {
      const oversized = file.size > limit
      return {
        id: crypto.randomUUID(), file, attempt: { sent: new Set() }, progress: 0,
        status: oversized ? 'failed' : 'uploading',
        error: oversized ? `单个${label}不能超过 ${limitLabel}。` : undefined,
      }
    })
    setAttachments((items) => [...items, ...additions])
    for (const attachment of additions) await upload(attachment)
  }

  function remove(id: string) {
    running.current.get(id)?.abort()
    setAttachments((items) => items.filter((item) => item.id !== id))
    setSelectionError(undefined)
  }

  return (
    <Flex vertical gap="small" aria-label={`${label}上传`}>
      <Flex wrap gap="small" align="center">
        <Typography.Text strong>{label}</Typography.Text>
        <input ref={input} type="file" multiple={maxFiles > 1} hidden aria-label={`选择${label}`}
          disabled={disabled || uploading || attachments.length >= maxFiles}
          onChange={(event) => {
            if (event.currentTarget.files) void add(event.currentTarget.files)
            event.currentTarget.value = ''
          }} />
        <Button disabled={disabled || uploading || attachments.length >= maxFiles}
          onClick={() => input.current?.click()}>选择{label}</Button>
        <Typography.Text type="secondary">最多 {maxFiles} 个，单个不超过 {limitLabel}</Typography.Text>
      </Flex>
      {selectionError && <Typography.Text type="danger" role="alert">{selectionError}</Typography.Text>}
      {attachments.map((attachment) => (
        <Flex key={attachment.id} vertical gap={4}>
          <Flex wrap gap="small" align="center">
            <Typography.Text style={{ overflowWrap: 'anywhere' }}>{attachment.file.name}</Typography.Text>
            <Typography.Text type="secondary">{fileSize(attachment.file.size)}</Typography.Text>
            {attachment.status === 'ready' && <Tag color="success">待提交</Tag>}
            {attachment.status === 'uploading' && <Tag color="processing">上传中</Tag>}
            {attachment.status === 'failed' && <Tag color="error">上传失败</Tag>}
            {attachment.status === 'failed' && attachment.file.size <= limit && (
              <Button size="small" disabled={disabled || uploading}
                onClick={() => void upload(attachment)}>重试</Button>
            )}
            <Button size="small" type="text" disabled={disabled || uploading}
              onClick={() => remove(attachment.id)}>移除</Button>
          </Flex>
          {attachment.status === 'uploading' && (
            <Progress aria-label={`${attachment.file.name} 上传进度`} percent={attachment.progress} size="small" />
          )}
          {attachment.error && <Typography.Text type="danger" role="alert">{attachment.error}</Typography.Text>}
        </Flex>
      ))}
    </Flex>
  )
}
