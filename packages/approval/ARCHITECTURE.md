# 审批管理边界

[接入说明](README.md) · [管理端架构](../../ARCHITECTURE.md)

通过 /api/v1/approval/{app} 访问审批服务。保留 app、instance 深链，未授权的应用不展示实例。模板修改使用 If-Match 控制版本冲突。审批目录查询与模板独立，不依赖表单设计器。

本包仅依赖 Core 的公开接口。会话、菜单守卫、租户头和请求失败处理由 Core 提供。宿主负责装配，后端校验实际权限与数据范围。共享构建配置见 [Vite](../../tooling/vite.library.ts) 和 [TypeScript](../../tooling/tsconfig.library.json)。
