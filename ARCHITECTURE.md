# LoadUp Admin 架构

## Core、System 与应用装配

[公共框架](packages/core/ARCHITECTURE.md) 提供应用壳、主题、路由与守卫、会话、HTTP、分页及通用组件。宿主通过 [profile.ts](apps/boot-admin/src/profile.ts) 注入菜单查询、部署代码解析、业务错误文案、标题与顶栏扩展。[基础系统包](packages/system/ARCHITECTURE.md) 提供 auth、audit、upms、users 四组路由和 UPMS 菜单查询。[账号适配器](packages/system/src/utils/upms.ts) 保留登录、密码策略、匿名重置、账号锁定和角色分配规则。工作台及卡片仍由宿主装配。

登录态下 MenuAccessProvider 按 accessToken 重建，宿主提供的 NotificationUnreadProvider 按 userId 重建。通知铃铛仅在有用户且注册 HeaderAction 时显示。去掉这两项扩展时，Core 仍可渲染布局。宿主需同时移除依赖通知上下文的业务路由和工作台卡片。

宿主从 System 的公开入口取得用户选择器，向文件、导入导出路由传入所有者筛选渲染函数。通知发布继续使用多选，审计在 System 内复用单选。宿主只读取一次密码重置开关，登录页和重置路由共享该值。Core 不反向依赖 System。

## 可选能力与 Boot 扩展

[根入口](apps/boot-admin/src/modules.ts) 继续装配全部能力。工作台由宿主组合 Inbox 的 RecentNotifications 和 Transfer 的 RecentTransferTasks。后者只在菜单授权包含 /transfer 时挂载，未授权时不发起任务查询。各包导出的错误文案由 [Profile](apps/boot-admin/src/profile.ts) 汇总。

```mermaid
flowchart LR
  Host[宿主] --> System
  Host --> Dictionary
  Host --> Approval
  Host --> Inbox
  Host --> File
  Host --> Transfer
  Host --> Form
  Host --> Boot[Boot 设备领用与通知扩展]
  Boot --> Form
  Boot --> System
  Boot -.操作契约.-> Inbox
  Form --> File
  Transfer --> File
  System --> Core
  Dictionary --> Core
  Approval --> Core
  Inbox --> Core
  File --> Core
  Form --> Core
  Transfer --> Core
```

Inbox 只提供个人消息和管理操作插槽。Boot 按顺序传入四个弹窗描述，Inbox 在工具栏与弹窗两处检查超管角色。未提供操作时即使超管也只看到个人消息。设备领用的 ASSET 命名空间由宿主指定。File、Transfer 的所有者控件由宿主提供。六个能力包均不导入 System 或产品应用。

## 页面与路由

`PageLayout` 统一维护侧栏折叠状态，通过 `useResponsive` 读取断点并传给头部、侧栏和内容区。手机上限为 768px，平板上限为 1024px。进入手机布局和手机端选择菜单后收起侧栏。登录页使用 `authBackground` 生成主题背景。

[main.tsx](apps/boot-admin/src/main.tsx) 将 [显式模块列表](apps/boot-admin/src/modules.ts) 交给 [createAdminRouter](packages/core/src/router/index.tsx)。当前普通版入口注册 12 个模块和 16 条页面路径，页面继续使用 lazy。模块 ID、完整路径和菜单 key 重复时拒绝启动，要求菜单授权的页面还必须提供非空字符串 key。保持注册顺序以稳定同序号菜单的相对位置。

登录和密码重置使用认证布局。其余页面由 ProtectedRoute 递归检查会话、超管角色和菜单授权。根路径与未知路径都经 AccountHome 根据会话跳转。应用壳由 App 和布局组件提供，Zustand 分别保存会话和界面设置。

路由工厂将同一份路由表交给 React Router 和 [AdminRoutesContext](packages/core/src/router/registry.ts)。侧栏、面包屑通过 useAdminRoutes 读取只读列表。上下文模块不导入 App、业务模块或路由实例，布局也不回引应用入口。

登录后，普通账号读取 UPMS 的当前用户菜单树，超级管理员读取权限树中的启用且可见菜单。Admin 以本地注册路由匹配菜单的资源路径，同一份可访问路径集合用于侧栏和直达路由。个人中心向所有登录账号开放，系统管理由超级管理员访问。应用接口权限及数据范围在服务端校验。

## 登录与业务请求

表格分页使用 `requestPage<T>(request, path, body)`，复用 `useUpms()` 的会话和错误处理。`toTablePage` 校验顶层数组与总数，字典等自定义翻页可单独调用。

```mermaid
sequenceDiagram
    actor User as 运营用户
    participant UI as Admin 页面
    participant Client as UPMS 请求适配器
    participant API as Boot 或兼容后端
    User->>UI: 输入 UPMS 凭据
    UI->>Client: 登录
    Client->>API: POST /api/auth/login 和部署代码
    API-->>Client: 统一响应与 accessToken
    Client-->>UI: 解析会话并保存标签页凭证
    User->>UI: 打开业务页面
    UI->>Client: 提交查询或操作
    Client->>API: 同源 API 请求与 Bearer token
    API-->>Client: 业务响应或 HTTP 错误
    Client-->>UI: 数据、分页或可展示的错误
```

[Core 会话与请求适配器](packages/core/src/utils/upms.ts) 读取令牌声明供界面展示和路由使用，以 `sessionStorage` 保存当前标签页 access token。后端安全链负责令牌验证、权限判断与所有者过滤。请求适配器统一传递 `X-Tenant-Code`，从业务响应中提取 `result`、`data` 与 `pageInfo`。下载通过业务请求工具处理二进制响应。

## 业务边界

权限编辑只提交与打开表单时不同的字段，上级权限以 `"0"` 表示根。移动节点时不会提交未改动的状态和可见性。后端负责检查父链完整性及删除约束。

角色编辑只提交变化字段。状态变更携带 `expectedStatus`，权限替换携带 `expectedPermissionIds`，数据范围或部门变更携带 `expectedDataScope` 和 `expectedDepartmentIds`。原值来自打开编辑器时的角色数据，冲突后不自动重试。

用户编辑仅在直接角色变化时发送目标集合 `roleIds` 和原集合 `expectedRoleIds`。遇到并发冲突不自动重试。角色成员页通过单独的增删接口操作。用户编辑和角色成员页共用 `roleAssignmentBlockReason`，按 UPMS 的 `canAssignRoles` 限制新增授权。编辑时将停用账号改为启用，改用 `canAssignRolesWhenEnabled`。已有账号的资格缺失时只可保留或移除角色。新建账号按初始启停状态选择角色。后端写入时在用户锁内复核资格。

部门资料编辑不提交父节点，移动操作通过独立接口发送 `newParentId`。未修改的部门联系方式从请求中省略，清空已有值时发送空字符串。

用户编辑器仅展示脱敏的姓名和联系方式。未填写或撤销输入时，请求省略对应字段。只有显式勾选清空选项才向 UPMS 发送空字符串。

- 工作台查询当前用户的 Inbox 和 Transfer 摘要。通知铃铛与收件箱共用通知工具及变更刷新逻辑。
- 表单编辑器以实例绑定的发布定义为输入，草稿保存和提交由后端校验，发布后的字段布局来自服务端快照。
- 审批页面负责模板、发起、待办与详情。流程图、审批资格和状态迁移以 Approval 返回的模型为准。
- UPMS 与其他管理页面通过各业务 API 持久化。customers、dashboard、profile、team 与 mockData 归档到 `examples/`，位于应用 TypeScript 编译范围之外，不随产品交付。

## 运行拓扑

开发时 Vite 代理同源 `/api`。部署时静态站点与 API 由网关或托管平台组合，业务 API 路由优先于前端导航回退。生产环境的地址、认证与部署代码按宿主设置对齐。

[启动与接入](README.md) · [Boot 架构](../loadup-boot/ARCHITECTURE.md)
