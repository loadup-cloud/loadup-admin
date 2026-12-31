import { useState } from 'react';
import { AppstoreOutlined, SettingOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Layout, Menu } from 'antd';
import type { MenuItemType } from 'antd/es/menu/interface';
import { useAdminRoutes, type AdminRouterItem } from '../../router/registry';
import { matchPath, useLocation, useNavigate } from 'react-router-dom';
import useUserStore from '../../store/user';
import { isSuperAdmin } from '../../utils/upms';
import { useMenuAccess, type MenuEntry } from '../auth/menuAccess';

const { Sider } = Layout;

type NavigationItem = MenuItemType & { key: string; children?: NavigationItem[] }

function getMenuItems(routes: readonly AdminRouterItem[], entries: MenuEntry[], superAdmin: boolean): NavigationItem[] {
  const routeMenus = routes.flatMap(({ meta }) =>
    meta && typeof meta.key === 'string' && !meta.hideInMenu ? [{ ...meta, key: meta.key }] : [],
  ).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

  const configuredRoutes = new Map(routeMenus
    .filter((entry) => entry.requiresMenuGrant)
    .map((entry) => [entry.key, entry]))

  const toItems = (permissions: MenuEntry[]): NavigationItem[] => permissions.flatMap((permission) => {
    const route = configuredRoutes.get(permission.resourcePath ?? '')
    const children = toItems(permission.children ?? [])
    const page = route && (!route.requiresSuperAdmin || superAdmin)
      ? [{ key: route.key, label: permission.permissionName, icon: route.icon }]
      : []

    return children.length
      ? [{ key: `upms-menu:${permission.id}`, label: permission.permissionName, icon: <AppstoreOutlined />,
        children: [...page, ...children] }]
      : page
  })

  const personal: NavigationItem[] = []
  const system: NavigationItem[] = []
  for (const { key, label, icon, requiresMenuGrant, requiresSuperAdmin } of routeMenus) {
    if (requiresMenuGrant) continue
    if (requiresSuperAdmin) {
      if (superAdmin) system.push({ key, label, icon })
    } else {
      personal.push({ key, label, icon })
    }
  }

  return [
    { key: 'account', label: '个人中心', icon: <UserOutlined />, children: personal },
    ...toItems(entries),
    ...(system.length ? [{ key: 'system', label: '系统管理', icon: <SettingOutlined />, children: system }] : []),
  ]
}

function activeMenu(items: NavigationItem[], pathname: string): string[] {
  for (const item of items) {
    if (item.children) {
      const child = activeMenu(item.children, pathname)
      if (child.length) return [...child, item.key]
    } else if (matchPath(item.key, pathname)) {
      return [item.key]
    }
  }
  return []
}

type PageSidebarProps = {
  height: string
  isMobile: boolean
  collapsed: boolean
  onCollapse: (collapsed: boolean) => void
}

const PageSidebar = ({ height, isMobile, collapsed, onCollapse }: PageSidebarProps) => {
  const session = useUserStore((state) => state.session)
  const menu = useMenuAccess()
  const { routes } = useAdminRoutes()
  const menuItems = session ? getMenuItems(routes, menu.entries, isSuperAdmin(session)) : []
  const navigate = useNavigate()
  const location = useLocation()
  const [opened, setOpened] = useState<{ pathname: string; keys: string[] }>()
  const [selected, ...parents] = activeMenu(menuItems, location.pathname)
  const openKeys = opened?.pathname === location.pathname ? opened.keys : parents

  const onSwitchMenu = ({ key, keyPath }: { key: string; keyPath: string[] }) => {
    setOpened({ pathname: key, keys: keyPath.slice(1) })
    navigate(key)
    // Auto collapse sidebar on mobile after navigation
    if (isMobile && !collapsed) {
      onCollapse(true)
    }
  }

  const onOpenChange = (openKeys: string[]) => {
    setOpened({ pathname: location.pathname, keys: openKeys })
  }

  return (
    <Sider
      theme='light'
      style={{
        height,
        overflow: 'auto',
        position: 'fixed',
        left: 0,
        top: 64,
        bottom: 0,
        zIndex: 100,
        ...(isMobile && collapsed ? { display: 'none' } : {}),
      }}
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      breakpoint="lg"
      collapsedWidth={isMobile ? 0 : 80}
      width={200}
      trigger={null}
    >
      <Menu
        openKeys={collapsed ? undefined : openKeys}
        onOpenChange={collapsed ? undefined : onOpenChange}
        selectedKeys={selected ? [selected] : []}
        mode="inline"
        items={menuItems}
        onClick={onSwitchMenu}
        inlineCollapsed={collapsed}
        triggerSubMenuAction={collapsed ? 'hover' : 'click'}
      />
      {session && menu.status === 'error' && !collapsed && (
        <Button type="link" onClick={menu.retry}>重新加载业务菜单</Button>
      )}
    </Sider>
  )
}

export default PageSidebar
