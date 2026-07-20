# Change: 使用晚到历史校准晚到奇门权重

## Why

当前晚到重估虽然使用条件周期中心，但奇门权重仍由普通周期中心附近的样本校准，训练目标与晚到场景不一致。严格嵌套历史走查显示，改用更早历史中“原预测已经错过”的晚到样本校准，可降低晚到 MAE，且无需改变初始预测。

## What Changes

- 从每个训练历史内部构造晚到专用校准样本，只包含原奇门预测早于真实开始日的周期。
- 每条晚到样本使用当时可见的历史计算条件中心和候选日，不使用当前目标或未来周期。
- 当前晚到预测和每个外层晚到回测折都只用其此前的晚到样本校准权重。
- 晚到专用校准允许把持续误导的指标降为 0；初始权重仍保持原正权重搜索范围。
- 初始预测的周期中心、候选半径、权重校准和置信度门槛保持不变。
- 预测公式版本升级为 `qimen-cycle-v4`，使前瞻账本保留 v3 和 v4 的独立快照。

## Impact

- Affected specs: `qimen-prediction`
- Affected code:
  - `services/qimen/cyclePrediction.ts`
  - `services/qimen/lateCyclePrediction.ts`
  - `services/qimen/cyclePredictionTypes.ts`
  - `services/qimen/predictionCore.ts`
  - related tests and accuracy documentation
- Privacy: 继续只使用本地周期历史和本地奇门计算。
