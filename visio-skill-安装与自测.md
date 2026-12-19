# Visio 论文绘图 Skill — 安装 + 使用 + 自测（一页纸）

> 该文件写在临时容器里，**本环境每轮会重置**。请立刻下载/复制走，或在 Windows 本机上重建。
> 上游仓库：`github.com/pengjunchi0/codex-visio-paper-figure-skill`（MIT，约 50KB，8 个文件）

---

## 0. 三句话讲清它是什么

1. 它是**绘图规范 + Visio 自动化脚本骨架**，执行末端是 **Microsoft Visio**，不是一键图片转 Visio。
2. 没有 Visio 的机器（含当前这台 Linux 容器）**画不出一条线**，只能做 `.vsdx` 包结构检查。
3. 所以"试"只能在 **Windows + Visio** 上做，本机最多试到"脚本能解析"。

---

## 1. 安装（Windows，PowerShell 粘贴即可）

```powershell
# 目标目录：按你实际客户端的技能目录改这一行
#   Trae 桌面端常见：  Join-Path $env:USERPROFILE ".trae\skills\visio-image-rebuilder"
#   Codex 常见：       Join-Path $env:USERPROFILE ".codex\skills\visio-image-rebuilder"
#   Claude 常见：      Join-Path $env:USERPROFILE ".claude\skills\visio-image-rebuilder"
# 拿不准就先执行：Get-ChildItem $env:USERPROFILE -Directory -Filter ".*" | Select Name
$dst = Join-Path $env:USERPROFILE ".trae\skills\visio-image-rebuilder"
if (Test-Path $dst) { Remove-Item $dst -Recurse -Force }
git clone --depth 1 https://github.com/pengjunchi0/codex-visio-paper-figure-skill.git $dst
Remove-Item (Join-Path $dst ".git") -Recurse -Force
Get-ChildItem $dst -Recurse -File | Select-Object FullName
```

装完**重启客户端或新开会话**，技能列表会出现 `visio-image-rebuilder`。目录名必须与 `SKILL.md` 里的 `name:` 一致，否则不会被识别。

---

## 2. 两个最小安全补丁（强烈建议，30 秒）

原因：原版在结束时会无条件退出 Visio，**可能关掉你正在编辑、尚未保存的其它图**。这是不可逆损失，优先级高于一切美化。

```powershell
$dst = Join-Path $env:USERPROFILE ".trae\skills\visio-image-rebuilder"

# 补丁1：不再强制退出 Visio / PowerPoint（复用已有实例时保持打开）
$f1 = Join-Path $dst "scripts\visio_export_formats.ps1"
$f2 = Join-Path $dst "scripts\visio_rebuild_scaffold.ps1"

(Get-Content $f1 -Raw) -replace '\$visio\.Quit\(\)', "Write-Verbose 'patched: keep Visio open'" |
  Set-Content $f1 -Encoding UTF8
(Get-Content $f1 -Raw) -replace '\$powerPoint\.Quit\(\)', "Write-Verbose 'patched: keep PowerPoint open'" |
  Set-Content $f1 -Encoding UTF8
(Get-Content $f2 -Raw) -replace '\$visio\.Quit\(\)', "Write-Verbose 'patched: keep Visio open'" |
  Set-Content $f2 -Encoding UTF8

# 补丁2：真正设置字体名（原版只写了字体索引 0，等于没设）
(Get-Content $f2 -Raw) -replace "'Char\.Font' '0'", "'Char.Font' '`"Times New Roman`"'" |
  Set-Content $f2 -Encoding UTF8

# 验证：打印改动后的 4 行
Select-String -Path $f1,$f2 -Pattern "patched|Char\.Font" |
  ForEach-Object { "{0}:{1}: {2}" -f (Split-Path $_.Path -Leaf), $_.LineNumber, $_.Line.Trim() }
```

**期望输出（实测结果，行号可能随版本略有差异）**

```text
visio_export_formats.ps1:122: try { Write-Verbose 'patched: keep PowerPoint open' } catch {}
visio_export_formats.ps1:188: try { Write-Verbose 'patched: keep Visio open' } catch {}
visio_rebuild_scaffold.ps1:65: Set-Cell $shape 'Char.Font' '"Times New Roman"'
visio_rebuild_scaffold.ps1:220: try { Write-Verbose 'patched: keep Visio open' } catch {}
```

**为什么不是直接注释掉这一行**：`try { # 注释 } catch {}` 里的 `#` 会把后面的 `}` 和 `catch` 一起吞掉，脚本变成语法错误。**我实测过这个坑**，所以用一条可执行的空操作 `Write-Verbose` 替换，结构保持完整。

**打完补丁请做一次语法自检**（不依赖 Visio，能立刻发现问题）：

```powershell
Get-ChildItem (Join-Path $dst "scripts\*.ps1") | ForEach-Object {
  $t=$null;$e=$null
  [void][System.Management.Automation.Language.Parser]::ParseFile($_.FullName,[ref]$t,[ref]$e)
  "{0}: {1} error(s)" -f $_.Name, ($e | Measure-Object).Count
}
```

三个文件都必须是 `0 error(s)`。

**取舍说明**：补丁后导出结束不会自动关 Visio，进程可能残留，手动关即可；换来的是**绝不会关掉你自己打开着的、未保存的图**。这笔交换划算。

> 仍有一处 `$visio.Quit()` 留在 `visio_page_tools.ps1`（第 34 行），但它只在"该 Visio 实例里一个文档都没有"时才执行，属于安全用法，无需处理。
> 第 3 个补丁（改进"整图嵌入"判定精度）不影响可用性，本页不提供，需要时告诉我。

> 如果你不想改代码：**每次运行前先关掉其它 Visio 文档**，风险同样可控。

---

## 3. 先跑"只读体检"（不改任何文件，最安全）

```powershell
$sk = Join-Path $env:USERPROFILE ".trae\skills\visio-image-rebuilder\scripts"
powershell -ExecutionPolicy Bypass -File "$sk\visio_page_tools.ps1" `
  -VsdxPath "C:\你的\fig.vsdx" `
  -InspectPackage
```

看两个数：`Shape count`（形状数）与媒体条目。**这一步不依赖绘图能力，能立刻验证"脚本通了"。**

---

## 4. 自测：4 模块最小用例（唯一能证明"真的能画图"的测试）

**准备**：一张 4 模块横向流程图截图（输入 → 处理A → 处理B → 输出），另存为 `C:\work\test\ref.png`；在 Visio 里新建空白文档另存为 `C:\work\test\flow4.vsdx`。

**让 Agent 执行**（把路径换成你的）：

```text
使用 visio-image-rebuilder，按 C:\work\test\ref.png 重建 C:\work\test\flow4.vsdx。
页面 16×9 英寸，字体 Times New Roman，4 个模块用原生矩形+文本+箭头连线，
禁止整图嵌入，导出 PNG、SVG、PDF、PPTX 到 C:\work\test\exports。
```

**4 条判定信号，全中才算通过**

| # | 信号 | 怎么验 | 不中的含义 |
|---|---|---|---|
| 1 | 模块可单独选中并改色 | Visio 里点单个模块 | 说明是贴图，重建失败 |
| 2 | 文本双击可编辑、显示 Times New Roman | 双击文字看字体框 | 字体链路没生效 |
| 3 | `Suspect full-page embedded rasters: 0` | 跑第 3 节体检 | 偷偷嵌了整图 |
| 4 | 四个导出文件存在且非空 | 看 `exports` 目录 | 导出链路断 |

**任一不中 → 记录具体失败信号**（没画出来 / 字体没变 / 导出报错），再决定改脚本还是改流程。不要用"看起来还行"代替这 4 条。

---

## 5. 适用场景速查

**该用**：模型框架图、算法流程图、系统架构图、多面板组合图（Panel A/B/C）、已有 vsdx 换配色字体、查是否整图嵌入、一次导出多格式。

**别用**：含真实数据的折线/柱状/热图（改用绘图库或脚本）、只想贴图、只想抠图美化、不要求可编辑。

---

## 6. 常见故障

| 现象 | 处置 |
|---|---|
| 脚本卡住 | Visio 弹窗或文件被占用；手动关弹窗，或加 `-CloseOpenDocument` |
| 字体变宋体 | 本机没装 Times New Roman；装字体或用 `-FontName` 换成本机有的字体 |
| PPTX 里形状选不中 | 设计如此（PPTX 是 SVG 渲染页）；要可编辑就改 `.vsdx` 母版 |
| 导出目录空 | 没给 `-OutputDir`，文件落到了源文件同目录 |
| 传文字颜色无效 | 已知缺陷：`RectTL` 颜色硬编码；改用 `TextTL` |
| 同时要 png 和 `-PreviewPath` | 已知缺陷：同名互相覆盖，二选一 |

**回滚**：删掉技能目录即可，无残留。

---

## 7. 每次跑完看什么（防回退）

| 指标 | 频率 | 阈值 |
|---|---|---|
| 跑完后你原有 Visio 文档是否还在 | 每次 | 少一个 → 补丁失效 |
| `Suspect full-page embedded rasters` | 每次交付前 | 必须 = 0 |
| 导出文件数量/大小 | 每次交付前 | 缺一或 0 字节即失败 |
| `Shape count` | 每次重建后 | 明显少于预期模块数 → 重建不完整 |

---

## 8. 关于这台临时环境（重要）

- `/workspace`、`/data/user/skills`、`/tmp` 在轮次之间会被重置；上一轮装好的 skill 与本说明书都已被清除。
- 因此：**不要把长期资产放在这里**，要么推到你的 GitHub 仓库，要么直接装到你自己的 Windows 上。
