# Boot 管理端模块

[管理端](../../README.md) · [边界](ARCHITECTURE.md)

在 loadup-admin 根目录执行 `pnpm dev` 启动普通版。[入口](src/main.tsx) 读取本目录的模块清单与产品配置。

- [设备领用](src/modules/device-request/device-request.router.tsx) 注册 /forms/device-request，使用 ASSET 实例与 Form 的公开组件。需要有效菜单和后端业务权限。
- [通知管理扩展](src/modules/notification-admin/index.ts) 提供服务编码、系统发送配置、投递记录、发布通知四项超管操作。将 notificationAdminErrorMessages 合并到宿主 HTTP 错误文案，配置 Inbox 的未读状态 Provider 与铃铛。

```ts
import { createInboxRoutes } from '@loadup-cloud/admin-inbox'
import { notificationAdminActions } from './src/modules/notification-admin'

export const notifications = createInboxRoutes(notificationAdminActions)
```

只使用个人收件箱时调用 `createInboxRoutes()`，不要导入上述管理扩展或其错误文案。
