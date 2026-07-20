# CycleSync - 智能经期追踪应用

> **完整规范文档**: [openspec/project.md](./openspec/project.md)

## 项目概述

CycleSync 是一款**隐私优先、奇门预测与 AI 分析结合**的 PWA 经期追踪应用。

**核心特点**：奇门独立预测 | 本地走查与前瞻验收 | AI 健康分析 | 隐私优先 | 离线可用

## 技术栈

| 类别 | 技术            | 版本   |
| ---- | --------------- | ------ |
| 框架 | React           | 19.2.3 |
| 语言 | TypeScript      | 5.8    |
| 构建 | Vite            | 6.2.0  |
| PWA  | vite-plugin-pwa | 1.2.0  |
| 存储 | IndexedDB (idb) | 8.0.3  |
| 测试 | Vitest          | 4.0.16 |

## 快速开始

```bash
npm install      # 安装依赖
npm run dev      # 开发模式
npm run build    # 构建生产版本
npm test         # 运行测试
```

## 架构概览

```
┌─────────────────────────────────────────────────┐
│                 React UI 层                      │
│    Dashboard  |  Calendar  |  Settings          │
├─────────────────────────────────────────────────┤
│              React Hooks 层                      │
│  useCycleData | useQimenCycleAnalysis | useAI   │
├─────────────────────────────────────────────────┤
│             Services 业务层                      │
│      qimen | aiService | crypto | storage       │
├─────────────────────────────────────────────────┤
│              Utils 工具层                        │
│   dateUtils | cycleUtils | validation           │
└─────────────────────────────────────────────────┘
```

## 项目结构

```
/
├── components/    # React UI 组件
├── hooks/         # React Hooks（状态管理）
├── services/      # 业务逻辑（奇门预测、AI、加密、存储）
├── utils/         # 纯工具函数
├── constants/     # 常量定义
└── types.ts       # 类型定义
```

## 代码规范

- **设计原则**：SOLID、DRY、KISS
- **提交规范**：feat / fix / refactor / docs / test

---

详细的数据类型、常量定义、领域知识、部署配置等请参阅 [openspec/project.md](./openspec/project.md)。
