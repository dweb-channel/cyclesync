# Change: 提升奇门经期预测准确率

## Why

当前经期气血分析依赖外部 AI 预测日期，并固定使用午时时盘扫描，无法作为独立且可验证的奇门预测能力。置信度也没有历史回测依据。

## What Changes

- 奇门独立扫描最近一次月经后第 15 至 60 天的候选日期。
- 每个候选日聚合 12 个时辰的奇门指标，生成稳定的日级特征。
- 使用用户历史月经首日进行无数据泄漏的走查回测和本地权重校准。
- 以回测 MAE 和前后 2 天命中率生成数据置信度。
- 奇门主导最终日期；统计周期只作为准确率基线，AI 不参与日期计算。
- 更新 Hook 和最小展示，明确数据不足、实验性和已验证状态。

## Impact

- Affected specs: `qimen-prediction`
- Affected code:
  - `services/qimen/`
  - `hooks/useQimenCycleAnalysis.ts`
  - `components/dashboard/QimenCycleCard.tsx`
  - `App.tsx`
- Privacy: 所有回测与校准仍在浏览器本地完成，不新增数据上传。
