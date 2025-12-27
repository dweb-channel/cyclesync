# Design: PWA Support with Secure Storage

## Context
CycleSync 是一个经期追踪应用，需要支持移动端安装和离线使用。当前实现存在以下问题：
1. 无法安装到手机主屏幕
2. API Key 明文存储在 localStorage
3. localStorage 容量限制（约 5MB）可能在长期使用后不足

## Goals
- 支持 PWA 安装（iOS Safari、Android Chrome、桌面浏览器）
- API Key 加密存储
- 经期数据支持更大存储容量
- 支持离线访问已缓存的页面

## Non-Goals
- 后台同步（无服务端）
- 推送通知（需要服务端支持）
- 跨设备数据同步

## Decisions

### 1. PWA 实现方案
**决定**: 使用 `vite-plugin-pwa` 插件

**理由**:
- 与现有 Vite 构建系统无缝集成
- 自动生成 Service Worker（使用 Workbox）
- 自动生成 manifest.json
- 支持多种缓存策略

**替代方案**:
- 手动编写 Service Worker：更灵活但维护成本高
- Webpack PWA 插件：需要更换构建工具

### 2. 存储方案
**决定**:
- 经期数据 + 设置：IndexedDB（使用 `idb` 库封装）
- API Key：IndexedDB + Web Crypto API 加密

**理由**:
- IndexedDB 支持更大存储（通常 50MB+，用户授权后可更大）
- 结构化存储，支持复杂查询
- Web Crypto API 提供浏览器原生加密，无需额外依赖

**替代方案**:
- 继续使用 localStorage：容量限制
- 使用 localForage：增加依赖，IndexedDB 已足够简单

### 3. 加密策略
**决定**: 使用 AES-GCM 对称加密，密钥派生自设备指纹

**实现细节**:
```
1. 收集设备指纹（userAgent + screen + timezone）
2. 使用 PBKDF2 从指纹派生 AES-256 密钥
3. 使用 AES-GCM 加密 API Key
4. 存储 IV + 密文到 IndexedDB
```

**安全说明**:
- 这不是企业级安全方案，但显著提高了 casual 攻击的门槛
- 比明文存储好很多，防止简单的 DevTools 查看
- 如果用户更换设备，需要重新输入 API Key

### 4. 缓存策略
**决定**:
- 静态资源（JS/CSS/图片）：CacheFirst
- HTML：NetworkFirst（确保更新）
- API 请求：NetworkOnly（不缓存 AI 响应）

## Risks / Trade-offs

| 风险 | 缓解措施 |
|------|----------|
| IndexedDB 在隐私模式下可能不可用 | 添加 fallback 到 localStorage |
| 加密密钥基于设备指纹，换设备后失效 | 提示用户重新输入 API Key |
| vite-plugin-pwa 增加构建复杂度 | 使用简单配置，保持默认行为 |

## Migration Plan

1. **阶段 1**: 添加 PWA 基础设施（manifest + Service Worker）
2. **阶段 2**: 实现 IndexedDB 存储服务
3. **阶段 3**: 迁移现有 localStorage 数据到 IndexedDB
4. **阶段 4**: 实现 API Key 加密
5. **验证**: 在多平台测试安装和离线功能

**回滚方案**: 移除 PWA 插件配置，存储层保留 localStorage fallback

## Open Questions
- 是否需要添加"安装提示"UI？（建议：是，提高用户转化）
- 图标设计：使用现有玫瑰色主题生成？
