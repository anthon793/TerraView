import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // globe.gl imports Three's single prebuilt WebGPU module (~603 kB minified).
    chunkSizeWarningLimit: 625,
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (id.includes('/three/build/three.core.js')) return 'three-core'
          if (id.includes('/three/build/three.module.js')) return 'three-webgl'
          if (id.includes('/three/build/')) return 'three-webgpu'
          if (id.includes('/node_modules/h3-js/')) return 'h3'
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react'
          if (id.includes('/node_modules/leaflet/')) return 'leaflet'
          if (id.includes('/node_modules/three/examples/')) return 'three-addons'
        },
      },
    },
  },
})
