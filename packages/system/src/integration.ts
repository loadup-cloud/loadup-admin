import { isSuperAdmin, requestUpms, type Session } from '@loadup-cloud/admin-core'
import type { Permission } from './utils/upmsModels'

export async function loadSystemMenu(session: Session) {
  const endpoint = isSuperAdmin(session) ? '/tree' : '/user-menu'
  const { data } = await requestUpms<Permission[]>(session, `/upms/permission${endpoint}`)
  return data
}

export const systemErrorMessages = {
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
  DEPLOYMENT_CODE_REQUIRED: 'UPMS 要求提供部署代码。',
  DEPLOYMENT_CODE_INVALID: '部署代码格式不正确。',
  DEPLOYMENT_CODE_MISMATCH: '部署代码与当前 UPMS 实例不匹配。',
}
