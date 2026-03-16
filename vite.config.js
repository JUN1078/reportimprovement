import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') }
  },
  server: {
    watch: { ignored: ['**/node_modules/**', '**/rawscore/**', '**/raw_score_personality/**'] }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          xlsx: ['xlsx'],
          chartjs: ['chart.js'],
          react: ['react', 'react-dom'],
          echarts: ['echarts', 'echarts/core', 'echarts-for-react'],
          'framer-motion': ['framer-motion'],
          radix: ['@radix-ui/react-tabs', '@radix-ui/react-progress', '@radix-ui/react-tooltip'],
        }
      }
    }
  }
});
