import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve('./src'),
    },
  },
  server: {
    port: 3000,
    open: true,
    cors: true,
    proxy: {
      // Proxy ServiceNow API calls to avoid CORS issues during development
      '/api/now': {
        target: 'https://rmrgroupstaging.service-now.com',
        changeOrigin: true,
        secure: true,
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.log('Proxy error:', err);
          });
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // Add authentication headers to the proxy request
            const credentials = Buffer.from('rest.user:sJP3alv#}<').toString('base64');
            proxyReq.setHeader('Authorization', `Basic ${credentials}`);
            proxyReq.setHeader('Content-Type', 'application/json');
            proxyReq.setHeader('Accept', 'application/json');
            proxyReq.setHeader('User-Agent', 'RMR Chat Bot Proxy');
            
            console.log('Proxying request to:', proxyReq.getHeader('host') + proxyReq.path);
            console.log('Auth header added:', proxyReq.getHeader('Authorization') ? 'Yes' : 'No');
          });
        }
      },
      // Also proxy OAuth endpoint
      '/oauth_token.do': {
        target: 'https://rmrgroupstaging.service-now.com',
        changeOrigin: true,
        secure: true,
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // Add authentication headers to the proxy request
            const credentials = Buffer.from('rest.user:sJP3alv#}<').toString('base64');
            proxyReq.setHeader('Authorization', `Basic ${credentials}`);
            proxyReq.setHeader('Content-Type', 'application/x-www-form-urlencoded');
            proxyReq.setHeader('Accept', 'application/json');
            proxyReq.setHeader('User-Agent', 'RMR Chat Bot Proxy');
            
            console.log('Proxying OAuth request to:', proxyReq.getHeader('host') + proxyReq.path);
          });
        }
      }
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['lucide-react'],
        },
      },
    },
  }
})
