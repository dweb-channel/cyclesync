## ADDED Requirements

### Requirement: IndexedDB 数据存储
应用 SHALL 使用 IndexedDB 作为主要数据存储，替代 localStorage。

#### Scenario: 经期数据存储
- **WHEN** 用户记录经期事件
- **THEN** 数据存储到 IndexedDB 的 `cycle_events` 对象存储
- **AND** 数据结构与现有 CycleEvent 类型兼容

#### Scenario: 设置存储
- **WHEN** 用户修改应用设置
- **THEN** 设置存储到 IndexedDB 的 `settings` 对象存储

#### Scenario: 存储 Fallback
- **WHEN** IndexedDB 不可用（如隐私模式）
- **THEN** 自动回退到 localStorage
- **AND** 记录警告日志

#### Scenario: 数据迁移
- **WHEN** 用户首次使用新版本
- **AND** localStorage 中存在旧数据
- **THEN** 自动将数据迁移到 IndexedDB
- **AND** 迁移成功后清理 localStorage 中的旧数据

### Requirement: API Key 加密存储
应用 SHALL 使用加密方式存储 API Key，防止明文泄露。

#### Scenario: 保存加密的 API Key
- **WHEN** 用户输入并保存 API Key
- **THEN** 使用 Web Crypto API 的 AES-GCM 算法加密
- **AND** 存储加密后的数据到 IndexedDB

#### Scenario: 读取解密的 API Key
- **WHEN** 应用需要使用 API Key 调用 AI 服务
- **THEN** 从 IndexedDB 读取加密数据
- **AND** 使用相同密钥解密
- **AND** 返回原始 API Key 字符串

#### Scenario: 加密密钥派生
- **WHEN** 系统需要加密或解密 API Key
- **THEN** 使用设备指纹（userAgent + screen + timezone hash）
- **AND** 通过 PBKDF2 派生 AES-256 密钥
- **AND** 每次派生的密钥在同一设备上保持一致

#### Scenario: 设备变更处理
- **WHEN** 用户在新设备上访问应用
- **AND** 尝试解密之前保存的 API Key 失败
- **THEN** 提示用户重新输入 API Key
