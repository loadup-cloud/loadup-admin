import { Alert, Button, Card, Descriptions, Form, Input, InputNumber, Popconfirm, QRCode, Space, Table, Tabs, Tag, Typography } from 'antd'
import { useRef, useState } from 'react'
import { requestPage, upmsErrorText, useUpms } from '../../utils/useUpms'

type Merchant = { id: string; merchantCode: string; name: string; shortName?: string; logoUrl?: string; type: string; industry: string; country: string; rowVersion: number }
type Configuration = { values: Record<string, { value: string }>; origins: Record<string, { layer: string; sourceCode: string; sourceVersion: number }> }
type Contract = { id: string; productId: string; merchantId: string; planVersionId: string; revision: number; activeRevision: number; generation: number; status: string; snapshotHash: string; items: Record<string, { configuration: Configuration }> }
type Catalog = { id: string; productId?: string; kind: string; code: string; version: number; rowVersion: number; status: string; definition: object }
type Terms = { productId: string; planVersionId: string; selectedItems?: string; values?: string }
const merchantApi = '/merchantmng/merchants/'
const contracts = '/merchantmng/product/merchant-contracts/'
const catalog = '/productmng/catalog/'
const pageSize = 10
type CheckoutOption = { brand: string; method: string; visible: boolean; priority: number; reason: string }
type CheckoutEnvironment = { label: string; choices: string[]; hidden: string[]; note: string }
type CheckoutView = { staticQrEnabled: boolean; themeCode: string; singleOptionAutoLaunch: boolean; channels: string[]; options: CheckoutOption[]; environments: CheckoutEnvironment[] }

function isCheckoutKey(key: string) {
  return key.startsWith('checkout.') || /^channel\.[A-Z0-9_]+\.(DIRECT|SERVICE_PROVIDER)\.[A-Z0-9_]+\.enabled$/.test(key)
}

function checkoutView(contract?: Contract): CheckoutView | undefined {
  const item = Object.values(contract?.items ?? {}).find(entry => entry.configuration.values['trade.amountModel'])
  if (!item) return undefined
  const values = item.configuration.values
  const read = (key: string) => values[key]?.value
  const flag = (key: string, fallback: boolean) => {
    const raw = read(key)
    return raw == null ? fallback : raw === 'true'
  }
  const channels = Object.entries(values)
    .filter(([key, entry]) => /^channel\.[A-Z0-9_]+\.(DIRECT|SERVICE_PROVIDER)\.[A-Z0-9_]+\.enabled$/.test(key) && entry.value === 'true')
    .map(([key]) => key.replace(/^channel\./, '').replace(/\.enabled$/, '').replace(/\.(DIRECT|SERVICE_PROVIDER)\./, ' · '))
    .sort()
  const hasCapability = (brand: string, method: string) => ['DIRECT', 'SERVICE_PROVIDER'].some(mode =>
    read(`channel.${brand}.${mode}.${method}.enabled`) === 'true')
  const options = ['ALIPAY', 'WECHAT'].flatMap(brand => ['H5', 'JSAPI'].map(method => {
    const prefix = `checkout.option.${brand}.${method}`
    const capability = hasCapability(brand, method)
    const configuredVisible = read(prefix + '.visible')
    const visible = configuredVisible == null ? true : configuredVisible === 'true'
    const rawPriority = read(prefix + '.priority')
    const priority = rawPriority == null ? 500 : Number(rawPriority)
    return {
      brand, method,
      visible: capability && visible,
      priority: Number.isFinite(priority) ? priority : 500,
      reason: !capability ? '未签约该渠道方式' : !visible ? '合约隐藏该托管方式' : '可展示',
    }
  }))
  const environment = (label: string, predicate: (option: CheckoutOption) => boolean, note: string): CheckoutEnvironment => {
    const relevant = options.filter(predicate)
    const visible = relevant.filter(option => option.visible)
      .sort((left, right) => left.priority - right.priority || left.brand.localeCompare(right.brand) || left.method.localeCompare(right.method))
    return {
      label,
      choices: visible.map(option => `${option.brand} ${option.method} · 优先级 ${option.priority}`),
      hidden: relevant.filter(option => !option.visible).map(option => `${option.brand} ${option.method}：${option.reason}`),
      note,
    }
  }
  return {
    staticQrEnabled: flag('checkout.staticQr.enabled', false),
    themeCode: read('checkout.themeCode') || 'DEFAULT',
    singleOptionAutoLaunch: flag('checkout.singleOptionAutoLaunch', false),
    channels,
    options,
    environments: [
      environment('微信 MicroMessenger', option => option.brand === 'WECHAT' && option.method === 'JSAPI', '仅微信 JSAPI；另须部署微信网页授权应用，缺少配置时隐藏'),
      environment('支付宝 AlipayClient', option => option.brand === 'ALIPAY' && option.method === 'H5', '仅已部署的支付宝 H5，不展示微信或未接入的 JSAPI'),
      environment('普通浏览器', option => option.method === 'H5', '仅合约允许且实际可执行的支付宝、微信 H5'),
    ],
  }
}

function CheckoutPreview({ contract }: { contract?: Contract }) {
  const view = checkoutView(contract)
  if (!view) return null
  return <Space direction="vertical" style={{ width: '100%' }}>
    <Typography.Title level={5}>收银台</Typography.Title>
    <Descriptions size="small" column={4} items={[
      { key: 'staticQr', label: '静态码开关', children: <Tag color={view.staticQrEnabled ? 'green' : undefined}>{view.staticQrEnabled ? '允许' : '关闭'}</Tag> },
      { key: 'theme', label: '主题', children: view.themeCode },
      { key: 'single', label: '单选行为', children: view.singleOptionAutoLaunch ? '唯一可执行选项时允许拉起' : '不自动拉起' },
      { key: 'channels', label: '可用渠道', children: view.channels.length ? view.channels.join('、') : '未签约可用渠道' },
    ]} />
    <Table size="small" pagination={false} rowKey={row => row.brand + row.method} dataSource={view.options} columns={[
      { title: '渠道', dataIndex: 'brand' }, { title: '方式', dataIndex: 'method' },
      { title: '托管可见性', render: (_, row) => <Tag color={row.visible ? 'green' : undefined}>{row.visible ? '展示' : '隐藏'}</Tag> },
      { title: '优先级', dataIndex: 'priority' }, { title: '说明', dataIndex: 'reason' },
    ]} />
    <Typography.Text strong>环境过滤预览</Typography.Text>
    <Table size="small" pagination={false} rowKey="label" dataSource={view.environments} columns={[
      { title: '环境', dataIndex: 'label' },
      { title: '可展示方式', render: (_, row) => row.choices.length ? <Space wrap size={4}>{row.choices.map(choice => <Tag key={choice} color="blue">{choice}</Tag>)}</Space> : '当前环境不可付' },
      { title: '隐藏原因', render: (_, row) => row.hidden.length ? row.hidden.join('；') : '无' },
      { title: '运行约束', dataIndex: 'note' },
    ]} />
    <Typography.Text type="secondary">预览仅按该版本生效值过滤，不签发支付会话；实际方式以首次准入冻结条款及实际执行能力为准。</Typography.Text>
  </Space>
}

type CheckoutDefinitionRow = { key: string; source: string; value: string; editable: string }

function checkoutDefinitionRows(item?: Catalog): CheckoutDefinitionRow[] {
  if (!item) return []
  const definition = item.definition as Record<string, unknown>
  const rows: CheckoutDefinitionRow[] = []
  const add = (key: unknown, source: string, value: unknown, editable?: unknown) => {
    if (typeof key !== 'string' || !isCheckoutKey(key)) return
    rows.push({
      key, source,
      value: typeof value === 'string' ? value : JSON.stringify(value ?? ''),
      editable: Array.isArray(editable) ? editable.join('、') : '—',
    })
  }
  if (Array.isArray(definition.parameters)) {
    for (const parameter of definition.parameters) {
      if (parameter && typeof parameter === 'object') {
        const entry = parameter as Record<string, unknown>
        add(entry.key, '参数定义', entry.defaultValue ?? '—', entry.editableLayers)
      }
    }
  }
  for (const section of ['values', 'merchantPolicies']) {
    const map = definition[section]
    if (map && typeof map === 'object' && !Array.isArray(map)) {
      for (const [key, value] of Object.entries(map)) add(key, section, value)
    }
  }
  return rows
}

function CheckoutDefinitionGroup({ item }: { item?: Catalog }) {
  const rows = checkoutDefinitionRows(item)
  return <Alert type="info" showIcon message="收银台参数分组" description={<Space direction="vertical" style={{ width: '100%' }}>
    <Typography.Text>可用键：`checkout.staticQr.enabled`、`checkout.singleOptionAutoLaunch`、`checkout.themeCode`（DEFAULT/COMPACT）、`checkout.option.&lt;BRAND&gt;.&lt;METHOD&gt;.visible|priority`、`channel.&lt;BRAND&gt;.&lt;MODE&gt;.&lt;METHOD&gt;.enabled`。下层只能在 `editableLayers` 授权范围内收窄，禁止重新打开上层关闭的静态码或托管可见性。</Typography.Text>
    {rows.length > 0 && <Table size="small" pagination={false} rowKey={row => row.source + row.key} dataSource={rows} columns={[
      { title: '收银台参数', dataIndex: 'key' }, { title: '来源', dataIndex: 'source' },
      { title: '值', dataIndex: 'value' }, { title: '可编辑层', dataIndex: 'editable' },
    ]} />}
  </Space>} />
}

function fields(contract?: Contract) {
  const result = new Map<string, { value: string; origin: string }>()
  for (const [item, { configuration }] of Object.entries(contract?.items ?? {})) {
    for (const [key, value] of Object.entries(configuration.values)) {
      const source = configuration.origins[key]
      result.set(item + ' / ' + key, { value: value.value, origin: source ? [source.layer, source.sourceCode, source.sourceVersion].join(' · ') : '—' })
    }
  }
  return result
}

function Comparison({ current, target }: { current?: Contract; target: Contract }) {
  const left = fields(current), right = fields(target)
  const rows = Array.from(new Set([...left.keys(), ...right.keys()])).sort().map(key => ({
    key, before: left.get(key)?.value, after: right.get(key)?.value, from: left.get(key)?.origin, to: right.get(key)?.origin,
  }))
  return <Table size="small" dataSource={rows} scroll={{ x: 820 }} columns={[
    { title: '条款', dataIndex: 'key' }, { title: '生效值', dataIndex: 'before' }, { title: '原来源', dataIndex: 'from' },
    { title: '所选值', render: (_, row) => row.before !== row.after ? <Tag color="blue">{row.after ?? '移除'}</Tag> : row.after },
    { title: '所选来源', dataIndex: 'to' },
  ]} />
}

export default function ContractPage() {
  const request = useUpms()
  const [merchant, setMerchant] = useState<Merchant>()
  const [url, setUrl] = useState('')
  const [active, setActive] = useState<Contract>()
  const [target, setTarget] = useState<Contract>()
  const [rows, setRows] = useState<Contract[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [version, setVersion] = useState<Catalog>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [brand] = Form.useForm()
  const [terms] = Form.useForm<Terms>()
  const [definition] = Form.useForm()
  const keys = useRef(new Map<string, string>())
  const running = useRef(false)
  function keyFor(body: object) {
    const ref = JSON.stringify(body)
    if (!keys.current.has(ref)) keys.current.set(ref, crypto.randomUUID())
    return keys.current.get(ref)!
  }
  async function run(operation: () => Promise<void>) {
    if (running.current) return
    running.current = true
    setError(''); setNotice(''); setLoading(true)
    try { await operation() } catch (e) { setError(upmsErrorText(e)) }
    finally { running.current = false; setLoading(false) }
  }
  async function post<T>(path: string, body: object) {
    const { data } = await request<T>(path, body)
    if (data == null) throw new Error('未返回业务数据')
    return data
  }
  async function list(id: string, number = 1, head?: Contract) {
    const filter = head ? { contractId: head.id } : { merchantId: id }
    const result = await requestPage<Contract>(request, contracts + (head ? 'history' : 'page'), { ...filter, page: number, size: pageSize })
    setPage(number); setRows(result.data); setTotal(result.total); setActive(head); setTarget(undefined)
    terms.resetFields()
    if (head) terms.setFieldsValue({ productId: head.productId, planVersionId: head.planVersionId })
  }
  async function load(id: string) {
    setMerchant(undefined); setUrl(''); setActive(undefined); setRows([]); setTarget(undefined)
    const item = await post<Merchant>(merchantApi + 'detail', { id })
    setMerchant(item); brand.setFieldsValue({ name: item.name, shortName: item.shortName, logoUrl: item.logoUrl })
    await list(item.id)
  }
  async function saveBrand() {
    if (!merchant) return
    const { id, merchantCode, country, type, industry, rowVersion } = merchant
    const values = await brand.validateFields()
    setMerchant(await post<Merchant>(merchantApi + 'update', { id, merchantCode, type, industry, country, expectedRowVersion: rowVersion, ...values }))
    setNotice('商户主档已更新')
  }
  async function sign(preview: boolean) {
    if (!merchant) return
    const values = await terms.validateFields()
    const payload = { merchantId: merchant.id, productId: values.productId, planVersionId: values.planVersionId,
      selectedItems: values.selectedItems?.split(',').map(s => s.trim()).filter(Boolean) ?? [], values: JSON.parse(values.values || '{}') }
    const body = { ...payload, requestKey: keyFor({ payload, generation: active?.generation }) }
    if (preview) { setTarget(await post<Contract>(contracts + 'preview', body)); return }
    const result = active
      ? await post<Contract>(contracts + 'append', { contractId: active.id, expectedGeneration: active.generation, baseRevision: active.activeRevision, terms: body })
      : await post<Contract>(contracts + 'sign', body)
    await open(result.id)
    setTarget(result); setNotice('已保存版本，请确认额度发布成功后启用。')
  }
  async function open(id: string) {
    const head = await post<Contract>(contracts + 'detail', { id })
    await list(head.merchantId, 1, head)
  }
  async function activate(row: Contract) {
    if (!active) return
    const body = { contractId: active.id, expectedGeneration: active.generation, expectedActiveRevision: active.activeRevision, targetRevision: row.revision }
    await post(contracts + 'activate', { ...body, requestKey: keyFor(body) })
    await open(active.id); setNotice('新版本已启用，已创订单保持原条款。')
  }
  function showCatalog(item: Catalog) {
    setVersion(item)
    definition.setFieldsValue({ code: item.code, version: item.version, kind: item.kind, definition: JSON.stringify(item.definition, null, 2) })
  }
  const editor = <Space direction="vertical" style={{ width: '100%' }}>
    <Input.Search placeholder="目录版本 ID" enterButton="读取版本" onSearch={id => run(async () => showCatalog(await post<Catalog>(catalog + 'detail', { id })))} />
    {version && <Descriptions column={1} items={[{ key: 'version', label: '目录版本 ID', children: version.id }, { key: 'product', label: '稳定产品 ID', children: version.productId }, { key: 'status', label: '状态', children: version.status }]} />}
    <CheckoutDefinitionGroup item={version} />
    <Form form={definition} layout="vertical" initialValues={{ kind: 'PRODUCT', version: 1 }}>
      <Space wrap>
        <Form.Item name="kind" label="类型" rules={[{ required: true }]}><Input /></Form.Item>
        <Form.Item name="code" label="业务编码" rules={[{ required: true }]}><Input /></Form.Item>
        <Form.Item name="version" label="版本" rules={[{ required: true }]}><InputNumber min={1} precision={0} /></Form.Item>
      </Space>
      <Form.Item name="definition" label="目录定义 JSON（PRODUCT、BUNDLE 或 SALES_PLAN）" rules={[{ required: true }]}><Input.TextArea rows={12} /></Form.Item>
      <Space wrap>
        <Button onClick={() => run(async () => {
          const data = await definition.validateFields()
          showCatalog(await post<Catalog>(catalog + 'save', { ...data, definition: JSON.parse(data.definition) }))
        })}>创建新版本草稿</Button>
        <Popconfirm title="发布已保存的目录版本？" onConfirm={() => run(async () => {
          if (version) showCatalog(await post<Catalog>(catalog + 'publish', { id: version.id, expectedRowVersion: version.rowVersion }))
        })}><Button disabled={version?.status !== 'DRAFT'}>发布已保存版本</Button></Popconfirm>
      </Space>
    </Form>
  </Space>
  const detail = <Space direction="vertical" style={{ width: '100%' }}>
    <Input.Search placeholder="商户 ID" enterButton="查询商户" onSearch={id => run(() => load(id.trim()))} />
    {merchant && <>
      <Typography.Text copyable>{merchant.id}</Typography.Text>
      <Form form={brand} layout="inline">
        <Form.Item name="name" label="名称" rules={[{ required: true }]}><Input /></Form.Item>
        <Form.Item name="shortName" label="简称"><Input /></Form.Item>
        <Form.Item name="logoUrl" label="Logo" rules={[{ pattern: /^https:\/\//, message: '请输入 HTTPS 地址' }]}><Input allowClear /></Form.Item>
        <Button onClick={() => run(saveBrand)}>保存主档</Button>
        <Button onClick={() => run(async () => setUrl(await post<string>(merchantApi + 'collection-url', { id: merchant.id })))}>显示静态码</Button>
      </Form>
      {url && <Space><QRCode value={url} /><Typography.Text copyable>{url}</Typography.Text></Space>}
      {active && <Space><Button onClick={() => run(() => list(merchant.id))}>返回合约列表</Button>当前生效 v{active.activeRevision} · {active.status}</Space>}
      <Table rowKey={row => row.id + '-' + row.revision} dataSource={rows} pagination={{ current: page, pageSize, total, showSizeChanger: false, onChange: number => run(() => list(merchant.id, number, active)) }} columns={[
        { title: '产品 ID', dataIndex: 'productId' }, { title: '计划版本 ID', dataIndex: 'planVersionId' },
        { title: '版本', render: (_, row) => <Tag color={row.activeRevision === row.revision ? 'green' : undefined}>v{row.revision}</Tag> },
        { title: '操作', render: (_, row) => active ? <Space wrap>
          <Button onClick={() => setTarget(row)}>对比条款</Button>
          {row.revision >= active.activeRevision && <Button onClick={() => run(async () => {
            const result = await post<{ state: string }>('/productmng/limit-publications/publish', { payeeMerchantId: row.merchantId, productId: row.productId, expectedContractId: row.id, expectedRevision: row.revision, expectedSnapshotHash: row.snapshotHash })
            setNotice('额度发布状态 ' + result.state)
          })}>发布额度</Button>}
          {row.revision > active.activeRevision && <Popconfirm title="启用该版本？只影响新订单。" onConfirm={() => run(() => activate(row))}><Button>启用</Button></Popconfirm>}
        </Space> : <Button onClick={() => run(() => open(row.id))}>版本历史</Button> },
      ]} />
      <Typography.Title level={5}>{active ? '追加版本' : '首次签约'}</Typography.Title>
      <Form form={terms} layout="vertical" onValuesChange={() => setTarget(undefined)}>
        <Space wrap>
          <Form.Item name="productId" label="稳定产品 ID" rules={[{ required: true }]}><Input disabled={!!active} /></Form.Item>
          <Form.Item name="planVersionId" label="销售计划版本 ID" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="selectedItems" label="可选项（逗号分隔）"><Input /></Form.Item>
        </Space>
        <Form.Item name="values" label="商户覆盖值 JSON（按合约项分组，仅允许已授权字段）"><Input.TextArea rows={3} placeholder='{"test.checkout":{"checkout.themeCode":"COMPACT"}}' /></Form.Item>
        <Space><Button onClick={() => run(() => sign(true))}>预览条款</Button><Popconfirm title="确认签署并保存快照？" onConfirm={() => run(() => sign(false))}><Button type="primary">{active ? '追加版本' : '签约'}</Button></Popconfirm></Space>
      </Form>
      {target && <Comparison current={active} target={target} />}
      <CheckoutPreview contract={target ?? active} />
    </>}
  </Space>
  return <Card title="收单合约" loading={false}>
    {error && <Alert type="error" message={error} />}
    {notice && <Alert type="success" message={notice} />}
    <fieldset disabled={loading} style={{ border: 0, padding: 0, minWidth: 0 }}>
      <Tabs items={[{ key: 'merchant', label: '商户与合约', children: detail }, { key: 'catalog', label: '产品目录', children: editor }]} />
    </fieldset>
  </Card>
}
