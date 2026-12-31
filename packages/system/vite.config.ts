import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: () => 'index.js' },
    rolldownOptions: {
      external: /^(react|react-dom|react-router-dom|antd|@ant-design\/(icons|pro-components)|@loadup-cloud\/admin-core)(\/|$)/,
    },
  },
})
