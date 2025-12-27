## ADDED Requirements

### Requirement: Web App Manifest
应用 SHALL 提供符合 W3C 标准的 Web App Manifest，使用户能够将应用安装到设备主屏幕。

#### Scenario: Manifest 基本信息
- **WHEN** 浏览器请求 manifest.json
- **THEN** 返回包含以下字段的 JSON 文件：
  - `name`: "CycleSync"
  - `short_name`: "CycleSync"
  - `description`: "Smart Period Tracker"
  - `start_url`: "/"
  - `display`: "standalone"
  - `background_color`: "#fff1f2"
  - `theme_color`: "#f43f5e"

#### Scenario: 应用图标
- **WHEN** 用户安装应用到主屏幕
- **THEN** 系统使用 manifest 中定义的图标，包括：
  - 192x192 PNG 图标
  - 512x512 PNG 图标
  - 可选：maskable 图标用于自适应图标显示

#### Scenario: iOS Safari 支持
- **WHEN** 用户在 iOS Safari 中访问应用
- **THEN** HTML 中包含 apple-touch-icon meta 标签
- **AND** 支持"添加到主屏幕"功能

### Requirement: 安装提示
应用 SHALL 提供可选的安装提示 UI，引导用户安装 PWA。

#### Scenario: 显示安装提示
- **WHEN** 应用满足 PWA 安装条件
- **AND** 用户尚未安装应用
- **AND** 用户尚未关闭过安装提示
- **THEN** 在适当时机显示安装提示按钮

#### Scenario: 用户已安装
- **WHEN** 应用检测到已在 standalone 模式运行
- **THEN** 不显示安装提示
