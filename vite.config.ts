import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' makes asset paths relative, so the build works on GitHub Pages
// under /<repo-name>/ without hardcoding the repo name.
export default defineConfig({
  base: './',
  plugins: [react()],
})
