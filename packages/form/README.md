# 表单设计与实例 · @loadup-cloud/admin-form

[管理端](../../README.md) · [架构](ARCHITECTURE.md) · [公开入口](src/index.ts)

命名空间来自当前会话的 form:*:design，发布还需 form:*:publish。默认命名空间不可用时回退到授权列表首项。

宿主按 [普通版入口](../../../loadup-boot/loadup-boot-admin-ui/src/modules.ts) 的原位置登记模块。页面路径为 `/forms/design`，访问条件为有效菜单及命名空间权限。

```ts
import { createFormDesignRoutes } from '@loadup-cloud/admin-form'

const initialNamespace = 'ASSET'

export const moduleEntry = { id: 'form-design', routes: createFormDesignRoutes(initialNamespace) }
```

工作区使用 `workspace:*`，宿主同时安装 Core 和 File。仓库根执行 `pnpm --filter @loadup-cloud/admin-form run build` 可生成本包 ESM 与类型声明。开发模式直接解析本地源码。
