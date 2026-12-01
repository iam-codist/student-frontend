import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { env } from 'node:process'
import { defineConfig } from 'vite'

const springBoot = env.SPRING_BOOT_ORIGIN || 'http://localhost:8081'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': springBoot,
      '/login': springBoot,
      '/logout': springBoot,
      '/default-ui.css': springBoot,
    },
  },
})
