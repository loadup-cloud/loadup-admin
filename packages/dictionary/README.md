# 数据字典 · @loadup-cloud/admin-dictionary

[管理端](../../README.md) · [架构](ARCHITECTURE.md) · [公开入口](src/index.ts)

类型、字典项和自定义分页。宿主合并 `dictionaryErrorMessages`。

宿主按 [普通版入口](../../../loadup-boot/loadup-boot-admin-ui/src/modules.ts) 的原位置登记模块。页面路径为 `/dictionaries`，访问条件为仅超级管理员。

```ts
import { dictionaryRoutes } from '@loadup-cloud/admin-dictionary'

export const moduleEntry = { id: 'dictionaries', routes: dictionaryRoutes }
```

工作区使用 `workspace:*`，宿主同时安装 Core。仓库根执行 `pnpm --filter @loadup-cloud/admin-dictionary run build` 可生成本包 ESM 与类型声明。开发模式直接解析本地源码。
