# LoadUp Admin 架构

## 页面与路由

`PageLayout` 统一维护侧栏折叠状态，通过 `useResponsive` 读取断点并传给头部、侧栏和内容区。手机上限为 768px，平板上限为 1024px。进入手机布局和手机端选择菜单后收起侧栏。登录与注册页复用 `authBackground` 生成主题背景。

Vite 构建 React 应用。`src/router/index.tsx` 读取 `src/views` 中的 `*.router.tsx`，注册页面与菜单元数据。登录和注册路由独立挂载，受保护路由使用 `ProtectedRoute` 检查会话、管理角色或业务菜单授权。模块内按需懒加载页面，公共布局由 `App.tsx` 与布局组件提供。Zustand 分别保存用户会话和界面设置。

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

`src/utils/upms.ts` 读取令牌声明供界面展示和路由使用，以 `sessionStorage` 保存当前标签页 access token。后端安全链负责令牌验证、权限判断与所有者过滤。请求适配器统一传递 `X-Tenant-Code`，从业务响应中提取 `result`、`data` 与 `pageInfo`。下载通过业务请求工具处理二进制响应。

## 业务边界

权限编辑只提交与打开表单时不同的字段，上级权限以 `"0"` 表示根。移动节点时不会提交未改动的状态和可见性。后端负责检查父链完整性及删除约束。

角色编辑只提交变化字段。状态变更携带 `expectedStatus`，权限替换携带 `expectedPermissionIds`，数据范围或部门变更携带 `expectedDataScope` 和 `expectedDepartmentIds`。原值来自打开编辑器时的角色数据，冲突后不自动重试。

用户编辑仅在直接角色变化时发送目标集合 `roleIds` 和原集合 `expectedRoleIds`。遇到并发冲突不自动重试。角色成员页通过单独的增删接口操作。用户编辑和角色成员页共用 `roleAssignmentBlockReason`，按 UPMS 的 `canAssignRoles` 限制新增授权。编辑时将停用账号改为启用，改用 `canAssignRolesWhenEnabled`。已有账号的资格缺失时只可保留或移除角色。新建账号按初始启停状态选择角色。后端写入时在用户锁内复核资格。

部门资料编辑不提交父节点，移动操作通过独立接口发送 `newParentId`。未修改的部门联系方式从请求中省略，清空已有值时发送空字符串。

用户编辑器仅展示脱敏的姓名和联系方式。未填写或撤销输入时，请求省略对应字段。只有显式勾选清空选项才向 UPMS 发送空字符串。

- 工作台查询当前用户的 Inbox 和 Transfer 摘要。通知铃铛与收件箱共用通知工具及变更刷新逻辑。
- 表单编辑器以实例绑定的发布定义为输入，草稿保存和提交由后端校验，发布后的字段布局来自服务端快照。
- 审批页面负责模板、发起、待办与详情。流程图、审批资格和状态迁移以 Approval 返回的模型为准。
- UPMS 与其他管理页面通过各业务 API 持久化。原模板示例源码保留在 `src/views`，路由扫描排除 customers、dashboard、profile 和 team。

## 运行拓扑

开发时 Vite 代理同源 `/api`。部署时静态站点与 API 由网关或托管平台组合，业务 API 路由优先于前端导航回退。生产环境的地址、认证与部署代码按宿主设置对齐。

[启动与接入](README.md) · [Boot 架构](../loadup-boot/ARCHITECTURE.md)

交易列表和详情按 Realtime 的 amountStatus 区分数据未齐、投影待核对和当前金额一致。缺少汇总时保留空值。

商户与收款菜单共用商户筛选列表。收款菜单按商户加载渠道账户，门店配置按已签约产品展示。/merchantmng/collections 下的 settings、rules 读取当前配置与方案顺序，store、assign 由 BFF 校验写权限。方案归属和规则由 Payment 返回，前端仅提交版本引用。静态码 URL 按分配 ID 获取，禁止在前端拼接商户 ID。

渠道配置按商户共享。账户与已发布方案从 Payment 按商户和游标分页读取。前端用账户编码和方式生成规则，不接收凭证明文。Admin BFF 根据名称和本次发布请求键构造不可变引用，门店保存后沿用该引用。账户发布、暂停、撤销均携带当前版本，未知结果先刷新，禁止自动重试。
