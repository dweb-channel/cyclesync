# Tasks: Add PWA Support

## 1. PWA 基础设施

- [x] 1.1 安装 `vite-plugin-pwa` 依赖
- [x] 1.2 创建 `public/` 目录
- [x] 1.3 创建应用图标（192x192, 512x512）
- [x] 1.4 配置 `vite.config.ts` 添加 PWA 插件
- [x] 1.5 更新 `index.html` 添加 iOS meta 标签

## 2. 存储服务层

- [x] 2.1 安装 `idb` 库（IndexedDB 封装）
- [x] 2.2 创建 `services/storage/db.ts` - IndexedDB 初始化和 schema
- [x] 2.3 创建 `services/storage/cycleStorage.ts` - 经期数据存储
- [x] 2.4 创建 `services/storage/settingsStorage.ts` - 设置存储
- [x] 2.5 添加 localStorage fallback 逻辑

## 3. API Key 加密

- [x] 3.1 创建 `services/crypto/deviceFingerprint.ts` - 设备指纹生成
- [x] 3.2 创建 `services/crypto/encryption.ts` - AES-GCM 加密/解密
- [x] 3.3 创建 `services/storage/apiKeyStorage.ts` - 加密的 API Key 存储

## 4. 迁移现有代码

- [x] 4.1 重构 `hooks/useCycleData.ts` 使用新存储服务
- [x] 4.2 重构 `hooks/useSettings.ts` 使用新存储服务
- [x] 4.3 重构 `components/settings/ApiKeyConfig.tsx` 使用加密存储
- [x] 4.4 更新 `services/aiService.ts` 使用新的 API Key 读取方式

## 5. 数据迁移

- [x] 5.1 创建 `services/storage/migration.ts` - 迁移逻辑
- [x] 5.2 在 `App.tsx` 初始化时执行迁移检查

## 6. 离线状态 UI

- [x] 6.1 创建 `hooks/useOnlineStatus.ts`
- [x] 6.2 在 Header 添加离线状态指示

## 7. 验证

- [x] 7.1 运行 `npm run build` 验证 PWA 构建
- [x] 7.2 验证 manifest.webmanifest 生成正确
- [ ] 7.3 使用 Lighthouse 检查 PWA 评分（需要部署后测试）
- [ ] 7.4 在移动设备上测试安装功能（需要部署后测试）
- [ ] 7.5 测试离线模式功能（需要部署后测试）
