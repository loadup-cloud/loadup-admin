# @loadup-cloud/admin-core

[返回 LoadUp Admin](../../README.md) · [架构边界](ARCHITECTURE.md)

面向浏览器端 React 管理应用。工作区使用 `"@loadup-cloud/admin-core": "workspace:*"`。React、React DOM、React Router DOM 和 Ant Design 由宿主提供，版本范围见 [package.json](package.json)。

## 接入

在宿主入口创建一次路由。下面的例子使用仓库根应用已有的模块与配置。

```tsx
import { createAdminRouter } from '@loadup-cloud/admin-core'
import '@loadup-cloud/admin-core/styles.css'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { modules } from './modules'
import { profile } from './profile'

const router = createAdminRouter(modules, profile)
createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />)
```

- 按 [AdminModule](src/router/registry.ts) 提供路由，注册登录页和首页。登录页路径为 /auth/login，首页由 homePath 指定。
- 按 [AdminProfile](src/profile.ts) 提供标题、首页、loadMenu 和 http。loadMenu 返回菜单节点数组，返回 null 或抛错表示加载失败，空数组表示没有业务菜单。http.resolveDeploymentCode 返回当前部署代码，http.errorMessages 提供业务错误文案。
- SessionProvider 和 HeaderAction 是可选组件。前者包裹已登录布局，后者显示在顶栏。宿主可选择提供 footer 和 repositoryUrl。
- 使用 [公开入口](src/index.ts) 的 useUserStore、useMenuAccess、useUpms、requestPage 和 useUpmsBlob。登录、角色编辑、工作台和业务页面由宿主维护。

## 构建

在仓库根执行 `pnpm install --frozen-lockfile`。单独构建使用 `pnpm --filter @loadup-cloud/admin-core run build`，生成 ESM 入口 dist/index.js 和声明入口 dist/index.d.ts。styles.css 独立导出，由宿主引入一次。库构建不负责发布。
