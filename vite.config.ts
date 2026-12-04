import { defineConfig } from 'vite';

// Tauri ожидает фиксированный порт и не должен следить за папкой src-tauri
export default defineConfig({
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    watch: { ignored: ['**/src-tauri/**'] },
  },
});
