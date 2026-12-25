---
name: "frame-atlas"
description: "Retrieves complete Frame Atlas (画风志) prompts. Invoke when users request a named 画风/style, style-based image or video generation, or the style catalog."
---

# Frame Atlas · 画风志

把用户的画风请求确定性地映射到 Frame Atlas 原始条目，并加载对应完整提示词。数据库收录 32 种画风、33 条画面复现提示词，以及原库提供的动态词和负面词。

## 数据与工具

将本 `SKILL.md` 所在目录记为 `SKILL_DIR`。不要假设终端当前目录，也不要把完整数据库读入上下文。

- `data/atlas.json`：完整本地数据库，保留源仓库全部字段和提示词原文。
- `scripts/lookup.py`：仅使用 Python 标准库的检索工具。
- 源仓库：https://github.com/lhlgithub/frame-atlas
- 在线图鉴：https://lhlgithub.github.io/frame-atlas/
- 作者：Hailey（https://x.com/HaileyAILabs）

## 触发后的工作流程

1. 用户给出画风名称、英文名或编号时，直接检索；可以把整句请求传给工具，工具能识别句中包含的完整画风名。
2. 用户只说题材、材质、媒介或模糊风格时，用 `search` 搜索；用户要求浏览或推荐时用 `list`。
3. `get` 成功时加载该条目。仅说“我要某种画风”或“给我某画风的全套提示词”时，默认返回 Markdown 格式的完整提示词包。
4. 用户已经给出新主体、动作或场景并要生图/视频时，用 JSON 格式取回字段并直接完成后续任务，不必把提示词包全部展示给用户。
5. 无匹配时说明没有找到，并建议使用 `list` 或提供更准确名称；有歧义时列出候选画风，请用户选择。不得猜测、编造或静默拼接多个画风。

## 命令

```bash
python3 "$SKILL_DIR/scripts/lookup.py" get "逆光绘本奇幻"
python3 "$SKILL_DIR/scripts/lookup.py" get "用高精材质童话3D画风生成女巫与猫" --format json
python3 "$SKILL_DIR/scripts/lookup.py" get "VOL. 02 / 16"
python3 "$SKILL_DIR/scripts/lookup.py" search "水粉"
python3 "$SKILL_DIR/scripts/lookup.py" list
python3 "$SKILL_DIR/scripts/lookup.py" stats
```

退出码：`0` 成功；`2` 无匹配；`3` 匹配有歧义。JSON 模式下错误也输出结构化状态。

## 提示词使用规则

- `style` 是通用风格提示词。用户要换新题材时，保留这段原文，只补充用户提供的主体、动作、场景、构图和景别，不带入原示例的人物或故事。
- `scenes` 是原参考图的画面复现提示词，仅当用户明确要求复现原图、查看示例或要全套提示词时使用。编号 `202` 有两条，分别对应两张参考图，不得合并或遗漏。
- `video` 在第一辑是动态建议，在第二辑是视频动态提示词。保持原库口径，不把建议写成强制要求。
- `negative` 是第二辑提供的负面提示词；第一辑没有时不要自行补写。
- 默认不需要参考图。只有用户要求接近或复现原图时，才提供或选用对应 `images` 中的原始参考图链接。
- 原提示词必须逐字保留。只有用户明确要求润色、翻译、改写、融合或适配特定模型时才能改动，并说明改动。
- 用户要求融合多个画风时，先分别成功检索，再融合；若任一匹配失败或歧义，先解决对应项。

## 完整性与版权边界

本技能是本地检索封装，不重新授权原库内容。源仓库在封装版本中未提供 `LICENSE` 文件；保留原作者、来源和许可证未指定的说明，不宣称拥有原提示词或参考图版权，不对外重新发布数据库。

可用回归测试验证完整安装：

```bash
python3 "$SKILL_DIR/tests/test_lookup.py"
```
