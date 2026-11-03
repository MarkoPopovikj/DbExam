import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import path from "node:path"
import { defineConfig } from "vite"

// TanStack Start, set up like Eozs: file routes live in src/routes, and "@/..."
// resolves to src/...
export default defineConfig({
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  plugins: [tanstackStart(), viteReact()],
})
