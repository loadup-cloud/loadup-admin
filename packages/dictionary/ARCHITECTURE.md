# 数据字典边界

[接入说明](README.md) · [管理端架构](../../ARCHITECTURE.md)

使用 /api/dictionaries 管理类型和条目。保留关键词、状态筛选和空字典删除限制。权限由路由的 requiresSuperAdmin 和后端共同检查。

本包仅依赖 Core 的公开接口。会话、菜单守卫、租户头和请求失败处理由 Core 提供。宿主负责装配，后端校验实际权限与数据范围。共享构建配置见 [Vite](../../tooling/vite.library.ts) 和 [TypeScript](../../tooling/tsconfig.library.json)。
