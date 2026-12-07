import { Alert, App, Button, Flex, Form, Modal, Upload, type UploadFile } from 'antd'
import { useEffect, useEffectEvent, useState } from 'react'
import UpmsFormDialog from '../../components/common/UpmsFormDialog'
import DirectFilePicker, { type DirectFileSelection } from '../../components/files/DirectFilePicker'
import { confirmFileResource, getUploadStatus } from '../../components/files/directUpload'
import { upmsErrorText, useUpms, useUpmsData } from '../../utils/useUpms'

type UploadResult = { onUploaded: () => void; onClose: () => void }
type LegacyFields = { files: UploadFile[] }

function DirectUploadDialog({ onUploaded, onClose }: UploadResult) {
  const request = useUpms()
  const { message } = App.useApp()
  const [selection, setSelection] = useState<DirectFileSelection>({ uploadTokens: [], incomplete: false })
  const [confirming, setConfirming] = useState(false)
  const [queuedToken, setQueuedToken] = useState<string>()
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const readyToken = selection.uploadTokens[0]
  const finish = useEffectEvent(() => {
    onUploaded()
    onClose()
    void message.success('文件已归档')
  })

  useEffect(() => {
    if (!queuedToken) return
    const token = queuedToken
    let active = true
    let timer: ReturnType<typeof setTimeout>
    async function refresh() {
      try {
        const state = await getUploadStatus(request, token)
        if (!active) return
        if (state === 'ARCHIVED') {
          finish()
        } else if (state === 'ARCHIVE_FAILED') {
          setQueuedToken(undefined)
          setSelection({ uploadTokens: [], incomplete: false })
          setError('源文件无法归档，请重新上传。')
        } else if (state === 'QUEUED') {
          timer = setTimeout(() => void refresh(), 3000)
        } else {
          setError('文件的归档状态异常，请刷新状态。')
        }
      } catch (failure) {
        if (active) setError(upmsErrorText(failure))
      }
    }
    void refresh()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [queuedToken, request, revision])

  async function confirm() {
    if (confirming || queuedToken || !readyToken || selection.incomplete) return
    setConfirming(true)
    setError('')
    try {
      await confirmFileResource(request, readyToken)
      setQueuedToken(readyToken)
    } catch (failure) {
      setError(upmsErrorText(failure))
    } finally {
      setConfirming(false)
    }
  }

  return (
    <Modal open title="上传文件" okText="确认提交" confirmLoading={confirming}
      closable={!confirming} keyboard={!confirming} mask={{ closable: false }}
      cancelButtonProps={{ disabled: confirming }} cancelText={queuedToken ? '关闭' : '取消'}
      okButtonProps={{ disabled: !readyToken || selection.incomplete }}
      footer={queuedToken ? <Button onClick={onClose}>关闭</Button> : undefined}
      onOk={() => void confirm()} onCancel={onClose}>
      <Flex vertical gap="small">
        {queuedToken
          ? <Alert type="info" showIcon title="待归档" description="归档完成后，文件会出现在文件资源列表中。" />
          : <DirectFilePicker maxFiles={1} disabled={confirming} onChange={setSelection} />}
        {error && <Alert type="error" showIcon title={error}
          action={queuedToken && <Button size="small" onClick={() => {
            setError('')
            setRevision((value) => value + 1)
          }}>刷新状态</Button>} />}
      </Flex>
    </Modal>
  )
}

function LegacyUploadDialog({ onUploaded, onClose }: UploadResult) {
  const request = useUpms()
  const { message } = App.useApp()

  async function upload({ files }: LegacyFields) {
    const file = files[0]?.originFileObj
    if (!file) throw new Error('请选择要上传的文件。')
    const body = new FormData()
    body.append('file', file)
    await request('/files', body)
    onUploaded()
    void message.success('文件已上传')
  }

  return (
    <UpmsFormDialog<LegacyFields> title="上传文件" okText="上传" onSave={upload} onClose={onClose}>
      <Form.Item name="files" label="文件" extra="上传的文件归当前登录账号所有。" valuePropName="fileList"
        getValueFromEvent={({ fileList }: { fileList: UploadFile[] }) => fileList}
        rules={[{ required: true, type: 'array', min: 1, message: '请选择要上传的文件' }]}>
        <Upload beforeUpload={() => false} maxCount={1}>
          <Button>选择文件</Button>
        </Upload>
      </Form.Item>
    </UpmsFormDialog>
  )
}

export default function FileUploadDialog(props: UploadResult) {
  const { data, error, loading, reload } = useUpmsData<{ direct: boolean }>('/files/upload-mode', undefined, 'GET')
  if (!loading && !error && typeof data?.direct === 'boolean') {
    return data.direct ? <DirectUploadDialog {...props} /> : <LegacyUploadDialog {...props} />
  }
  return (
    <Modal open title="上传文件" loading={loading} footer={null} onCancel={props.onClose}>
      {!loading && <Alert type="error" showIcon title={error || '无法确认文件上传方式。'}
        action={<Button size="small" onClick={reload}>重试</Button>} />}
    </Modal>
  )
}
