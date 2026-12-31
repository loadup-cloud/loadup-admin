import { createContext, useContext } from 'react'

export interface MenuEntry {
  id: string
  permissionName: string
  permissionType?: number | null
  status?: number | null
  visible?: boolean | null
  resourcePath?: string | null
  children?: MenuEntry[] | null
}

export type MenuAccess = {
  status: 'loading' | 'ready' | 'error'
  entries: MenuEntry[]
  paths: ReadonlySet<string>
  retry: () => void
}

export const MenuAccessContext = createContext<MenuAccess>({
  status: 'loading',
  entries: [],
  paths: new Set(),
  retry: () => {},
})

export function useMenuAccess() {
  return useContext(MenuAccessContext)
}
