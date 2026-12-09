import { copyFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages không biết route của SPA: phục vụ 404.html (bản sao index.html) để mọi deep link vẫn mở được app.
const spaFallback = (): Plugin => ({
  name: 'spa-404-fallback',
  apply: 'build',
  closeBundle() {
    const out = resolve(import.meta.dirname, 'dist');
    copyFileSync(resolve(out, 'index.html'), resolve(out, '404.html'));
    writeFileSync(resolve(out, '.nojekyll'), '');
  },
});

export default defineConfig({
  // BASE_PATH=/hoc-vui-web/ khi build cho GitHub Pages; mặc định "/" (dev, host ở gốc domain)
  base: process.env.BASE_PATH || '/',
  plugins: [react(), spaFallback()],
  server: { port: 5173 },
  // Tránh trùng thư mục với public/assets (ảnh của gói tài nguyên)
  build: { assetsDir: 'static' },
});
