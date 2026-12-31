# @loadup-cloud/admin-system

[返回 LoadUp Admin](../../README.md) · [架构与权限](ARCHITECTURE.md) · [公开入口](src/index.ts)

基础系统包提供登录、密码重置、账号安全、用户、角色、部门、权限和审计。宿主同时声明 `@loadup-cloud/admin-core` 与 `@loadup-cloud/admin-system` 的 `workspace:*` 依赖，提供同一份 Core、React、React DOM、React Router DOM 和 Ant Design。版本范围见 [package.json](package.json)。

## 接入

下面的片段演示如何把 System 接到已有宿主。宿主的 modules 需提供首页和其他业务模块，不能重复注册 System 的四个 ID。完整应用按 [原有顺序](../../../loadup-boot/loadup-boot-admin-ui/src/modules.ts) 插入各模块。

```ts
import { createAdminRouter, type AdminModule, type AdminProfile } from '@loadup-cloud/admin-core'
import { createSystemModules, loadSystemMenu, systemErrorMessages } from '@loadup-cloud/admin-system'

export function createRouter(
  host: Omit<AdminProfile, 'loadMenu'>,
  modules: AdminModule[],
  passwordResetEnabled: boolean,
) {
  const { auth, audit, upms, users } = createSystemModules({ passwordResetEnabled })
  return createAdminRouter([auth, audit, upms, users, ...modules], {
    ...host,
    loadMenu: loadSystemMenu,
    http: {
      ...host.http,
      errorMessages: { ...systemErrorMessages, ...host.http.errorMessages },
    },
  })
}
```

宿主读取 `VITE_LOADUP_PASSWORD_RESET`，仅字符串 `false` 关闭匿名重置。关闭后登录页隐藏链接，直达重置页跳回登录。登录用户的账号安全页仍可修改密码。部署代码和顶栏扩展由 [宿主配置](../../../loadup-boot/loadup-boot-admin-ui/src/profile.ts) 提供。

`UpmsUserSelect` 支持单选与多选。单选允许按 ID 查询，多选通过 `mode="multiple"` 和 `maxCount` 控制收件人数。组件使用 Core 的登录会话和请求上下文，应在应用壳内渲染。

## 本地开发

仓库根执行 `pnpm install --frozen-lockfile` ，在产品前端目录执行 `pnpm dev`。单独生成库使用 `pnpm --filter @loadup-cloud/admin-system run build`，ESM 入口、懒加载分块和类型声明输出至本包 dist。工作区使用 loadup-source 解析本地源码，独立制品消费者使用默认 import 与 types 入口。
