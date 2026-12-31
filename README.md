# LoadUp Admin 公共包

本仓库维护 [Core](packages/core/README.md)、[System](packages/system/README.md) 和六个可选业务包。产品入口、环境配置和静态站点构建分别由 [Boot](../loadup-boot/loadup-boot-admin-ui/README.md) 和 [Pay](../loadup-pay/loadup-pay-admin/loadup-pay-admin-ui/README.md) 管理。

## 开发与构建

使用 package.json 指定的 Node.js 和 pnpm 版本，在本目录执行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm run lint
pnpm run build
```

构建按依赖顺序输出到各包的 dist。开发联调只需安装依赖，然后在产品前端执行 `pnpm dev`。宿主通过 link: 引用包目录，Vite 和 TypeScript 通过 loadup-source 加载源码。详见 [架构](ARCHITECTURE.md)。

## 公共框架、基础系统与宿主

[入口](../loadup-boot/loadup-boot-admin-ui/src/main.tsx) 引入 `@loadup-cloud/admin-core/styles.css`，通过 `createAdminRouter(modules, profile)` 装配应用。[模块清单](../loadup-boot/loadup-boot-admin-ui/src/modules.ts) 负责页面注册，[宿主配置](../loadup-boot/loadup-boot-admin-ui/src/profile.ts) 提供菜单查询、部署代码、错误文案、通知组件和首页地址。只从包根导入组件与类型。[System](packages/system/README.md) 提供认证、账号安全、用户、角色、部门、权限和审计。开发服务器直接读取各包的工作区源码。

### 可选能力

| 能力 | 包名 | 页面 | 前端访问条件 | 工作区依赖 |
|---|---|---|---|---|
| [数据字典](packages/dictionary/README.md) | `@loadup-cloud/admin-dictionary` | `/dictionaries` | 仅超级管理员 | Core |
| [文件资源](packages/file/README.md) | `@loadup-cloud/admin-file` | `/files` | 有效菜单 | Core |
| [表单设计与实例](packages/form/README.md) | `@loadup-cloud/admin-form` | `/forms/design` | 有效菜单及命名空间权限 | Core 和 File |
| [审批管理](packages/approval/README.md) | `@loadup-cloud/admin-approval` | `/approval` | 有效菜单及应用权限 | Core |
| [个人收件箱](packages/inbox/README.md) | `@loadup-cloud/admin-inbox` | `/notifications` | 登录用户 | Core |
| [导入导出](packages/transfer/README.md) | `@loadup-cloud/admin-transfer` | `/transfer` | 有效菜单 | Core 和 File |

[Boot 模块](../loadup-boot/loadup-boot-admin-ui/README.md) 提供设备领用示例和通知管理扩展。普通版不注册支付页面。只要收件箱的宿主使用 `createInboxRoutes()`，无需导入 Boot 扩展。

## 许可证与致谢

MIT © [Yujian Xue](https://yujay.dev)。

界面使用 [Ant Design](https://ant.design/)、[React Router](https://reactrouter.com/)、[Vite](https://vite.dev/) 和 [Zustand](https://github.com/pmndrs/zustand)。
