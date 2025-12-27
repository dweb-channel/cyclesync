# Project Context

## Purpose

CycleSync 是一款智能经期追踪 PWA 应用，旨在：
- 帮助用户记录和追踪月经周期
- 使用 AI 预测下次经期和排卵日期
- 提供离线优先的使用体验
- 安全存储敏感健康数据

## Tech Stack

### 前端
- **React 19** - UI 框架
- **TypeScript 5.8** - 类型安全
- **Vite 6** - 构建工具
- **vite-plugin-pwa** - PWA 支持

### 数据存储
- **IndexedDB** (via `idb`) - 主要数据存储
- **localStorage** - 回退存储
- **Web Crypto API** - API Key 加密

### AI 集成
- **智谱 GLM-4-Flash** - AI 预测服务
- **jose** - JWT 令牌生成

## Project Conventions

### Code Style

- **语言**：TypeScript 严格模式
- **命名规范**：
  - 组件：PascalCase（如 `DayDetailModal.tsx`）
  - 工具函数：camelCase（如 `formatDate`）
  - 常量：UPPER_SNAKE_CASE（如 `MS_PER_DAY`）
  - 类型/接口：PascalCase（如 `CycleEvent`）
- **文件组织**：功能模块化（`utils/`、`services/`、`hooks/`、`components/`）
- **导入顺序**：React → 第三方库 → 内部模块 → 类型

### Architecture Patterns

```
src/
├── components/       # React UI 组件
│   ├── calendar/     # 日历相关
│   ├── dashboard/    # 仪表盘
│   ├── layout/       # 布局组件
│   ├── modals/       # 模态框
│   └── settings/     # 设置页面
├── hooks/            # React Hooks（状态管理）
├── services/         # 业务逻辑
│   ├── crypto/       # 加密相关
│   └── storage/      # 数据存储
├── utils/            # 纯工具函数
│   └── adapters/     # 数据格式适配器
├── constants/        # 常量定义
└── types.ts          # 类型定义
```

**设计原则**：
- **SOLID** - 单一职责、开闭原则等
- **DRY** - 公共逻辑提取到工具函数
- **KISS** - 简单优先，避免过度工程

### Testing Strategy

- **框架**：Vitest + Testing Library
- **覆盖范围**：
  - `utils/` - 100% 覆盖核心计算函数
  - `services/` - 关键业务逻辑测试
  - `hooks/` - React Hook 测试（TODO）
- **运行命令**：
  - `npm test` - 监听模式
  - `npm run test:run` - 单次运行
  - `npm run test:coverage` - 覆盖率报告

### Git Workflow

- **分支策略**：main 为主分支，feature/* 为功能分支
- **提交规范**：
  - feat: 新功能
  - fix: Bug 修复
  - refactor: 代码重构
  - docs: 文档更新
  - test: 测试相关

## Domain Context

### 经期周期术语

| 术语 | 说明 |
|------|------|
| 周期长度（Cycle Length） | 从一次经期第一天到下次经期第一天的间隔，通常 21-35 天 |
| 经期长度（Period Length） | 月经持续天数，通常 3-7 天 |
| 排卵日（Ovulation） | 通常在下次经期前 14 天 |
| 受孕窗口（Fertile Window） | 排卵日前 4 天到后 1 天 |

### 周期阶段

1. **月经期（Menstrual）** - 第 1-5 天
2. **卵泡期（Follicular）** - 经期后到排卵前
3. **排卵期（Ovulation）** - 约第 14 天
4. **黄体期（Luteal）** - 排卵后到下次经期

## Important Constraints

### 隐私与安全
- API Key 必须加密存储（AES-GCM）
- 用户数据仅存储在本地
- 不收集任何遥测数据

### PWA 要求
- 必须支持离线使用
- Service Worker 缓存静态资源
- 支持安装到主屏幕

### 兼容性
- 支持现代浏览器（Chrome 90+、Safari 14+、Firefox 90+）
- 优先移动端体验
- 需要 Web Crypto API 支持

## External Dependencies

### 智谱 AI API
- **端点**：`https://open.bigmodel.cn/api/paas/v4/chat/completions`
- **模型**：`glm-4-flash`
- **认证**：JWT 令牌（API Key + Secret）
- **用途**：经期预测和健康建议

### 存储层
- **IndexedDB**：主要持久化存储
- **localStorage**：降级回退和快速同步读取
- **数据库名**：`cyclesync-db`
- **存储项**：`events`、`settings`、`secrets`
