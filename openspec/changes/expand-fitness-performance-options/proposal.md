## Why

“健身运动表现”每个模块只有五个固定动作，器械、场地或能力条件不匹配时无法找到同用途替代，容易把动作库的丰富度误解为每次训练的必做量。

## What Changes

- 为 A/C/B 模块分别新增至少 8/8/4 个独立运动表现动作，总计至少 20 个；每个动作具备完整指导、注意事项、来源和本地配图。
- 每个模块仍默认推荐约五个动作，新增候选按训练用途关联至默认动作位，用户可逐位替换，不增加单次默认训练量。
- 每模块替换选择保存在本机；允许恢复该模块默认组合，旧本地数据与其他专项不变。
- 动作库可搜索和浏览新增动作，提供回归/进阶及停练条件。

## Capabilities

### New Capabilities

- `fitness-performance-options`: 健身运动表现动作候选、逐位替换和本地保存。

### Modified Capabilities

无。

## Impact

涉及 `content/performance-*.json`、`content/functional-programs.json`、`src/data/`、训练页、工作区本地存储、动作配图和内容/交互测试。不引入后端或新运行时依赖。
