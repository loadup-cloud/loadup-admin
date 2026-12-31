# 导入导出边界

[接入说明](README.md) · [管理端架构](../../ARCHITECTURE.md)

任务接口使用 /api/transfer-tasks。按服务端配置决定是否允许直传。File 提供选择器、资源类型与下载 Hook。导入等待源文件归档，下载前先解析结果文件 ID。宿主注入所有者选择器，只有超管可按 ownerId 过滤。

本包仅依赖 Core 和 File 的公开接口。会话、菜单守卫、租户头和请求失败处理由 Core 提供。宿主负责装配，后端校验实际权限与数据范围。共享构建配置见 [Vite](../../tooling/vite.library.ts) 和 [TypeScript](../../tooling/tsconfig.library.json)。
