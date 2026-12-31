# 导入导出 · @loadup-cloud/admin-transfer

[管理端](../../README.md) · [架构](ARCHITECTURE.md) · [公开入口](src/index.ts)

任务提交、查询、审核、重试和结果下载。合并 `transferErrorMessages`，工作台仅在已授权 /transfer 时挂载 RecentTransferTasks。

宿主按 [普通版入口](../../../loadup-boot/loadup-boot-admin-ui/src/modules.ts) 的原位置登记模块。页面路径为 `/transfer`，访问条件为有效菜单。

```ts
import { createTransferRoutes } from '@loadup-cloud/admin-transfer'
import { createElement } from 'react'
import { UpmsUserSelect } from '@loadup-cloud/admin-system'

const renderOwnerFilter = () => createElement(UpmsUserSelect, {
  label: '所有者', placeholder: '搜索账号、昵称或输入所有者 ID',
})

export const moduleEntry = { id: 'transfer', routes: createTransferRoutes(renderOwnerFilter) }
```

工作区使用 `workspace:*`，宿主同时安装 Core 和 File。仓库根执行 `pnpm --filter @loadup-cloud/admin-transfer run build` 可生成本包 ESM 与类型声明。开发模式直接解析本地源码。
