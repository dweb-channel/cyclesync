# Change: 约束奇门候选窗口并落实盘式差异

## Why

真实人工记录回测显示，当前 15–60 天全区间寻峰的奇门 MAE 为 15.45 天，明显差于平均周期基线的 8.00 天；同时转盘和飞盘没有进入不同布局分支。

## What Changes

- 使用预测时点之前的有效周期均值确定候选中心，不参与最终候选日评分。
- 使用历史内层回测从有限半径集合中选择候选窗口，奇门在窗口内决定最终日期。
- 将盘式传入九宫布局，转盘使用八宫旋转，飞盘使用九宫飞布。
- 保持原有准确率门禁；全量走查未达标时继续显示实验性，不因单一数据集调参而标记已验证。
- 展示奇门 MAE 与平均周期基线 MAE，便于用户直接比较。

## Impact

- Affected specs: `qimen-prediction`
- Affected code:
  - `services/qimen/layout.ts`
  - `services/qimen/rotatingLayout.ts`
  - `services/qimen/index.ts`
  - `services/qimen/predictionCore.ts`
  - `services/qimen/predictionMetrics.ts`
  - `services/qimen/cyclePrediction.ts`
  - `components/dashboard/QimenCycleCard.tsx`
- Privacy: 回测和窗口校准仍全部在浏览器本地完成。
