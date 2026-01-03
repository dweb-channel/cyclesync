# Tasks: 添加奇门遁甲预测功能

## 1. 基础架构

- [ ] 1.1 在 `types.ts` 中添加奇门相关类型定义
- [ ] 1.2 在 `constants/` 中添加奇门常量和配置
- [ ] 1.3 在 `utils/translations.ts` 中添加奇门相关翻译

## 2. 服务层实现

- [ ] 2.1 创建 `services/qimenService.ts`
  - 封装 MCP mingpan 工具调用逻辑
  - 实现基础排盘接口
  - 实现择日查询接口
  - 实现结果解读转换

## 3. Hook 实现

- [ ] 3.1 创建 `hooks/useQimenPrediction.ts`
  - 管理奇门预测状态
  - 处理加载和错误状态
  - 实现缓存策略（避免重复请求）

## 4. UI 组件开发

- [ ] 4.1 创建 `components/dashboard/QimenInsightCard.tsx`
  - 显示今日奇门健康运势概览
  - 简化的吉凶提示
  - 点击展开详情
- [ ] 4.2 创建 `components/modals/QimenDetailModal.tsx`
  - 完整的奇门盘面显示
  - 健康相关格局解读
  - 养生择日建议列表
- [ ] 4.3 修改 `components/dashboard/DashboardView.tsx`
  - 集成 QimenInsightCard
  - 根据设置条件渲染

## 5. 设置与配置

- [ ] 5.1 修改 `components/settings/SettingsView.tsx`
  - 添加"启用奇门遁甲"开关
  - 添加功能说明文字
- [ ] 5.2 更新 `hooks/useSettings.ts`
  - 添加 `enableQimen` 设置项
- [ ] 5.3 更新存储层支持新设置

## 6. 测试

- [ ] 6.1 编写 `services/qimenService.test.ts`
- [ ] 6.2 编写 `hooks/useQimenPrediction.test.ts`
- [ ] 6.3 组件渲染测试

## 7. 文档与收尾

- [ ] 7.1 更新 `openspec/project.md` 添加奇门功能说明
- [ ] 7.2 验证构建和测试通过
