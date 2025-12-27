# Change: Add PWA Support with Secure Storage

## Why
当前应用无法安装到手机主屏幕，且 API Key 以明文存储在 localStorage 中存在安全隐患。用户需要能够离线使用应用并更安全地存储敏感数据。

## What Changes
- 添加 Web App Manifest，支持安装到手机主屏幕
- 添加 Service Worker，支持离线缓存
- 使用 IndexedDB 替代 localStorage 存储经期数据（支持更大数据量）
- 使用 Web Crypto API 加密存储 API Key
- 添加应用图标和启动画面

## Impact
- Affected specs: `pwa-manifest`, `secure-storage`, `offline-capability` (新增)
- Affected code:
  - `vite.config.ts` - 添加 PWA 插件配置
  - `index.html` - 添加 manifest 链接和 meta 标签
  - `hooks/useSettings.ts` - 迁移到 IndexedDB
  - `hooks/useCycleData.ts` - 迁移到 IndexedDB
  - `components/settings/ApiKeyConfig.tsx` - 使用加密存储
  - 新增: `public/manifest.json`, `public/icons/`, `services/storage.ts`, `services/crypto.ts`
