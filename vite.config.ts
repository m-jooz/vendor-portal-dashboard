import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  const isProd = mode === 'production';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src')
      }
    },
    server: {
      port: 3000
    },
    define: {
      __DEV__: mode === 'development',
      __STAGING__: mode === 'staging',
      __PRODUCTION__: isProd
    }
  };
});

/**
 * 
  if (__DEV__) {
  console.log('Development mode');
}
 */

// export default defineConfig({
//   plugins: [react()],
//   server: {
//     port: 3000,
//     open: true
//   }
// });
