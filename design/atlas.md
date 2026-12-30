# 三维身体地图

网页版在“身体 → 身体地图”中按需加载 Three.js 与同源模型。拖动可旋转，滚轮或双指可缩放，按住 Shift 或切换手掌工具可平移。点击结构查看中英文名称和 FMA 编号，双击或使用“定位放大”观察局部。“部位目录”可搜索全模型。单独显示和逐项隐藏用于观察遮挡关系。关闭视图后释放图形资源。

## 来源与使用范围

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

- [原始数据库](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html)与[署名要求](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)。模型来自 BodyParts3D 4.0 的 isa_BP3D_4.0_obj_99.zip，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
- [Human Atlas 导出说明](https://github.com/ashemag/human-atlas/blob/1c38bf35c254a891200d3cedecfd57abebe83d8d/public/ATTRIBUTION.md)记录了单位、坐标轴转换与第一次减面。本站只使用名称、编号、几何数据。本地处理和交互代码见 scripts/ 与 src/data/atlas/。
- 当前为成年男性参考模型的运动教育子集。611 个可选网格对应 594 个不同的 FMA 编号，同名结构可有多个网格。含 334 个肌肉部件、229 个骨与牙齿部件、37 个软骨或椎间盘部件和 11 个其他结缔组织部件。并未包含全部结构，例如当前源清单缺少独立的背阔肌和腹直肌。简化后相邻表面可能有细缝或交叠。
- 26 个运动部位沿用 content/regions.json 的编号。部位标注使用参考姿势的导航点，点击模型用三维射线与可见网格相交。长骨的不同端可关联不同部位。颅骨和牙齿仅供定位。相关问题是按部位整理的阅读入口，不能从高亮区域推断疼痛原因。
- 仅 H5 启用三维。可主动切换二维，加载超时、图形上下文丢失、缺少 WebGL 2 时也会回到原有二维导航。原始三维数据不从外站实时加载。网站中可从图谱左下角打开完整来源说明，发布包同时保留 [ATTRIBUTION.txt](../src/static/body/ATTRIBUTION.txt)。

## 数据处理

上游模型使用米，Y 轴向上，X 正方向为人物自身左侧。保留原始 FJ 与 FMA 标识。依据结构名校正部分系统分类，包含胫骨前肌、腓骨肌、肩胛下肌等。参考 [StatPearls 小腿前群](https://www.ncbi.nlm.nih.gov/books/NBK539725/)和[肩胛下肌](https://www.ncbi.nlm.nih.gov/sites/books/NBK513344/)。FJ1469 和 FJ1469M 的位置与标称侧别相反，沿矢状面镜像并修正法线与绕序。同一部件内合并顶点，使用 meshoptimizer 简化，保留 439,230 个三角形。

atlas-v1.bin 经 gzip 封装。解压后依次为 SH01、四字节小端 JSON 长度、UTF-8 索引和各部件数据。坐标为 0.1 毫米单位的 Int16，面索引为 Uint16，归一化法线为 Int8，每段部件末尾对齐到两字节。界面可按解剖结构独立拾取，渲染时合并为不透明和半透明两组。只在视角、选中项或窗口大小变化时重绘。

## 复现

日常构建直接使用已提交的压缩模型。需要重新生成时，将[固定版本的模型](https://github.com/ashemag/human-atlas/tree/1c38bf35c254a891200d3cedecfd57abebe83d8d/public/models)中的 atlas.json 和 body-N.bin 放至同一临时目录。N 取 0、1、2、3、4、5、11、12、13。若使用 .gz 文件，先解压。首次导入已逐一按上游 Git blob 标识核对源文件。

从仓库根目录运行下列命令，将最后一个参数换成本地数据目录。

```sh
npm ci
node scripts/pack-atlas.mjs /path/to/models
npm test
npm run build:h5
```

测试覆盖二进制完整性、侧别、可定位的肌肉参考、跨关节映射、部位与问题库的一致性，以及对实际网格的正面、背面、图层切换、隐藏和隔离拾取。
