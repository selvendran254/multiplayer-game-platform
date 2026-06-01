import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function forwardClientIp(proxy) {
  proxy.on('proxyReq', (proxyReq, req) => {
    const clientIp = req.socket?.remoteAddress?.replace('::ffff:', '') || 'unknown';
    proxyReq.setHeader('X-Forwarded-For', clientIp);
  });
}

const proxyConfig = {
  '/api': {
    target: 'http://127.0.0.1:5000',
    changeOrigin: true,
    configure: forwardClientIp,
  },
  '/socket.io': {
    target: 'http://127.0.0.1:5000',
    ws: true,
    changeOrigin: true,
    configure: forwardClientIp,
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    strictPort: true,
    proxy: proxyConfig,
  },
  preview: {
    port: 5173,
    host: true,
    strictPort: true,
    proxy: proxyConfig,
  },
});
