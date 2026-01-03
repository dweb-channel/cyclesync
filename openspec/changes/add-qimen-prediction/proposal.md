# Change: 添加奇门遁甲预测功能

## Why

CycleSync 目前使用 AI (智谱 GLM-4-Flash) 进行经期预测，但用户希望增加基于中国传统命理学——**奇门遁甲**的辅助预测和择日功能。奇门遁甲作为中国古代三式之一，在健康、择日等领域有独特的应用价值，可以为用户提供一个差异化的补充视角。

**核心价值**：
- 提供基于传统命理的健康时机分析
- 为用户提供"调理养生择日"功能
- 与现有 AI 预测形成互补，满足不同用户需求

## What Changes

### 新增功能

1. **奇门健康分析** - 基于当前时间的奇门盘，分析健康运势和注意事项
2. **养生择日** - 为看医生、服药、调理身体等活动推荐吉时
3. **周期相位分析** - 将经期阶段与奇门八门、九星结合分析

### 技术实现

- 新增 `services/qimen/` - 从 mingpan 提取的奇门核心模块
  - `FlyingRule.ts` - 飞盘式算法
  - `RotatingRule.ts` - 转盘式算法
  - `YinYangDunCalculator.ts` - 阴阳遁计算
  - `qimenService.ts` - 统一服务接口
- 新增 `hooks/useQimenPrediction.ts` - 奇门预测状态管理
- 新增 `components/dashboard/QimenInsightCard.tsx` - 奇门洞察卡片
- 新增 `components/modals/QimenDetailModal.tsx` - 详细奇门分析模态框
- 修改 `components/settings/SettingsView.tsx` - 添加奇门功能开关

### 架构设计

```
┌─────────────────────────────────────────────────┐
│                 React UI 层                      │
│  QimenInsightCard  |  QimenDetailModal          │
├─────────────────────────────────────────────────┤
│              React Hooks 层                      │
│           useQimenPrediction                    │
├─────────────────────────────────────────────────┤
│             Services 业务层                      │
│       services/qimen/ (纯前端实现)              │
│  ┌─────────────────────────────────────────┐   │
│  │  提取自 ChesterRa/mingpan src/core/     │   │
│  │  FlyingRule | RotatingRule | Calculator │   │
│  └─────────────────────────────────────────┘   │
├─────────────────────────────────────────────────┤
│              NPM 依赖                            │
│        lunar-javascript (日历基础)              │
└─────────────────────────────────────────────────┘
```

## Impact

- **Affected specs**: 新增 `qimen-prediction` capability
- **Affected code**:
  - `services/` - 新增 qimenService.ts
  - `hooks/` - 新增 useQimenPrediction.ts
  - `components/dashboard/` - 新增 QimenInsightCard.tsx
  - `components/modals/` - 新增 QimenDetailModal.tsx
  - `components/settings/SettingsView.tsx` - 添加功能开关
  - `types.ts` - 新增奇门相关类型定义

## Dependencies

- **NPM 包**:
  - `lunar-javascript` ^1.7.7 - 农历/干支/节气计算（无依赖，MIT 协议）

- **源码提取**:
  - `ChesterRa/mingpan` - 奇门遁甲核心模块（Apache 2.0 协议）
  - 提取路径: `src/core/qimen/`

## Considerations

### 用户体验
- 奇门功能作为**可选模块**，默认关闭
- 提供简化解读，避免专业术语过于晦涩
- 中英文双语支持

### 隐私
- 奇门预测仅需时间信息，无需额外用户数据
- 纯前端计算，**完全离线可用**
- 符合现有隐私优先原则

### 优势
- 无需后端服务，PWA 完整离线支持
- 算法经过验证，支持飞盘/转盘/拆补/茅山法
- TypeScript 类型完整

### 限制
- 奇门预测为辅助参考，明确提示"仅供参考，不作为医疗建议"
