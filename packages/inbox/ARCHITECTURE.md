# 个人收件箱边界

[接入说明](README.md) · [管理端架构](../../ARCHITECTURE.md)

只调用 /api/inbox。未读状态按用户重建，通知页、铃铛和 RecentNotifications 共享同一个上下文。createInboxRoutes() 默认不提供管理操作。宿主可传入 InboxAdminAction 数组。超管才渲染操作及选中的 Dialog，发布成功刷新首页数据和未读数。管理接口和弹窗均由宿主提供。

本包仅依赖 Core 的公开接口。会话、菜单守卫、租户头和请求失败处理由 Core 提供。宿主负责装配，后端校验实际权限与数据范围。共享构建配置见 [Vite](../../tooling/vite.library.ts) 和 [TypeScript](../../tooling/tsconfig.library.json)。
