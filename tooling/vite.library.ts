import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 每个包从自己的目录执行构建，保留动态导入并复用宿主的框架实例。
export default defineConfig({
  plugins: [react()],
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: () => 'index.js' },
    rolldownOptions: {
      external: /^(react|react-dom|react-router-dom|antd|@ant-design\/(icons|pro-components)|@loadup-cloud\/admin-(core|file))(\/|$)/,
    },
  },
})
