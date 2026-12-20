import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import content from './scripts/vite-plugin-content.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), content()],
})
