# 审批管理 · @loadup-cloud/admin-approval

[管理端](../../README.md) · [架构](ARCHITECTURE.md) · [公开入口](src/index.ts)

模板、发起、待办、实例和审批操作。应用与操作集合由当前会话的 approval 权限生成。

宿主按 [普通版入口](../../../loadup-boot/loadup-boot-admin-ui/src/modules.ts) 的原位置登记模块。页面路径为 `/approval`，访问条件为有效菜单及应用权限。

```ts
import { approvalRoutes } from '@loadup-cloud/admin-approval'

export const moduleEntry = { id: 'approval', routes: approvalRoutes }
```

工作区使用 `workspace:*`，宿主同时安装 Core。仓库根执行 `pnpm --filter @loadup-cloud/admin-approval run build` 可生成本包 ESM 与类型声明。开发模式直接解析本地源码。
