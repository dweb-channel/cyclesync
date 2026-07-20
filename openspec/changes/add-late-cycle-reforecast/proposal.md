# Change: 增加晚到周期条件重估

## Why

当前预测会删除今天之前的候选日并重新寻峰，导致原预测窗口内日期每天向后滚动，常退化为“预测今天”。这既不稳定，也没有利用“截至今天仍未记录经期”这一条件信息。

## What Changes

- 初始预测始终使用完整候选窗口，不再按今天截断，保证日期稳定。
- 当今天已超过原奇门预测日且尚无新经期记录时，只使用历史中周期长度不短于当前已过天数的样本计算条件中心。
- 晚到重估保留窄奇门候选窗口，并单独执行无泄漏历史走查。
- UI 明确区分初始预测和晚到重估，展示对应回测误差。
- 未获得新的前瞻样本前，不因本轮重复研究把整体状态升级为已验证。

## Impact

- Affected specs: `qimen-prediction`
- Affected code:
  - `services/qimen/predictionMetrics.ts`
  - `services/qimen/cyclePrediction.ts`
  - `services/qimen/cyclePredictionTypes.ts`
  - `services/qimen/lateCyclePrediction.ts`
  - `components/dashboard/QimenCycleCard.tsx`
- Privacy: 条件重估只使用本地历史周期长度和本地奇门计算。
