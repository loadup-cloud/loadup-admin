# LoadUp Admin 接入手册

LoadUp Admin 是连接 UPMS 与 LoadUp 业务模块的管理端。页面、请求与会话边界见 [架构设计](ARCHITECTURE.md)。

## 公共框架、基础系统与宿主

[入口](apps/boot-admin/src/main.tsx) 引入 `@loadup-cloud/admin-core/styles.css`，通过 `createAdminRouter(modules, profile)` 装配应用。[模块清单](apps/boot-admin/src/modules.ts) 负责页面注册，[宿主配置](apps/boot-admin/src/profile.ts) 提供菜单查询、部署代码、错误文案、通知组件和首页地址。只从包根导入组件与类型。[System](packages/system/README.md) 提供认证、账号安全、用户、角色、部门、权限和审计。开发服务器直接读取各包的工作区源码。

### 可选能力

| 能力 | 包名 | 页面 | 前端访问条件 | 工作区依赖 |
|---|---|---|---|---|
| [数据字典](packages/dictionary/README.md) | `@loadup-cloud/admin-dictionary` | `/dictionaries` | 仅超级管理员 | Core |
| [文件资源](packages/file/README.md) | `@loadup-cloud/admin-file` | `/files` | 有效菜单 | Core |
| [表单设计与实例](packages/form/README.md) | `@loadup-cloud/admin-form` | `/forms/design` | 有效菜单及命名空间权限 | Core 和 File |
| [审批管理](packages/approval/README.md) | `@loadup-cloud/admin-approval` | `/approval` | 有效菜单及应用权限 | Core |
| [个人收件箱](packages/inbox/README.md) | `@loadup-cloud/admin-inbox` | `/notifications` | 登录用户 | Core |
| [导入导出](packages/transfer/README.md) | `@loadup-cloud/admin-transfer` | `/transfer` | 有效菜单 | Core 和 File |

[Boot 模块](apps/boot-admin/README.md) 提供设备领用示例和通知管理扩展。普通版不注册支付页面。只要收件箱的宿主使用 `createInboxRoutes()`，无需导入 Boot 扩展。

构建所有公共库可在根目录执行 `pnpm --filter './packages/*' --workspace-concurrency=2 run build`。输出位于各包的 dist 目录。工作区普通开发无需预先生成库产物。

## 角色菜单

侧栏将工作台、账号安全和站内通知归到「个人中心」。超级管理员可进入「系统管理」。业务页面由 UPMS 的有效角色菜单驱动。管理员可在「权限管理」创建无路径的分组，随后为其二级菜单填写 `/files`、`/transfer`、`/forms/design`、`/forms/device-request` 或 `/approval`，再在「角色管理」勾选页面权限。Boot 提供默认角色和菜单，详见 [Boot 接入手册](../loadup-boot/README.md#admin-菜单和角色)。

权限管理保存时仅在移动节点时提交上级权限。删除有子权限的节点会被拒绝。若页面提示上级缺失或层级循环，需核对权限数据，不能以空菜单判断权限已删除。

角色管理中，停用角色会保留已有权限和授权部门。停用期间可移除关联。若提示角色已变化，请刷新列表，重新核对后再提交。

保存角色授权后，用户重新登录即可更新菜单和令牌中的应用权限。

## 本地运行

普通版从仓库根目录启动，源码位于 apps/boot-admin。Pay 前端在同级 loadup-pay 仓库的 loadup-pay-admin/loadup-pay-admin-ui 独立启动。pnpm Workspace 已接入 [@loadup-cloud/admin-core](packages/core/README.md) 和 [@loadup-cloud/admin-system](packages/system/README.md)，应用依赖声明为 `workspace:*`。在仓库根运行命令，应用构建输出仍为 `dist/`。模板和模拟数据位于 `examples/`，不参与应用装配。

需要 Node.js 22.13+（22.x）或 24+，pnpm 版本由 [package.json](package.json) 固定。先启动 [LoadUp Boot](../loadup-boot/README.md) 或兼容的后端，再在本仓库执行。

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

打开 http://127.0.0.1:5173/，用现有的 UPMS 账号登录。开发服务器把 `/api` 转发到 `127.0.0.1:8080`，请求默认携带 `X-Tenant-Code: local`。可在 `.env.local` 配置 `LOADUP_API_TARGET` 和 `VITE_LOADUP_TENANT_CODE`。

## 已接入业务

登录后进入「工作台」(`/workbench`)。这里显示本人最近五条通知与未读数，拥有 /transfer 菜单授权时还显示最近五条导入导出任务。支持查看通知正文、标记已读、打开站内链接，以及下载已成功任务的结果文件。

用户列表、用户选择器和角色成员弹窗均以 `keyword` 调用 `POST /api/upms/user/list`，按账号、昵称或姓名搜索。需配套支持 `keyword` 的 UPMS 版本。

用户管理需要 UPMS 超级管理员角色，支持关键词筛选、服务端分页、新增、编辑、删除、选择部门和分配角色，以及锁定和解锁。编辑时姓名、邮箱和手机号留空会保留原值，勾选对应的清空选项并保存才会移除原值。变更或清空联系方式后，对应验证状态会重置。临时锁定时，编辑页只能保持锁定或停用账号。提前解锁请使用用户列表的解锁操作。列表同时展示启停状态和手动锁定标记。缺少锁定标记或角色分配资格时禁止新增角色，仍可移除已有角色。

用户编辑和角色成员管理仅允许给可用账号新增启用角色。停用、锁定、账号或凭据过期时仍可移除已有角色。编辑时若同时启用停用账号，可按启用后的资格新增角色。保存时若提示角色已变化，请重新打开用户编辑框核对最新角色。

超级管理员也可以管理角色、部门和权限。角色页支持调整数据范围、直接权限和成员，部门与权限页以树形显示层级。部门编辑时删除已有电话或邮箱并保存即可清空该字段。选择「移动」可调整整个子树。删除用户会同时解除其部门负责人关联。所有已登录账号均可打开「账号安全」查看自己的登录记录和修改密码。

「审计日志」使用 `POST /api/audit/events/query`，仅向超级管理员开放。操作人可以按账号或昵称查找，也可以直接指定 ID。操作类型按完整名称匹配，时间范围使用应用本地时间。详情展示接口返回的事件元数据，自动采集范围由后端的 `loadup.modules.audit.web.include-paths` 配置。

「数据字典」使用 `/api/dictionaries` 管理接口，支持按关键词和状态筛选字典及其字典项，并维护记录及启停状态。字典编码和字典项的值在创建后固定。只有空字典可以删除。

「设备领用申请」位于 `/forms/device-request`，使用 `/api/forms/ASSET/instances`。LoadUp Boot 的 local profile 提供已发布的示例，拥有 `form:asset:fill` 的账号可直接点「创建申请」。也可指定发布 ID 或通过 `?releaseId=<发布 ID>` 打开填写入口。保存草稿后可通过申请编号或实例链接重新打开。提交后回显服务端冻结的结果。

其他业务可从 `@loadup-cloud/admin-form` 导入 `FormInstanceEditor`，传入命名空间和后端实例详情。字段身份、控件、选项和锁定规则来自该实例绑定的发布定义。草稿请求按条目和字段 Key 发送用户填写值。

启用 S3 后，设备领用表单的附件会从浏览器直传到临时区。其他业务页面可从 `@loadup-cloud/admin-file` 导入 `DirectFilePicker`，通过 `onChange` 接收 `uploadTokens` 和 `incomplete`。等附件上传完成后，将 `uploadTokens` 随业务请求提交，由后端归档到该业务的目录。S3 Bucket 的 CORS 需允许 Admin 的来源发起 `PUT` 和预签名请求头。

「表单设计」位于 `/forms/design`。设计权限可查看字段目录、编辑字段组和模板草稿、预览模板。发布权限还可以新增字段版本、发布字段组和模板，以及退役模板。本地设备领用示例使用 `form:asset:design` 和 `form:asset:publish`。在字段组设置控件、分区和顺序，在模板引用已发布的字段组版本。模板发布后可从预览复制发布 ID。

「文件资源」使用 `/api/files`，支持上传、下载、查看详情和业务引用，以及删除无引用文件。启用 S3 时，文件先直传到临时区，点击「确认提交」后进入归档队列，归档完成后出现在列表中。普通账号管理自己的文件，超级管理员可按所有者查询。

「导入导出任务」使用 `/api/transfer-tasks`。导入可选择当前账号的已有文件。启用 S3 时，也可在弹窗直接上传新文件，支持自动分片和失败重试。提交任务后先等待源文件归档，随后自动进入执行队列。可按任务类型和状态查询，成功后从文件资源下载结果。超级管理员可按所有者查询。LoadUp Boot 本地环境的示例处理器为 `demo-csv-import` 和 `demo-csv-export`。

「通知管理」的收件箱、通知铃铛和工作台使用 `/api/inbox` 查询及更新当前用户的站内消息。超级管理员通过 `/api/gotone` 维护服务编码、渠道模板及系统发送账号，也可发布通知并按目标查看投递与尝试。

顶部通知铃铛显示当前账号的未读数，展开可查看最近 5 条未读通知的详情，也可进入通知管理。已读和归档操作会同步更新角标。

「审批管理」位于 `/approval`，提供审批模板、发起申请、待处理事项和申请详情。角色、模板的可见与操作范围由 [审批模块](../loadup-modules/loadup-modules-approval/README.md) 决定。

## 修改与重置密码

「个人中心 → 账号安全 → 修改密码」和登录页的「忘记密码」都在打开表单时读取 UPMS 的当前规则，显示字符数、UTF-8 字节上限和所需字符类型。邮件重置需要已验证的邮箱及宿主的 [SMTP 配置](../loadup-boot/README.md#upms-密码强度)。

## 新增管理页面

1. 在 `apps/boot-admin/src/views/<业务名>` 放置页面和对应的 `*.router.tsx`，默认导出 `AdminRouterItem[]`，页面保留懒加载。在 [src/modules.ts](apps/boot-admin/src/modules.ts) 显式导入并登记，例如 `{ id: 'workbench', routes: workbench }`。仅新增文件不会注册页面。
2. 配置 `meta.key`、`label`、`title` 与 `order`。详情页用 `hideInMenu` 控制菜单展示。用 `requiresSuperAdmin` 标记系统管理页面。业务页面设置 `requiresMenuGrant`，并在 UPMS 登记匹配 `meta.key` 的菜单资源路径。
3. 从 `@loadup-cloud/admin-core` 导入 `useUpms` 和 `requestPage` 接入后端，按统一业务报文处理成功、失败和分页。服务端执行资源授权。
4. 使用 `pnpm run lint` 检查页面和类型约定，连接本地后端检查页面入口和请求。

主题可通过 Core 导出的 `useConfigStore` 切换预设、浅色或深色显示并保存界面偏好。

## 发布

独立部署默认显示「忘记密码」。宿主未提供匿名密码策略和邮箱重置接口时，在启动 Vite 或构建前设置 `VITE_LOADUP_PASSWORD_RESET=false`。关闭后直达 `/auth/password-reset` 会跳回登录页，接口授权仍由后端控制。

单独托管前端时可按下列步骤构建。

```sh
pnpm install --frozen-lockfile
pnpm run lint
pnpm run build
pnpm run preview
```

发布 `dist/`。生产环境将 `/api/` 路由到对应后端，其他前端导航路径回退到 `index.html`。构建时设置 `VITE_LOADUP_TENANT_CODE`，与目标后端的部署代码一致。`LOADUP_API_TARGET` 仅配置 Vite 开发代理。Vercel 安装、构建和前端回退见 [vercel.json](vercel.json)，使用 Corepack 的项目可设置 `ENABLE_EXPERIMENTAL_COREPACK=1`。

## 许可证与致谢

MIT © [Yujian Xue](https://yujay.dev)。

界面使用 [Ant Design](https://ant.design/)、[React Router](https://reactrouter.com/)、[Vite](https://vite.dev/) 和 [Zustand](https://github.com/pmndrs/zustand)。
