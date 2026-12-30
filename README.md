# SportsHealth · 运动康复 / 功能性训练平台

面向个人自我管理的运动康复内容工作台。通过「今日 / 身体 / 动力链 / 训练」四个入口，整理关注问题、下一步动作、可能的跨部位关联与训练进度。界面以手机阅读为主，并在桌面端切换为有边界的多栏布局。

- **三维身体地图**支持拖动旋转、缩放、透视、隐藏和单独显示。可从 26 个部位查看相关问题，或搜索中英文结构名和 FMA 编号。
- **身体问题**覆盖 26 个部位和 27 条内容，支持按部位、症状、别名、英文或拼音检索。每项都有就医信号、自我观察、需要区分的情况和恢复训练建议。
- **动力链**将 47 条观察关系分成个人观察、资料支持、需验证三类。详情页从两端展示关联，个人图仅连接已关注的问题。六个场景可以独立预览，不会更改关注或打卡。方向只用于安排观察顺序。
- **动作库**有 68 个动作，可点图放大。[谭成义教学选读](https://zyh1690.github.io/SportsHealth/#/pages/training/training?mode=library&category=picks)复用五张动作卡，公开教学及跟练评论用于说明选题，本站另列动作资料与参考起始量。
- **训练结构**：提供不分化、二分化、默认胸/腿/背三分化、四分化、五分化五种模板；「今日」与当前模板同步。训练日准备与个人康复分开，个人任务按上肢/下肢/全身主题匹配、去除重复并限制为最多 3 项。
- **专项功能**：提供跑步、HYROX、健身运动表现三个专区。健身专区以爆发力与力量传递、全身协调与负重移动为主，多方向落地减速为可选补充，不把热身动作当成主体。
- **健身动作替换**：A/C/B 模块各默认 5 个动作；新增 8/8/4 个按用途关联的候选，可逐位替换、分模块保存在本机并恢复默认。候选不是每次训练的额外必做量。
- **技术栈**：uni-app（Vue3）一套代码输出 H5 / 微信小程序 / App。
- **内容源**位于 `content/`，使用结构化 JSON 存放部位、身体问题、肌肉、动作指导、视频与计划。
- **本地优先**：首次打开为空白工作台。关注项、训练模板、专项目标和按自然日记录的完成状态仅保存在当前浏览器；完成记录保留最近 28 个日期。

## 目录

```
content/              内容数据（纯 JSON，无后端，CMS 替换点）
  types.ts            TypeScript 数据模型（地基 / 契约）
  regions.json        身体部位 + 人体图热区坐标
  conditions.json     身体问题（症状/自测/鉴别提示/危险信号/康复/预防/动力链关联）
  muscles.json        肌肉参考，regionId 为空时只供查阅
  chain-scenarios.json  场景观察提示与问题 ID
  strength-picks.json   教学选读、关键词和外部资料
  exercises.json      基础康复与功能动作
  performance-exercises.json  22 个专项运动表现动作
  fitness-performance-options.json  20 个健身运动表现替换动作与候选映射
  exercise-guidance.json      基础动作的结构化指导
  performance-guidance.json   专项动作的目的/剂量/侧别/进退阶/停止条件/来源
  training-splits.json        五种训练分化模板及每周安排
  functional-programs.json    跑步 / HYROX / 健身运动表现模块
  videos.json         视频链接（B站等，外链跳转）
  plan.json           既有训练计划
src/
  components/BodyMap.vue      人体图选点（2D 热区，跨端一致）
  components/ConditionCard.vue
  components/ExerciseCard.vue
  data/index.js       数据加载 + 查询/检索/关联 helper
  stores/             版本化的本地工作台状态
  pages/              今日 / 身体 / 动力链 / 训练 / 问题详情
  static/exercises/   项目自有的 WebP/JPEG 动作教学图
  utils/url.js        跨端打开视频链接
```

## 运行（H5 开发）

```bash
npm install
npm run dev:h5      # 浏览器打开 http://localhost:5173
npm test            # 内容关联、训练逻辑、本地存储与静态资源
npm run build:h5    # GitHub Pages 生产构建
```

微信小程序：`npm run dev:mp-weixin`，再用 HBuilderX / 微信开发者工具打开 `dist/dev/mp-weixin`。
App：HBuilderX 运行到手机或模拟器（`npm run dev:app` 由 HBuilderX 触发）。

## 数据字段速览（详见 content/types.ts）

| 实体 | 关键字段 |
|---|---|
| 身体问题 Condition | name, aliases(搜索), symptoms(症状), selfTest(自测), differentialNotes(鉴别提示), redFlags(危险信号), rehabExercises, prevention, **upstreamCauses / downstreamSymptoms(动力链)** |
| 动作 Exercise | name, category, difficulty, cues(要点), commonErrors, videos |
| 分化模板 TrainingSplit | frequency, audience, advantages, tradeoffs, recovery, days |
| 专项 Track / Module | audience, purpose, duration, frequency, placement, exercises(含逐项用途) |
| 视频 Video | title, url(B站), verified(是否人工核验) |
| 场景 ChainScenario | name, observation, conditionIds |
| 选读 StrengthPicks | title, summary, note, items |

标记 `manualExerciseSelection` 的问题保留详情与关联清单，关注后不自动生成个人康复任务。当天训练模板仍按原安排展示，需自行判断是否适合当前恢复阶段。

## 人体图数据来源与署名

网页版默认使用 [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) 的三维数据子集。[处理过程和复现说明](design/atlas.md)记录了原始版本、压缩方式、校正及限制。

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

二维备用图为 AI 生成的部位导航示意，不能用于精确解剖定位。训练图的替换原因、保留范围和生成提示词见[训练图核对记录](design/exercise-image-review.md)。

肌肉名称与编号来自 BodyParts3D 4.0 经 [Human Atlas](https://github.com/ashemag/human-atlas) 整理的数据，沿用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本项目调整了中文分组、侧别与部位链接。分组参考 OpenStax 的[头颈和背部](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-3-axial-muscles-of-the-head-neck-and-back)、[躯干与盆底](https://openstax.org/books/anatomy-and-physiology/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax)、[上肢](https://openstax.org/books/anatomy-and-physiology/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs)、[下肢](https://openstax.org/books/anatomy-and-physiology/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs)和[心脏](https://openstax.org/books/anatomy-and-physiology/pages/19-1-heart-anatomy)章节。部位入口只供浏览，不能据此推断疼痛来源。

## 免责声明

本应用仅供自我记录和一般运动教育，不能替代个体诊疗。请先阅读每个问题页的就医提示。外部教学及讨论链接跳转至第三方平台，可能需要登录。
