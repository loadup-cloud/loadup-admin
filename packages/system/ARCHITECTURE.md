# 基础系统包架构

[接入说明](README.md) · [宿主架构](../../ARCHITECTURE.md) · [Core 架构](../core/ARCHITECTURE.md)

## 模块边界

System 依赖 Core 的公开接口，复用同一份会话、菜单上下文、请求适配器和通用组件。库构建外置 Core 与 UI 依赖。System 不创建路由器、不读取宿主环境变量，也不引用产品页面。宿主决定模块顺序，并将菜单查询和错误文案接到 Core。

| 模块 ID | 路径 | 前端访问条件 |
|---|---|---|
| auth | /auth/login、/auth/password-reset | 认证布局，重置入口受宿主开关控制 |
| users | /users | 超级管理员 |
| upms | /roles、/departments、/permissions | 超级管理员 |
| upms | /account/security | 登录用户 |
| audit | /audit | 超级管理员 |

字典管理仍由宿主注册。工作台、通知、文件和导入导出页面不属于 System。宿主为文件与导入导出注入所有者筛选控件，页面仍负责仅向超管开放该条件。通知发布直接使用公开的多选组件。

## 菜单与会话

[loadSystemMenu](src/integration.ts) 对普通用户请求 /api/upms/permission/user-menu，对超级管理员请求 /api/upms/permission/tree。Core 过滤菜单并生成侧栏与直达守卫共用的路径集合。查询出错或返回 null 进入可重试错误状态，空数组表示没有业务菜单。切换令牌时重建菜单，旧请求结果不得覆盖新会话。授权调整后重新登录验证令牌权限。

[账号适配器](src/utils/upms.ts) 处理登录、密码策略、验证码、账号锁定及角色分配资格。登录成功后复用 Core 的令牌解析与 AccountHome 跳转。用户和角色编辑保留期望状态及版本冲突处理。用户选择器沿用 keyword 和服务端分页。审计查询保留操作人、操作类型与本地时间范围。服务端负责租户、资源授权和数据范围校验。
