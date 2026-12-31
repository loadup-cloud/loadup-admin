# 个人收件箱 · @loadup-cloud/admin-inbox

[管理端](../../README.md) · [架构](ARCHITECTURE.md) · [公开入口](src/index.ts)

列表、已读、全部已读、归档、未读数。宿主合并 `inboxErrorMessages`，把 NotificationUnreadProvider 和 NotificationBell 分别注册为 SessionProvider、HeaderAction。

宿主按 [普通版入口](../../../loadup-boot/loadup-boot-admin-ui/src/modules.ts) 的原位置登记模块。页面路径为 `/notifications`，访问条件为登录用户。

```ts
import { createInboxRoutes } from '@loadup-cloud/admin-inbox'

export const moduleEntry = { id: 'notifications', routes: createInboxRoutes() }
```

工作区使用 `workspace:*`，宿主同时安装 Core。仓库根执行 `pnpm --filter @loadup-cloud/admin-inbox run build` 可生成本包 ESM 与类型声明。开发模式直接解析本地源码。
