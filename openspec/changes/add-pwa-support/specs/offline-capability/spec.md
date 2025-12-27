## ADDED Requirements

### Requirement: Service Worker 注册
应用 SHALL 注册 Service Worker 以支持离线功能和资源缓存。

#### Scenario: 首次访问注册
- **WHEN** 用户首次访问应用
- **AND** 浏览器支持 Service Worker
- **THEN** 自动注册 Service Worker
- **AND** 开始缓存静态资源

#### Scenario: 更新检测
- **WHEN** 应用发布新版本
- **AND** 用户访问应用
- **THEN** Service Worker 检测到更新
- **AND** 后台下载新版本资源

### Requirement: 静态资源缓存
应用 SHALL 缓存静态资源以支持离线访问。

#### Scenario: 缓存策略 - 静态资源
- **WHEN** 请求 JS/CSS/图片等静态资源
- **THEN** 使用 CacheFirst 策略
- **AND** 优先返回缓存版本
- **AND** 后台更新缓存

#### Scenario: 缓存策略 - HTML
- **WHEN** 请求 HTML 页面
- **THEN** 使用 NetworkFirst 策略
- **AND** 网络可用时返回最新版本
- **AND** 网络不可用时返回缓存版本

#### Scenario: 缓存策略 - API 请求
- **WHEN** 请求外部 AI API
- **THEN** 使用 NetworkOnly 策略
- **AND** 不缓存 API 响应

### Requirement: 离线状态指示
应用 SHALL 向用户展示当前网络连接状态。

#### Scenario: 离线状态显示
- **WHEN** 检测到网络断开
- **THEN** 在界面上显示离线状态指示
- **AND** 禁用需要网络的功能（如 AI 分析）

#### Scenario: 恢复在线
- **WHEN** 网络连接恢复
- **THEN** 自动更新离线状态指示
- **AND** 重新启用网络功能
