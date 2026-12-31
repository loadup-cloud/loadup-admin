# 表单设计与实例边界

[接入说明](README.md) · [管理端架构](../../ARCHITECTURE.md)

设计器按需加载，实例编辑器独立导出。FormInstanceEditor 依赖 File 的选择器、归档状态、资源类型和下载 Hook。实例规则取自发布快照。宿主传入业务命名空间与实例数据，自行管理业务页面、深链和菜单。

本包仅依赖 Core 和 File 的公开接口。会话、菜单守卫、租户头和请求失败处理由 Core 提供。宿主负责装配，后端校验实际权限与数据范围。共享构建配置见 [Vite](../../tooling/vite.library.ts) 和 [TypeScript](../../tooling/tsconfig.library.json)。
