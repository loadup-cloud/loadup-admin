import { Checkbox, Col, Flex, Form, Input, Row, Select, TreeSelect, type InputProps } from 'antd'
import UpmsFormDialog from '../../components/common/UpmsFormDialog'
import { roleAssignmentBlockReason, type UpmsUser } from '../../utils/upms'
import { enabledOptions, type Department, type Role } from '../../utils/upmsModels'
import { useUpms } from '../../utils/useUpms'

type UserDetail = UpmsUser & {
  deptId?: string | null
  realName?: string | null
  remark?: string | null
}

export type UserEditorData = {
  user?: UserDetail
  departments: Department[]
  roles: Role[]
}

type UserFields = {
  username: string
  password: string
  nickname: string
  deptId: string
  roleIds?: string[]
  status: number
  realName?: string
  email?: string
  mobile?: string
  remark?: string
}

type SensitiveInputProps = Omit<InputProps, 'value' | 'onChange'> & {
  clearLabel?: string
  value?: string
  onChange?: (value?: string) => void
}

function SensitiveInput({ clearLabel, value, onChange, ...props }: SensitiveInputProps) {
  // Only the explicit checkbox emits an empty string. Erasing typed text keeps the stored value.
  const clearing = value === ''
  return (
    <Flex vertical gap={4}>
      <Input {...props} value={value ?? ''} disabled={clearing}
        placeholder={clearing ? '保存后清空' : props.placeholder}
        onChange={(event) => onChange?.(event.target.value || undefined)} />
      {clearLabel && (
        <Checkbox checked={clearing} disabled={Boolean(value?.trim())}
          onChange={(event) => onChange?.(event.target.checked ? '' : undefined)}>
          {clearLabel}
        </Checkbox>
      )}
    </Flex>
  )
}

function profileValue(value?: string) {
  return value === '' ? '' : value?.trim() || undefined
}

type DepartmentOption = { value: string; title: string; disabled: boolean; children: DepartmentOption[] }

function departmentOptions(departments: Department[], enabled: Set<string>): DepartmentOption[] {
  return departments.map((department) => {
    const disabled = department.status !== 1
    if (!disabled) enabled.add(department.id)
    return {
      value: department.id,
      title: disabled ? `${department.deptName}（已停用）` : department.deptName,
      disabled,
      children: departmentOptions(department.children ?? [], enabled),
    }
  })
}

function flattenRoles(roles: Role[]): Role[] {
  return roles.flatMap((role) => [role, ...flattenRoles(role.children ?? [])])
}

export default function UserEditor({ data, onClose, onSaved }: {
  data: UserEditorData
  onClose: () => void
  onSaved: () => void
}) {
  const request = useUpms()
  const { user } = data
  const enabledDepartments = new Set<string>()
  const departments = departmentOptions(data.departments, enabledDepartments)
  const enabledRoles = flattenRoles(data.roles).filter(({ status }) => status === 1)
  const enabledRoleIds = new Set(enabledRoles.map(({ id }) => id))
  const currentRoles = user?.roles ?? []
  const currentRoleIds = new Set(currentRoles.map(({ id }) => id))
  const unavailableRoles = currentRoles.filter(({ id }) => !enabledRoleIds.has(id))
  const roles = [
    ...enabledRoles.map(({ id, roleName, roleCode }) => ({ value: id, label: `${roleName}（${roleCode}）` })),
    ...unavailableRoles.map(({ id, roleName, roleCode }) => ({ value: id, label: `${roleName || roleCode}（不可分配）` })),
  ]
  const temporarilyLocked = user?.status === 2
  const lockHint = temporarilyLocked ? '如需提前解除临时锁定，请在用户列表中选择“解锁”。'
    : user?.accountNonLocked === false ? '账号已手动锁定。修改启停状态不会解锁，请在用户列表中解锁。'
      : user && user.accountNonLocked !== true ? '无法确认锁定状态，暂不能新增角色。' : undefined
  const statusOptions = temporarilyLocked
    ? [{ label: '保持锁定', value: 2 }, ...enabledOptions.filter(({ value }) => value === 0)]
    : enabledOptions

  async function save(fields: UserFields) {
    const roleIds = fields.roleIds ?? []
    const rolesChanged = roleIds.length !== currentRoleIds.size || roleIds.some((id) => !currentRoleIds.has(id))
    const added = roleIds.filter((id) => !currentRoleIds.has(id))
    const blocked = roleAssignmentBlockReason(user, fields.status)
    if (added.length && blocked) {
      throw new Error(`${blocked}，请移除新增角色后再保存。`)
    }
    if (added.some((id) => !enabledRoleIds.has(id))) {
      throw new Error('只能新增已启用的角色。')
    }
    const profile = {
      nickname: fields.nickname.trim(),
      deptId: fields.deptId,
      realName: profileValue(fields.realName),
      email: profileValue(fields.email),
      mobile: profileValue(fields.mobile),
      remark: fields.remark?.trim(),
    }
    if (user) {
      await request('/upms/user/update', {
        ...profile,
        id: user.id,
        nickname: fields.nickname === user.nickname ? undefined : profile.nickname,
        deptId: fields.deptId === user.deptId ? undefined : fields.deptId,
        status: fields.status === user.status ? undefined : fields.status,
        roleIds: rolesChanged ? roleIds : undefined,
        expectedRoleIds: rolesChanged ? [...currentRoleIds] : undefined,
        remark: fields.remark === (user.remark ?? '') ? undefined : profile.remark,
      })
    } else {
      await request('/upms/user/create', {
        ...profile, username: fields.username, password: fields.password, status: fields.status, roleIds,
      })
    }
    onSaved()
  }

  const keepExisting = user ? '留空保留原值' : undefined
  return (
    <UpmsFormDialog<UserFields>
      title={user ? '编辑用户' : '新增用户'}
      initialValues={{
        username: user?.username,
        nickname: user?.nickname ?? undefined,
        deptId: user?.deptId ?? undefined,
        status: user?.status ?? 1,
        roleIds: [...currentRoleIds],
        remark: user?.remark ?? '',
      }}
      onSave={save}
      onClose={onClose}
    >
      <Row gutter={12}>
        <Col xs={24} sm={12}>
          <Form.Item name="username" label="用户名" rules={[{
            required: true, pattern: /^[a-zA-Z0-9_]{3,30}$/, message: '请输入 3 到 30 位字母、数字或下划线',
          }]}>
            <Input maxLength={30} disabled={Boolean(user)} autoComplete="off" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="nickname" label="昵称" rules={[{ required: true, whitespace: true, max: 50 }]}>
            <Input maxLength={50} />
          </Form.Item>
        </Col>
      </Row>
      {!user && (
        <Form.Item name="password" label="初始密码" rules={[{ required: true, whitespace: true }, {
          validator: (_, value?: string) => !value || (Array.from(value).length >= 8 && new TextEncoder().encode(value).length <= 72)
            ? Promise.resolve()
            : Promise.reject(new Error('请输入至少 8 个字符、UTF-8 编码不超过 72 字节的密码。')),
        }]}>
          <Input.Password autoComplete="new-password" />
        </Form.Item>
      )}
      <Row gutter={12}>
        <Col xs={24} sm={12}>
          <Form.Item name="deptId" label="所属部门" rules={[{ required: true }, {
            validator: (_, value?: string) => !value || enabledDepartments.has(value)
              ? Promise.resolve() : Promise.reject(new Error('请选择已启用的部门。')),
          }]}>
            <TreeSelect
              aria-label="所属部门"
              placeholder="请选择部门"
              showSearch={{ treeNodeFilterProp: 'title' }}
              treeData={departments}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="status" label="账号状态" rules={[{ required: true }]}
            extra={lockHint}>
            <Select options={statusOptions} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item noStyle shouldUpdate={(before, after) => before.status !== after.status}>
        {({ getFieldValue }) => {
          const blocked = roleAssignmentBlockReason(user, getFieldValue('status'))
          const hint = blocked ? `${blocked}，只能保留或移除已有角色。`
            : unavailableRoles.length ? '不可分配的已有角色可保留或移除。' : undefined
          return (
            <Form.Item name="roleIds" label="角色" extra={hint}>
              <Select aria-label="角色" mode="multiple" showSearch={{ optionFilterProp: 'label' }} allowClear
                options={blocked ? roles.filter(({ value }) => currentRoleIds.has(value)) : roles} />
            </Form.Item>
          )
        }}
      </Form.Item>
      <Form.Item name="realName" label="真实姓名" extra={user?.realName ? `当前：${user.realName}` : undefined}>
        <SensitiveInput maxLength={50} placeholder={keepExisting} clearLabel={user?.realName ? '清空真实姓名' : undefined} />
      </Form.Item>
      <Row gutter={12}>
        <Col xs={24} sm={12}>
          <Form.Item name="email" label="邮箱" extra={user?.email ? `当前：${user.email}` : undefined}
            rules={[{ type: 'email', transform: (value: string) => value?.trim() }]}>
            <SensitiveInput maxLength={100} placeholder={keepExisting} clearLabel={user?.email ? '清空邮箱' : undefined} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="mobile" label="手机号" extra={user?.mobile ? `当前：${user.mobile}` : undefined}
            rules={[{ pattern: /^1[3-9]\d{9}$/, transform: (value: string) => value?.trim(), message: '请输入有效的手机号' }]}>
            <SensitiveInput maxLength={11} placeholder={keepExisting} clearLabel={user?.mobile ? '清空手机号' : undefined} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name="remark" label="备注"><Input.TextArea rows={2} maxLength={500} /></Form.Item>
    </UpmsFormDialog>
  )
}
