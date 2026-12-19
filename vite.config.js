import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// O site é publicado na raiz do domínio (public_html). As rotas são resolvidas pelo public/.htaccess.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  test: { environment: 'node' },
})
