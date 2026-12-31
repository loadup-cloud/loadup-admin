# 文件资源 · @loadup-cloud/admin-file

[管理端](../../README.md) · [架构](ARCHITECTURE.md) · [公开入口](src/index.ts)

列表、引用、删除、直传和下载。宿主合并 `fileErrorMessages`。

宿主按 [普通版入口](../../../loadup-boot/loadup-boot-admin-ui/src/modules.ts) 的原位置登记模块。页面路径为 `/files`，访问条件为有效菜单。

```ts
import { createFilesRoutes } from '@loadup-cloud/admin-file'
import { createElement } from 'react'
import { UpmsUserSelect } from '@loadup-cloud/admin-system'

const renderOwnerFilter = () => createElement(UpmsUserSelect, {
  label: '所有者', placeholder: '搜索账号、昵称或输入所有者 ID',
})

export const moduleEntry = { id: 'files', routes: createFilesRoutes(renderOwnerFilter) }
```

工作区使用 `workspace:*`，宿主同时安装 Core。仓库根执行 `pnpm --filter @loadup-cloud/admin-file run build` 可生成本包 ESM 与类型声明。开发模式直接解析本地源码。
