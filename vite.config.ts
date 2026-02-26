import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig(({ mode }) => {
  // 微信小游戏构建模式检测
  const isWechatMode = mode === 'wechat'

  return {
  // 路径别名
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@config': resolve(__dirname, 'src/config'),
      '@entities': resolve(__dirname, 'src/entities'),
      '@managers': resolve(__dirname, 'src/managers'),
      '@scenes': resolve(__dirname, 'src/scenes'),
      '@ui': resolve(__dirname, 'src/ui'),
      '@data': resolve(__dirname, 'src/data'),
      '@adapters': resolve(__dirname, 'src/adapters')
    }
  },

  // 开发服务器配置
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: true
  },

  // 构建配置
  build: {
    // 输出目录
    outDir: isWechatMode ? 'dist-wechat' : 'dist',

    // 资源内联阈值 (4KB)
    assetsInlineLimit: 4096,

    // 代码分割策略
    rollupOptions: {
      output: {
        // Phaser 单独打包
        manualChunks: {
          phaser: ['phaser']
        },
        // 文件命名
        chunkFileNames: 'js/[name]-[hash].js',
        entryFileNames: 'js/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    },

    // 压缩配置 - 使用 esbuild（Vite 内置，无需额外安装）
    minify: 'esbuild',

    // 目标浏览器
    target: 'es2020',

    // Source Map (开发环境启用)
    sourcemap: !isWechatMode
  },

  // 定义环境变量
  define: {
    'process.env.BUILD_MODE': JSON.stringify(process.env.BUILD_MODE || 'web'),
    '__WECHAT__': isWechatMode
  },

  // 优化依赖预构建
  optimizeDeps: {
    include: ['phaser'],
    exclude: []
  },

  // CSS 配置 (项目不使用CSS，但保留配置)
  css: {
    devSourcemap: true
  }
  }
})
