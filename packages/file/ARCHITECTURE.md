# 文件资源边界

[接入说明](README.md) · [管理端架构](../../ARCHITECTURE.md)

DirectFilePicker 上报 uploadTokens 和 incomplete，调用方在业务提交时绑定上传令牌。预签名上传只使用授权地址及授权头，同源请求由 Core 处理。getUploadStatus 查询归档状态，useFileDownload 获取文件。宿主注入所有者选择器，普通用户不显示所有者搜索，也不发送 ownerId。

本包仅依赖 Core 的公开接口。会话、菜单守卫、租户头和请求失败处理由 Core 提供。宿主负责装配，后端校验实际权限与数据范围。共享构建配置见 [Vite](../../tooling/vite.library.ts) 和 [TypeScript](../../tooling/tsconfig.library.json)。
