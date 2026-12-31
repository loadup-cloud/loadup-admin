# Admin Core 架构

[接入说明](README.md) · [宿主架构](../../ARCHITECTURE.md)

## 依赖与构建

依赖方向为宿主与页面 → Core → React、React Router、Ant Design、Zustand、lodash-es 和图标库。Core 不读取宿主的 Vite 环境变量，不导入页面、业务模型或通知实现。宿主自己的 Vite 和 TypeScript 同时启用 loadup-source 条件，从工作区解析 src/index.ts。独立制品消费者使用默认的 import 和 types 入口，不启用该条件。库构建外置运行依赖，避免打入第二套 React 或路由上下文。

## 装配与授权

一个浏览器应用初始化一次 createAdminRouter。路由工厂校验模块列表后绑定 HTTP 配置，构造认证路由、递归受保护路由和两个回退。路由表和首页路径通过上下文传给布局和 AccountHome。侧栏与直达守卫共享可见菜单集。菜单节点只保留类型为 1、状态为 1 且 visible 为 true 的项，未授权时不挂载页面。服务端仍负责接口和数据授权。

菜单查询函数由宿主提供，依赖当前 Session。卸载或重试后忽略旧查询结果。会话切换按 token 重建菜单，按用户重建可选会话扩展。未注册扩展时直接渲染布局。认证页面不挂载菜单与布局。

## 请求与状态

会话令牌仍使用当前标签页的 loadup-admin.access-token，主题偏好沿用 config-storage。HTTP 配置和 Zustand 状态在当前包实例内共享，支持单页单宿主，不应在同一页面用不同租户配置创建多个路由器。宿主负责匿名登录、部署代码和用户业务，Core 负责统一请求头、响应解析、分页和下载。认证失效时，授权请求 Hook 仅注销发起请求的当前会话。业务错误保留服务端详情。
