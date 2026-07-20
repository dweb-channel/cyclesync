# Project Context

## Purpose

CycleSync 是一款智能经期追踪 PWA 应用，旨在：

- 帮助用户记录和追踪月经周期
- 使用十二时辰聚合的奇门信号独立预测下次月经开始日
- 使用 AI 预测下次经期和排卵日期
- 提供离线优先的使用体验
- 安全存储敏感健康数据

**核心特点**：

- **隐私优先** - 数据完全本地存储，加密 API Key，无服务器上传
- **AI 增强** - 智谱 GLM-4-Flash 分析历史数据 + PMS 症状信号
- **奇门预测** - 本地聚合十二时辰信号，以历史走查和不可覆盖的前瞻账本校准数据状态
- **离线可用** - PWA 完整支持，可安装到主屏幕
- **双语支持** - 中英文界面切换

## Tech Stack

### 前端

- **React 19.2.3** - UI 框架
- **TypeScript 5.8** - 类型安全
- **Vite 6.2.0** - 构建工具
- **vite-plugin-pwa 1.2.0** - PWA 支持
- **Tailwind CSS (CDN)** - 原子化样式
- **lucide-react 0.561.0** - SVG 图标库

### 数据存储

- **IndexedDB** (via `idb 8.0.3`) - 主要数据存储
- **localStorage** - 快速读取和降级存储
- **Web Crypto API** - API Key AES-GCM 加密

### AI 集成

- **智谱 GLM-4-Flash** - AI 预测服务
- **jose 5.2.3** - JWT 令牌生成

### 测试

- **Vitest 4.0.16** - 测试框架
- **@testing-library/react** - 组件测试

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    CycleSync PWA                     │
├─────────────────────────────────────────────────────┤
│                  React 19 UI 层                      │
│  ┌──────────────────────────────────────────────┐   │
│  │  App.tsx (全局状态编排)                      │   │
│  │  ├─ Dashboard  (仪表板)                      │   │
│  │  ├─ Calendar   (日历)                        │   │
│  │  └─ Settings   (设置)                        │   │
│  └──────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────┤
│           React Hooks 层 (状态管理)                  │
│  ├─ useSettings        (用户设置)                   │
│  ├─ useCycleData       (周期事件)                   │
│  ├─ useCycleCalculation(周期分析)                   │
│  ├─ useAiPrediction    (AI 预测)                    │
│  ├─ useQimenCycleAnalysis (奇门经期预测)            │
│  ├─ useOnlineStatus    (离线检测)                   │
│  └─ useServiceWorker   (SW 管理)                    │
├─────────────────────────────────────────────────────┤
│            Services 业务逻辑层                       │
│  ├─ aiService.ts       (GLM API 调用)               │
│  ├─ qimen/             (奇门排盘、日级聚合与验收)   │
│  ├─ crypto/            (AES-GCM 加密)               │
│  └─ storage/           (事件、设置与预测账本持久化) │
├─────────────────────────────────────────────────────┤
│             Utils 工具层                             │
│  ├─ dateUtils.ts       (日期操作)                   │
│  ├─ cycleUtils.ts      (周期计算)                   │
│  ├─ validation.ts      (数据校验)                   │
│  └─ translations.ts    (多语言)                     │
├─────────────────────────────────────────────────────┤
│              Constants 常量层                        │
│  └─ cycle.constants.ts (无魔法数字)                 │
└─────────────────────────────────────────────────────┘
```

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
/
├── components/       # React UI 组件
│   ├── calendar/     # 日历相关
│   │   ├── Calendar.tsx
│   │   └── useDayStatus.ts
│   ├── dashboard/    # 仪表盘
│   │   ├── DashboardView.tsx
│   │   ├── AiPredictionCard.tsx
│   │   └── QuickStatsGrid.tsx
│   ├── layout/       # 布局组件
│   │   ├── AppShell.tsx
│   │   ├── Header.tsx
│   │   └── BottomNav.tsx
│   ├── modals/       # 模态框
│   │   ├── DayDetailModal.tsx
│   │   └── AiInsightModal.tsx
│   ├── settings/     # 设置页面
│   │   ├── SettingsView.tsx
│   │   ├── ApiKeyConfig.tsx
│   │   └── DataManagement.tsx
│   └── pwa/          # PWA 组件
│       ├── OfflineIndicator.tsx
│       └── UpdatePrompt.tsx
├── hooks/            # React Hooks（状态管理）
│   ├── useAiPrediction.ts
│   ├── useCycleData.ts
│   ├── useCycleCalculation.ts
│   ├── useSettings.ts
│   ├── useOnlineStatus.ts
│   └── useServiceWorker.ts
├── services/         # 业务逻辑
│   ├── aiService.ts  # AI 预测服务
│   ├── crypto/       # 加密相关
│   │   ├── encryption.ts
│   │   └── deviceFingerprint.ts
│   └── storage/      # 数据存储
│       ├── db.ts
│       ├── apiKeyStorage.ts
│       ├── cycleStorage.ts
│       ├── settingsStorage.ts
│       └── migration.ts
├── utils/            # 纯工具函数
│   ├── dateUtils.ts
│   ├── cycleUtils.ts
│   ├── validation.ts
│   ├── translations.ts
│   └── adapters/     # 数据格式适配器
├── constants/        # 常量定义
│   └── cycle.constants.ts
├── types.ts          # 类型定义
├── App.tsx           # 主应用组件
└── index.tsx         # 入口文件
```

**设计原则**：

- **SOLID** - 单一职责、开闭原则等
- **DRY** - 公共逻辑提取到工具函数和常量
- **KISS** - 简单优先，避免过度工程

## Core Data Types

```typescript
// 周期事件
interface CycleEvent {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'period_start' | 'period_end' | 'symptom';
  symptoms?: string[]; // PMS 症状
  mood?: string[]; // 情绪记录
  note?: string; // 用户备注
  flow?: string; // 月经量
}

// AI 预测结果
interface AiCyclePrediction {
  nextPeriodDate: string; // 预测日期
  predictedCycleLength: number; // 预测周期长度
  confidence: 'high' | 'medium' | 'low';
  reasoning: string; // 预测说明
  relativeDate: string; // "明天"、"3天后"等
  symptomAnalysis?: string; // PMS 分析
}

// 用户设置
interface UserSettings {
  avgCycleLength: number; // 默认 28 天
  avgPeriodLength: number; // 默认 5 天
  language: 'en' | 'zh'; // 语言选择
}

// 周期阶段
type Phase = 'Menstrual' | 'Follicular' | 'Ovulation' | 'Luteal';
```

## Key Constants

```typescript
// cycle.constants.ts
DAYS_BEFORE_OVULATION = 14; // 排卵日距下次经期天数
FERTILE_WINDOW_START = 4; // 受孕窗口开始（排卵前天数）
FERTILE_WINDOW_END = 1; // 受孕窗口结束（排卵后天数）
MIN_VALID_CYCLE_LENGTH = 15; // 最短有效周期
MAX_VALID_CYCLE_LENGTH = 60; // 最长有效周期
DEFAULT_CYCLE_LENGTH = 28; // 默认周期长度
DEFAULT_PERIOD_LENGTH = 5; // 默认经期长度
MS_PER_DAY = 86400000; // 毫秒/天
AI_PREDICTION_DEBOUNCE_MS = 2000; // AI 预测防抖延迟
AI_PREDICTION_DATA_WINDOW = 60; // AI 分析数据窗口（天）
MIN_EVENTS_FOR_PREDICTION = 2; // 最小预测事件数
```

## Testing Strategy

- **框架**：Vitest + Testing Library
- **覆盖范围**：
  - `utils/` - 100% 覆盖核心计算函数
  - `services/` - 关键业务逻辑测试
  - `hooks/` - React Hook 测试（TODO）
- **运行命令**：
  - `npm test` - 监听模式
  - `npm run test:run` - 单次运行
  - `npm run test:coverage` - 覆盖率报告

## Git Workflow

- **分支策略**：main 为主分支，feature/\* 为功能分支
- **提交规范**：
  - feat: 新功能
  - fix: Bug 修复
  - refactor: 代码重构
  - docs: 文档更新
  - test: 测试相关

## Domain Context

### 经期周期术语

| 术语                       | 说明                                                  |
| -------------------------- | ----------------------------------------------------- |
| 周期长度（Cycle Length）   | 从一次经期第一天到下次经期第一天的间隔，通常 21-35 天 |
| 经期长度（Period Length）  | 月经持续天数，通常 3-7 天                             |
| 排卵日（Ovulation）        | 通常在下次经期前 14 天                                |
| 受孕窗口（Fertile Window） | 排卵日前 4 天到后 1 天                                |

### 周期阶段

1. **月经期（Menstrual）** - 第 1-5 天
2. **卵泡期（Follicular）** - 经期后到排卵前
3. **排卵期（Ovulation）** - 约第 14 天
4. **黄体期（Luteal）** - 排卵后到下次经期

### PMS 症状信号

AI 预测会分析以下症状作为经期临近信号：

- 乳房胀痛
- 情绪波动
- 腹痛/痉挛
- 头痛
- 疲劳

## Important Constraints

### 隐私与安全

- API Key 必须加密存储（AES-GCM）
- 基于设备指纹的密钥派生
- 用户数据仅存储在本地
- 不收集任何遥测数据
- 开源代码完全可审计

### PWA 要求

- 必须支持离线使用
- Service Worker 缓存静态资源
- 支持安装到主屏幕
- 自动更新检查和提示
- Workbox 缓存策略：
  - CacheFirst: Tailwind CDN (30天)、Google Fonts (1年)、ESM.sh (30天)

### 兼容性

- 支持现代浏览器（Chrome 90+、Safari 14+、Firefox 90+）
- 优先移动端体验
- 需要 Web Crypto API 支持
- 需要 IndexedDB 支持

## External Dependencies

### 智谱 AI API

- **端点**：`https://open.bigmodel.cn/api/paas/v4/chat/completions`
- **模型**：`glm-4-flash`
- **认证**：JWT 令牌（API Key + Secret）
- **用途**：经期预测和健康建议
- **调用时机**：周期事件变化时自动触发（2秒防抖）

### CDN 依赖

- **Tailwind CSS**：`https://cdn.tailwindcss.com`
- **Google Fonts**：Inter 字体
- **ESM.sh**：部分 ES 模块

### 存储层

- **IndexedDB**：主要持久化存储
- **localStorage**：降级回退和快速同步读取
- **数据库名**：`cyclesync-db`
- **存储表**：`events`、`settings`、`secrets`

## Deployment

### GitHub Pages

- **部署路径**：`https://dweb-channel.github.io/cyclesync/`
- **构建命令**：`npm run build`
- **输出目录**：`dist/`
- **Vite base 配置**：`/cyclesync/`

### PWA Manifest

```json
{
  "name": "CycleSync - Smart Period Tracker",
  "short_name": "CycleSync",
  "theme_color": "#f43f5e",
  "background_color": "#fff1f2",
  "display": "standalone",
  "orientation": "portrait"
}
```

## Code Statistics

| 指标                  | 数值      |
| --------------------- | --------- |
| 总源代码行数          | ~4,700 行 |
| TypeScript/TSX 文件数 | 54 个     |
| React 组件            | 15+ 个    |
| 自定义 Hooks          | 7 个      |
| Service 模块          | 3 个      |
| 工具函数模块          | 6 个      |
