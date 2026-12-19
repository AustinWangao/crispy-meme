# Visio 论文绘图 Skill — 使用说明书

> 版本：v1.1.1（上游） + 本地补丁 3 项
> 安装位置：`/data/user/skills/visio-image-rebuilder/`
> 上游仓库：`github.com/pengjunchi0/codex-visio-paper-figure-skill`（MIT，源 commit `bd6e7d2`）
> 安装状态：**已装、已被识别**（本会话技能列表已出现 `visio-image-rebuilder`）

---

## 0. 先读这一句

**它不是一个"一键把图片转成 Visio"的工具，而是一套"教 Agent 用 Visio 原生形状重画图"的作业指导书 + 绘图脚本骨架。**

真正的执行末端是 **Microsoft Visio 本身**。没有 Visio，它连一条线都画不出来。

| 你在哪台机器 | 能做到什么 |
|---|---|
| 当前这台 Linux 容器（无 Visio、无 Windows） | 只能读规范、生成脚本草稿、检查 `.vsdx` 包结构（部分可跑）。**不能出图。** |
| Windows + 正版 Visio + PowerShell | 完整可用：重建图、改配色字体、导出 PNG/SVG/PDF/PPTX |
| Windows 无 Visio | 只能做包结构检查与 XML 级小改动 |

---

## 1. 适用场景（先判断该不该用它）

**适合**

- 把 PNG / JPG / 截图 / AI 生成图，重建成**可逐块编辑**的 `.vsdx` 论文配图
- 模型框架图、算法流程图、系统架构图、多面板组合图（Panel A/B/C）
- 已有 `.vsdx` 按参考图换配色、换字体、调模块结构，但**保持布局**
- 统一论文风格：Times New Roman、固定配色、统一线宽圆角
- 检查某个 `.vsdx` 是不是"偷偷把整张参考图贴进去冒充还原"
- 从同一份 `.vsdx` 一次性导出 PNG / SVG / PDF / PPTX

**不适合（作者本人也划了界）**

- 含真实数据结果的图（折线、柱状、热图有实测值）→ 用脚本或绘图库画，别用它描
- 只是想把图片插进 Visio 页面
- 只需要抠图、美化、图片编辑
- 不要求可编辑的纯位图复刻
- 没有 Visio 的环境想"跑一下试试"

---

## 2. 三种典型任务的调用话术

装好之后，在 Windows 上的 Codex / Trae 会话里，用中文说清"输入、输出、约束"三件事即可，不必写命令。

**① 图片 → 可编辑 Visio（重建）**

```text
使用 visio-image-rebuilder，按 C:\work\ref\fig3.png 重建 C:\work\fig3.vsdx。
要求：最终是 Visio 原生形状（矩形/文本/连线/分组），禁止整图嵌入；
     字体 Times New Roman，页面 16×9 英寸；
     导出 PNG、SVG、PDF、PPTX 到 C:\work\exports。
```

**② 已有 vsdx 改风格（不动布局）**

```text
使用 visio-image-rebuilder，把这个 C:\work\fig3.vsdx 按 ref.png 的配色改一遍，
保持所有模块位置不变，只改填充色、线色、字体和线宽；导出 PDF 预览和 PPTX。
```

**③ 只做体检（查是否整图嵌入）**

```text
使用 visio-image-rebuilder，检查 C:\work\fig3.vsdx 是否只是嵌入了整张 PNG。
如果是，请改成原生形状重建；如果否，把形状数、页面尺寸、每张位图的像素尺寸报给我。
```

---

## 3. 命令模板（Windows PowerShell，可直接抄）

### 3.1 只体检 / 只导出（不改文件，最安全，建议先跑这个）

```powershell
powershell -ExecutionPolicy Bypass -File `
  "C:\Users\<你>\.trae\skills\visio-image-rebuilder\scripts\visio_page_tools.ps1" `
  -VsdxPath "C:\work\fig3.vsdx" `
  -ExportFormats png,svg,pdf,pptx `
  -OutputDir "C:\work\exports" `
  -InspectPackage
```

> 脚本路径请按你实际安装位置替换。加 `-Backup` 会先备份。

### 3.2 重建并导出（会清空目标页并重画）

```powershell
powershell -ExecutionPolicy Bypass -File `
  "...\scripts\visio_rebuild_scaffold.ps1" `
  -VsdxPath "C:\work\fig3.vsdx" `
  -PageW 16 -PageH 9 `
  -RefW 1600 -RefH 900 `
  -FontName "Times New Roman" `
  -PreviewPath "C:\work\exports\fig3.png" `
  -ExportFormats svg,pdf,pptx `
  -OutputDir "C:\work\exports"
```

**参数含义**

| 参数 | 含义 | 怎么定 |
|---|---|---|
| `-VsdxPath` | 目标母版文件 | 必须已存在（脚本会打开它再清空页面） |
| `-PageW / -PageH` | 输出页面尺寸（英寸） | 与期刊栏宽匹配，16×9 / 10×7.5 常用 |
| `-RefW / -RefH` | 参考图像素尺寸 | 直接填原图宽高，用于坐标换算 |
| `-FontName` | 全图字体（本地新增） | 默认 Times New Roman |
| `-PreviewPath` | PNG 预览输出 | **不要**同时再请求 `png`，会互相覆盖 |
| `-ExportFormats` | svg,pdf,pptx | 可任意子集 |
| `-OutputDir` | 导出目录 | 不存在会自动建 |

### 3.3 改绘图内容

脚本只是骨架，要重画内容需改 `Draw-ReferenceFigure` 函数体（[visio_rebuild_scaffold.ps1](file:///data/user/skills/visio-image-rebuilder/scripts/visio_rebuild_scaffold.ps1) 第 153 行起）。让 Agent 改，比手写好。

---

## 4. 标准工作流（7 步，按序不可跳）

1. **确认输入**：目标 `.vsdx` 路径、参考图、要哪些格式、输出目录；先备份。
2. **读图拆解**：判页面比例、面板边界、模块配色、文字层级、箭头样式；列对象清单（容器/标题/流程框/图标/图表/连线/图注）。
3. **先标定画布，再标定面板**：每个 panel 记左上角 + 宽高（或四角点）。
4. **面板内部用 0–1 局部坐标画**（`RectRel`/`TextRel`/`LineRel`），不要手写全图坐标——这是防"后半张图整体错位"的关键。
5. **画顺序**：面板 → 主流程 → 文本框 → 重复图形 → 注释细节。**不要从小装饰开始。**
6. **保存母版后导出**：SVG/PDF/PPTX 只能从已保存的 `.vsdx` 导出，不能各画一套。
7. **验收**：跑一次预览导出 + 包检查，逐条对第 6 节清单。

---

## 5. 怎么测试这个 Skill（分三层，别混着说"能用"）

### T1 安装层（已通过 ✅）

- 现象：本会话技能列表出现 `visio-image-rebuilder`。
- 结论：装上了、能被识别。**这不等于能画图。**

### T2 内容层（已通过 ✅）

| 检查 | 期望 | 实测 |
|---|---|---|
| 文件数 | 8 | 8 |
| frontmatter `name` 与目录名一致 | 一致 | 一致 |
| 三个脚本语法可解析（pwsh 7.4.6 真实解析器） | 3/3 通过 | 3/3 通过 |
| 静态安全扫描（外连 / 凭据 / 破坏性删除） | 无 | 无 |

复查命令（任意装有 pwsh 的机器）：

```powershell
$ps = Get-ChildItem "...\visio-image-rebuilder\scripts\*.ps1"
foreach ($p in $ps) {
  $t=$null;$e=$null
  [void][System.Management.Automation.Language.Parser]::ParseFile($p,[ref]$t,[ref]$e)
  "{0}: {1} error(s)" -f $p.Name, ($e | Measure-Object).Count
}
```

### T3 部件层（本机已通过 ✅）

不依赖 Visio 就能测的部分——`.vsdx` 包检查器（新增判定逻辑）：

| 用例 | 输入 | 期望输出 | 实测 |
|---|---|---|---|
| 正例 | 页 10×7.5in + 1600×1200 照片级 PNG | `Suspect: 1` | ✅ 1 |
| 负例 | 页 8×8in + 900×900 但仅 4KB 色块 | `Suspect: 0` | ✅ 0 |
| 降级 | 缺 `pages.xml` | 打印 `unknown`，不崩 | ✅ |

### T4 端到端（**未验证，必须在 Windows + Visio 上做**）

这是唯一能证明"真的能画图"的测试。建议用**最小可控用例**，不要一上手就复刻复杂论文图：

**最小用例**：一张 4 模块横向流程图（输入 → 处理 A → 处理 B → 输出），页面 16×9 英寸。

**判定信号（4 条全中才算通过）**

1. `.vsdx` 能被 Visio 打开，4 个模块可**单独选中**并改颜色 → 证明是原生形状
2. 文本双击可编辑，字体显示为 Times New Roman → 证明不是图片
3. `-InspectPackage` 输出 `Suspect full-page embedded rasters: 0` → 证明没有整图嵌入
4. 请求的 PNG/SVG/PDF/PPTX 四个文件都存在且非空 → 证明导出链路通

**任一不中即为失败**，记录失败信号（是形状没画出来、还是字体没生效、还是导出报错），再决定改脚本还是改流程。

**Windows 端复跑 T3 的命令**

```powershell
powershell -ExecutionPolicy Bypass -File "...\scripts\visio_page_tools.ps1" `
  -VsdxPath "C:\work\test\flow4.vsdx" -InspectPackage
```

---

## 6. 验收清单（交付前逐条打勾）

- [ ] 主体布局、流程方向、编号、图注与参考图一致
- [ ] 主要模块无错位、无重叠、无跨面板串区
- [ ] 文字可编辑，字体统一
- [ ] 重复图形是原生形状，不是贴图碎片
- [ ] `Suspect full-page embedded rasters` = 0
- [ ] 有原文件备份（`.backup-yyyyMMdd-HHmmss.vsdx`）
- [ ] 请求的导出文件齐全且非空
- [ ] 已说明 PPTX 是"渲染页"而非原生 PowerPoint 形状

---

## 7. 常见故障与处置

| 现象 | 原因 | 处置 |
|---|---|---|
| 脚本卡住不动 | Visio 弹出对话框 / 文件被占用 | 手动关掉弹窗；`-CloseOpenDocument` 释放占用；确认文件是否已被改动 |
| 中文或字体变宋体/乱码 | 目标电脑缺 Times New Roman | 装字体，或 `-FontName` 换成实际存在的字体 |
| `Suspect` 计数 > 0 | 图里被塞进了整页位图 | 删掉该位图，改原生形状重建 |
| PPTX 里形状选不中 | 设计如此：PPTX 是 SVG 渲染页 | 要可编辑就去改 `.vsdx` 母版 |
| 导出目录空 | 只给了 `-ExportFormats` 没给 `-OutputDir`，输出到了源文件同目录 | 指定 `-OutputDir` |
| 图上文字全是黑色、传色无效 | 已知缺陷（`RectTL` 颜色硬编码） | 改用 `TextTL` 单独设色 |
| 同时要 png 和 `-PreviewPath` | 已知缺陷：两者同名会覆盖 | 二选一 |

**回滚**：删目录 `/data/user/skills/visio-image-rebuilder/` 即彻底还原；要回到未打补丁的上游版，用 `/tmp/cvpfs` 里的原始文件覆盖。

---

## 8. 防止"以为装好就万事大吉"的监测指标

| 看什么 | 多久看一次 | 什么算回退 |
|---|---|---|
| 运行后你原有 Visio 文档是否仍在（补丁针对项） | 每次运行后 | 少一个 → 补丁失效，立刻回滚 |
| `Suspect full-page embedded rasters` | 每次交付前 | 非 0 → 不算交付 |
| 导出文件数量与大小 | 每次交付前 | 缺一或 0 字节 → 回退到备份 |
| 形状数（`Shape count`） | 每次重建后 | 显著少于预期模块数 → 重建不完整 |

---

## 9. 本地补丁记录（与上游的差异）

| # | 文件 | 改了什么 | 为什么 |
|---|---|---|---|
| 1 | `visio_export_formats.ps1` | 新增 `Get-VisioApplication` / `Get-OpenVisioDocument` / `Close-VisioApplication`；复用已有 Visio 实例时不再 `Quit()`，非本次打开的文档不再关闭 | 原版 `finally` 无条件退出 Visio，可能关掉你未保存的其它图 |
| 2 | `visio_rebuild_scaffold.ps1` | `Char.Font` 由索引 `'0'` 改为字体名，新增 `-FontName`（默认 Times New Roman） | 原版从未真正设置字体名，与自身验收标准矛盾 |
| 3 | `visio_page_tools.ps1` | 整图嵌入判定改为：读 `pages.xml` 页面尺寸 → 解析 PNG/JPEG 像素尺寸 → 比例差 ≤2% 且长边 ≥800px 且 ≥100KB | 原版"有任何 png/jpg 就报警"，小图标必然误报 |
| 附 | `SKILL.md` | 同步说明新的检查输出 | 保持声明与实现一致 |

改动量：+53 / +108 / +16 行，语法解析 3/3 通过，单测 5 项通过。

---

## 10. 一句话总结

**在本机：装好了、能验的都验了、不能出图。
在 Windows + Visio 上：先跑第 3.1 节的只读体检命令，再跑第 5 节 T4 的 4 模块最小用例，4 条信号全中，才算"这个 Skill 真的可用"。**
