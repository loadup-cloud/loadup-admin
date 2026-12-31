# LoadUp Admin

在 LoadUp 工作区内先读[共享约定](../AGENTS.md)。页面、请求和会话按[管理端架构](ARCHITECTURE.md)验收。

- React、TypeScript、Ant Design，Node 与 pnpm 版本以 package.json 为准。安装用 `pnpm install --frozen-lockfile`，检查入口为 `pnpm run lint` 和 `git diff --check`，构建入口为 `pnpm run build`。
- 路由改动核对 UPMS 有效角色菜单、直接访问和重新登录后的授权。无权限时不能仅靠隐藏菜单保护数据。涉及页面交互时在 Boot 或 Pay 前端目录用 `pnpm run dev` 对应路径核对。
- 请求适配器统一传 X-Tenant-Code，令牌留在当前标签页 sessionStorage，后端负责校验与所有者过滤。列表消费顶层 data 和 pageInfo，核对空页、翻页及 HTTP 200 业务失败。
