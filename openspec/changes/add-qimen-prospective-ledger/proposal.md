# Change: 增加奇门预测前瞻账本

## Why

当前应用只计算并展示最新奇门预测，没有保存用户当时实际看到的模型版本、预测日期和候选范围。后续算法或历史数据变化会覆盖计算上下文，无法用下一次真实经期客观验收前瞻误差，也容易把同一数据集反复调参误当成准确率提升。

## What Changes

- 为每次实际展示的奇门预测保存本地、带模型版本的前瞻快照。
- 初始预测每个周期只保存一次；晚到重估每天最多保存一次；已有快照不得被重算覆盖。
- 录入下一次经期开始日后，自动结算对应快照的绝对误差。
- 晚于实际经期才补录的数据标记为回填样本，不纳入前瞻准确率。
- 导入或重置整套周期数据时清空账本，避免不同数据集互相污染。

## Impact

- Affected specs: `qimen-prediction`
- Affected code:
  - `services/qimen/cyclePredictionTypes.ts`
  - `services/qimen/predictionLedger.ts`
  - `services/storage/db.ts`
  - `services/storage/qimenPredictionStorage.ts`
  - `hooks/useQimenCycleAnalysis.ts`
  - `App.tsx`
- Privacy: 所有预测快照和真实日期仅保存在本机，不发送网络请求。
