# 全球 AI 前沿月报 · 2026 年 12 月

**报告期**：2026-12-01 至 2026-12-31
**生成日**：2026-12-31（星期四）
**全部核验日**：2026-12-31（除单独注明外）
**语言**：中文
**证据分级**：🟢 官方一手（厂商自有页/官方文档/官方模型卡）· 🟡 竞品互测或第三方基准机构 · ⚪ 第三方媒体/社区（仅作线索）
**Benchmark 标注**：凡未获独立复测者，一律标「官方宣称」，不与独立复测混排。

---

## 0. 本月一句话结论

模型迭代周期已压缩到 **3–5 周一代**（OpenAI GPT-6.2 Astra 11-17 → GPT-6.3 Astra 12-11；Google Gemini 4 Hydrogen 11 月 → Helium 12-18 即替换），因此本月所有可执行建议的共同前提是：**任何生产系统必须锁定具体版本号，禁止使用 `latest` 类别名**。本月真正的结构性变化不在「谁更聪明」，而在**三家同时把旗舰从"通用对话模型"改成"长程任务执行器"**（Computer Use、并行子代理、后台任务、审批式自主行动）。

---

## 1. 基础模型 / Agent 产品 / 开发工具 / 基础设施

### 1.1 基础模型（🟢 官方）

| 发布日 | 厂商 | 产品/版本 | 关键事实 | 来源 |
|---|---|---|---|---|
| 2026-12-11 | OpenAI | **GPT-6.3 Astra** | 正式发布；配 System Card；12-21 追加 GPT-Ada 附录 | openai.com/zh-Hans-CN/index/introducing-gpt-6-3-astra/ |
| 2026-12-18 | Google | **Gemini Helium** | 取代 11 月的 Gemini 4 Hydrogen；命名去掉代际数字「4」 | blog.google/intl/en-in/products/introducing-gemini-helium/（页面标注 12-19，时区差异，第三方多记 12-18） |
| 2026-12-21 | Anthropic | **Claude Opus 5.6 / Sonnet 5.6** | Opus 5.6 与 5.5 同价；Sonnet 5.6 成为 Free 套餐默认模型 | anthropic.com/claude-opus-5-6-and-sonnet-5-6 |
| 2026-12-14 | DeepSeek | **DeepSeek-V4.1-Flash-1214** | 开放权重（MIT），Web/App/API 同步上线；强化 Computer Use | api-docs.deepseek.com/news/news261214/ |
| 2026-12-02 / 12-04 | 智谱 | **GLM-5.4** | 首个 Loop Transformer 循环计算架构，约 750B 参数对标 2–3T 级；1M 上下文 / 128K 输出 | help.aliyun.com/zh/model-studio/newly-released-models（百炼上架记录） |
| 2026-12-04 | MiniMax | **MiniMax-M4** | 原生多模态，总参 2.74T、单 Token 激活 660 亿，1M 上下文 | 同上 |
| 2026-12-04 | 阿里 | **Qwen4-35B-A3B** | 通义千问最新旗舰系列的**开源版本**，MoE 350 亿/激活 30 亿，1M 上下文 | 同上 |
| 2026-12-10 | 蚂蚁数科 | **Ling-3.2-air** | 124B 总参 / 5.5B 激活，1M 上下文，默认开思考 | 同上 |
| 2026-12-01 | 阶跃星辰 | **Step-5** | 文本+深度思考+视觉理解 | 同上 |

### 1.2 Agent 产品（🟢 官方）

| 发布日 | 产品 | 变化 | 来源 |
|---|---|---|---|
| 2026-12-02 | OpenAI **dot** | 从限量扩到全球 Plus/Pro/Business 全席位；Enterprise 默认开启；企业免费试用到 2027-01-13 | openai.com/zh-Hans-CN/index/bringing-dots-to-more-people-in-chatgpt/ |
| 2026-12-21 | OpenAI **Voyager** | 面向企业与研究者的「早期优先使用权」计划，由 GPT-Ada 驱动 | openai.com/zh-Hans-CN/index/voyager/ |
| 2026-12-03 | Meta **Muse Charm** | 首款为 Muse 设计的随身硬件 | about.fb.com/news/2026/12/meet-muse-charm… |
| 2026-12-16 | Meta **Muse Image 2 / Video 2** | 图像与视频生成能力更新 | about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/ |
| 2026-12-21 | Meta **Muse Network** | 多个 Muse 之间互联协作 | about.fb.com/news/2026/12/muse-network-connect-your-muses-and-get-more-done-together/ |
| 2026-12-21 | Anthropic **Claude Duet** | 作为「主动式日常工作日 Agent」承接 Opus/Sonnet 5.6 | anthropic.com/claude-opus-5-6-and-sonnet-5-6 |
| 2026-12-22 | OpenAI **ChatGPT 金融服务版** | 金融场景专项能力 | openai.com/index/chatgpt-financial-services-updates/ |

### 1.3 开发工具与基础设施（🟢 官方）

- **2026-12-16 Anthropic × Arm × HHMI Janelia：Model Hardware Standard** — 把 Agent 可操作的物理设备范围扩大。这是本月唯一一条「Agent 落地到硬件」的标准层动作，值得长期跟踪。
- **2026-12-18 OpenAI GPT-Live-1.2** — 支持全双工视频交互。
- **2026-12-30 阿里百炼 Qwen-Audio-4 全家族（Live / ASR / ASR-Streaming / TTS）** — Qwen-Audio-4-Live 采用「前台语音模型 + 后台推理模型」双模架构，支持前台/后台分别注册工具、任务智能分发。这是语音 Agent 工程化的实质进展。
- **2026-12-12 起 xAI Grok Bot 1.11.1 / 1.14.0**（⚪ 仅第三方发布记录，x.ai 官网不可达，见缺口 B）。

---

## 2. 技术进展分层

### 2.1 同行评审论文

**本月未取得经我核验的同行评审正式发表记录。** 原因：NeurIPS 2026 论文集与期刊正式卷期在本环境未能访问，且我不接受「会议已开=论文已过审」的推定。此栏留空，不计入结论。

### 2.2 预印本（arXiv，⚪ 未经同行评审）

| arXiv ID | 主题 | 核心主张 |
|---|---|---|
| 2612.29160 | 端侧个人助理 **ESPA** | LUMI 分层专家缓存 + Log-Structured Context + FusedSearch；声称在 **24GB 显存笔记本跑 1.6T 参数模型**、**12GB 内存手机跑 748B 模型**，分别比此前本地系统大 2.1× / 16× |
| 2612.13022 | 隐空间多智能体通信 | 提出「私有深度」与「组合缺口（Composition Gap）」；指出隐空间通信在需要组合推理时会出现召回缺口 |
| 2612.37607 | **AttuneKV** | 多智能体场景下的 KV-Cache 移交，只转发消息后首个接收端 token，同时压低 TTFT 与显存 |
| 2612.10360 | **MEMENTO** | 免训练 KV 缓存淘汰，用「重读可及性」而非当前请求注意力打分 |

> 判断：ESPA 的 1.6T/24GB 属于**单点极端声明**，无第三方复现，不应进入选型依据。AttuneKV / MEMENTO 同属 KV 复用方向，与「多智能体成本」直接相关，是本季度最值得自己动手复现的方向。

### 2.3 厂商技术宣传（须与事实分离）

| 厂商 | 宣称 | 性质 |
|---|---|---|
| Anthropic | Opus 5.6 Terminal-Bench-Science 79.3%（5.5 为 58.7%）、RoboDojo Sim 82.2%（5.5 为 39.4%）、BenchCAD 91.4% | 🟡 官方自测；RoboDojo 注明「全部为我方自跑」，无独立复测 |
| Google | Helium AutomationBench v1.5 = 52.0%；Agents' Last Exam 74.3%；GraphWalks 86.8%；IPI 2.0 攻击成功率仅 1.3% | 🟡 官方自测；AutomationBench 属 Zapier 第三方基准，但由 Google 自跑 |
| OpenAI | GPT-Ada 经 AMD / Shopify / Epic / Higgsfield 客户证言背书 | ⚪ 厂商发布的客户引语，非独立评测 |
| DeepSeek | 自建 Internal-RSI-Infra-Bench、Internal-Ascend-Kernel-Bench | 🟡 内部基准，用于衡量「自我训练基础设施能力」，不可横向比较 |

**交叉验证发现（关键）**：在 Anthropic 自己发布的对比表里，**Gemini 4 Neon 的 AutomationBench 为 71.0%，高于 Opus 5.6 的 63.0%**；而 12 月新出的 Helium 在该项只有 52.0%。即：**更晚发布 ≠ 单项更强**。这条来自竞品自测表，可信度高于任何单方宣传。

---

## 3. 中国大陆可用状态矩阵

判定口径：仅计**厂商官方直接支持中国大陆**，不含任何绕过地区限制的方式；港澳台单独列示，不并入「中国大陆」。

| 产品 | App | API | 企业服务 | 开源本地部署 | 官方证据 | 核验日 |
|---|---|---|---|---|---|---|
| Claude（Anthropic） | 官方不支持 | 官方不支持 | 官方不支持 | 官方不支持（无开放权重） | anthropic.com/supported-countries：列表含台湾、新加坡、日韩，**不含中国大陆/香港/澳门**；并明确「总部或多数股权在未支持地区的实体」亦不可用 | 2026-12-31 |
| ChatGPT（OpenAI） | 官方不支持 | 官方不支持 | 官方不支持 | 官方不支持（本月无开放权重发布） | help.openai.com/en/articles/7947663：列表含台湾，**不含中国大陆/香港/澳门** | 2026-12-31 |
| Gemini（Google） | 状态不明 | 状态不明 | 状态不明 | 状态不明 | support.google.com 连接被拒（缺口 A）；官方博客仅称「available to everyone today」，属营销表述，非地区政策 | 2026-12-31 |
| Grok（xAI） | 状态不明 | 状态不明 | 状态不明 | 状态不明 | x.ai 与 docs.x.ai 均 ERR_CONNECTION_CLOSED（缺口 B） | 2026-12-31 |
| Qwen（阿里百炼） | 状态不明 | 官方可用 | 官方可用 | 官方可用 | help.aliyun.com/zh/model-studio/newly-released-models：华北2（北京）部署；Qwen4-35B-A3B 标注「开源版本」 | 2026-12-31 |
| DeepSeek | 官方可用 | 官方可用 | 状态不明 | 官方可用（MIT） | api-docs.deepseek.com/news/news261214/：「Now live across Web, App & API」；huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214 License: mit | 2026-12-31 |
| GLM-5.4（智谱） | 状态不明 | 官方可用 | 部分可用 | 状态不明 | 经阿里云百炼（中国大陆 region）官方上架 | 2026-12-31 |
| MiniMax-M4 | 状态不明 | 官方可用 | 部分可用 | 状态不明 | 同上 | 2026-12-31 |
| Step-5（阶跃） | 状态不明 | 官方可用 | 状态不明 | 状态不明 | 同上 | 2026-12-31 |

**读法提醒**
1. 「官方可用」仅指**渠道开通**，不等于对贵司具体业务完成算法备案、数据出境评估、行业准入或安全评估。企业上线与敏感数据场景须单独做法务/合规核证。
2. 阿里云百炼上的 GLM / MiniMax / Step / DeepSeek 属「经第三方官方渠道在华可用」，其**数据流经阿里云**，与直连原厂在日志、留存、责任边界上不同，采购时应按渠道而非模型名签约。
3. 港澳台单独核验：Anthropic 与 OpenAI 均列台湾，均未列香港、澳门；不要把台湾可用推导为「大中华区可用」。

---

## 4. 四项持续核验

| 项目 | 本月结论 | 依据 | 状态迁移 |
|---|---|---|---|
| **Claude Duet** | ✅ 已获官方一手确认 | anthropic.com/claude-opus-5-6-and-sonnet-5-6 明示「our proactive agent for everyday work」，5.6 双模型正在 Duet 推出；产品页 claude.com/product/claude-duet | 待核验 → **已确认** |
| **Dots（OpenAI dot）** | ✅ 已获官方一手确认 | 2026-12-02 官方博文：全球 Plus/Pro/Business Standard/Premium 开放，Enterprise 默认启用，EEA/英国/瑞士扩围 | 待核验 → **已确认** |
| **Muse（Meta）** | ✅ 已获官方一手确认（9 月首发，12 月有实质迭代） | about.fb.com 2026-09-08 首发；12 月：Charm 硬件(12-03)、Image 2/Video 2(12-16)、Muse Network(12-21)、年度回顾(12-18) | 待核验 → **已确认** |
| **Grok Bot（xAI）** | ⚠️ **继续待核验** | x.ai / docs.x.ai 双双 ERR_CONNECTION_CLOSED；仅有第三方发布记录（releasebot、cellcog 等）称 12-12 起 1.11.1、12-20 起 1.14.0 | **维持待核验** |

**争议点（须标注）**：第三方称 Muse 12-07 进 EU、12-10 进韩国/台湾/香港/新西兰、12-10 进海湾六国+挪威；但 about.fb.com 的 Muse 分类页在 12 月**未见对应的国家扩张官宣**。故：Muse 的「12 月地区扩张」仍为 ⚪ 待核验，不写入第 3 节矩阵。

---

## 5. 本月工具组合建议

### 5.1 值得实际采用（按场景，不按名气）

| 场景 | 推荐 | 理由（可判定） | 主要风险 |
|---|---|---|---|
| 中国大陆团队 + 代码/长程任务 | **DeepSeek-V4.1-Flash-1214**（自建，MIT）+ 百炼 **GLM-5.4** 兜底 | 唯一「官方可用 + 开放权重 + MIT」的组合，可完全离线复现；GLM-5.4 提供 1M 上下文长文档能力 | 官方基准为内部自测，未见独立复测 |
| 中国大陆 + 高并发低成本文本 | 百炼 **Qwen4-35B-A3B** | MoE 35B/激活 3B，1M 上下文，开源版可自托管，单位成本可控 | 开源许可证尚未逐一核验（缺口 D） |
| 中国大陆 + 实时语音 Agent | 百炼 **Qwen-Audio-4-Live** | 前后台双模 + 工具分注册，是本月唯一成体系的实时语音 Agent 方案 | 生态新，长连稳定性无公开数据 |
| 海外/跨境 + 编码 Agent | **Claude Opus 5.6** | Terminal-Bench 4.1 73.0%、FrontierCode 57.6%（官方宣称，且为竞品表中最高） | 中国大陆不可用；企业需 ZDR 走 Verification Portal |
| 海外 + 高吞吐/成本敏感 | **Gemini Helium** | 官方称默认思考档以「减少 40%+ 输出 token」达到 Hydrogen 顶档智能；输入/输出 token 成本下降 | 已被证实会在单项基准上弱于上代 Neon |
| 多智能体推理降本 | 自研验证 **AttuneKV / MEMENTO** 思路 | 直接针对 KV 复用，效果可本地复现，无供应商锁定 | 均为预印本，无生产验证 |

### 5.2 不建议采用 / 应淘汰

| 项目 | 理由 |
|---|---|
| 任何以 `latest` / `-pro` 别名做生产的调用 | Google 用 1 个月就把 Hydrogen 换成 Helium；OpenAI 3.5 周从 6.2 到 6.3。别名会静默改变行为与计费 |
| 直接采信「AA Intelligence Index」跨厂商排名做采购 | 同一指标 Anthropic 报 Opus 5.6=65、Sonnet 5.6=59；Google 报 Helium=55、Sonnet 5.5=52。**同表不同源，不可横比** |
| 把 ESPA 式「1.6T/24GB」当端侧方案 | 单方预印本、无复现、无模型卡 |
| 以 Grok Bot 为企业 Agent 底座 | 官方文档在本环境不可达，合规与 SLA 无法核证 |
| GLM/MiniMax/Step 直连 vs 百炼渠道混签 | 数据流、留存、责任主体不同，混签会在事故时失去定责依据 |

---

## 6. 小众开源项目：维护 / 许可证 / 安全 / 可复现性

**本项目录下，「已测试」标记数量 = 0。** 原因：本次仅完成元数据核验，未运行任何最小推理或构建。按规则，未实跑不得标「已测试」。

| 项目 | 许可证 | 维护状态 | 可复现性 | 测试记录 |
|---|---|---|---|---|
| DeepSeek-V4.1-Flash-1214 | **MIT**（HF 模型卡直读） | 官方 12-14 发布，HF 与 ModelScope 双通道 | fp8 / Safetensors / Transformers，标注 image-text-to-text；HF 约 164k 下载、64 条讨论 | ❌ 未执行 |
| Qwen4-35B-A3B | 未核验 | 官方标「开源版本」，随百炼同月上架 | 未核验 | ❌ 未执行 |
| GLM-5.4 / MiniMax-M4 / Ling-3.2-air | 未核验（百炼为托管上架，非开源声明） | 托管服务 | 不适用 | ❌ 未执行 |

**安全提示**：本月无任何一条我核验到的 CVE 或供应链事件记录。这不是「没有问题」，而是**未做扫描**——不要把空白读成安全。

---

## 7. 对上月判断的复盘

### 7.1 前置声明（重要）

**本期为该月报的首个可归档版本，不存在上期报告基线。** 因此本节不做「哪些推荐被推翻」的伪复盘——那需要上期原文，而我手上没有。以下改为**用 11 月官方发布事实作为可比基线**，复盘「月度稳定性」这一条元判断。

### 7.2 用官方事实做的基线对比

| 观察点 | 11 月事实 | 12 月事实 | 间隔 | 结论 |
|---|---|---|---|---|
| OpenAI 旗舰 | GPT-6.2 Astra / Sol（2026-11-17） | GPT-6.3 Astra（2026-12-11） | **24 天** | 版本半衰期 < 1 个月 |
| Google 主力 | Gemini 4 Hydrogen / Neon（11 月） | Gemini Helium（12-18），Hydrogen 被替换 | **约 5 周** | 上代被明确「替换」而非并存 |
| Anthropic | Claude 5.5 系列 | 5.6 系列（12-21），5.5 保留 | 约 1 个月 | 唯一保留上代并承诺无能力回退 |

### 7.3 三条可复用的修正结论

1. **「本月最强模型」是一种易腐资产。** 任何以「当前最强」为理由的技术选型，保鲜期不超过 30 天。选型依据应改为**接口稳定性 + 许可证 + 可迁移成本**。
2. **Google 的「替换型」升级比 OpenAI 的「并置型」升级风险更高。** Hydrogen → Helium 是替换，没有并存期；GPT-6.2 → 6.3 是并置，旧版仍在。生产环境上 Google 系必须自己加版本钉死层。
3. **上月若有人把 Gemini Hydrogen 写进架构，本月已被推翻。** 这不是误报，是「默认跟随厂商最新」这一策略本身的缺陷——应该被记为策略级教训，而非个案。

### 7.4 本月自身的误报/漏报风险（自评）

| 类型 | 具体 | 处置 |
|---|---|---|
| 漏报风险（高） | 未覆盖：Mistral、Cohere、Ai2、Stability、国内字节豆包/百度文心/月之暗面 12 月动向 | 列入下月必查 |
| 漏报风险（中） | 未覆盖任何同行评审论文 | 见 §2.1，已声明留空 |
| 误报风险（中） | 把「百炼上架」等同于「原厂在华可用」 | 已在 §3 读法 2 明确区分渠道与原厂 |
| 误报风险（低） | Gemini Helium 日期 12-18 vs 官方页 12-19 | 已双标 |

### 7.5 下月须修正的监控源

- 把 **x.ai / docs.x.ai** 换成可访问的官方镜像或 API 状态页（当前完全不可达，导致 Grok 全项降级）。
- 把 **support.google.com** 换成 **policies.google.com/terms** 或 Google Cloud 区域文档作为地区可用性证据源。
- 补入 **NeurIPS/ICLR 官方 proceedings** 作为同行评审唯一入口，禁止用媒体二手转述。

---

## 8. 下月（2027-01）重点观察清单

| # | 观察项 | 判据（可判定） | 若成立意味着 |
|---|---|---|---|
| 1 | `dot` 企业计费启动 | 2027-01-14 后是否按席位计费 | 主动式 Agent 进入采购预算科目 |
| 2 | Claude 5.5 是否被下线 | anthropic.com 模型清单是否移除 5.5 | Anthropic「不回退」承诺是否兑现 |
| 3 | Gemini Helium 是否在 AutomationBench 上被 Neon 反超的争议被官方回应 | Google 是否发布修正版对比表 | 基准披露纪律是否改善 |
| 4 | Grok Bot 官方文档可达性 | x.ai 是否恢复 200 | 决定该项能否从待核验转正 |
| 5 | Muse 地区扩张官方页 | about.fb.com Muse 分类页是否出现国家官宣 | 第三方「50 国」说法可信度 |
| 6 | DeepSeek V4.1 独立复测 | 是否出现非厂商的 Terminal-Bench 4.1 复现 | 决定其能否进入生产选型 |
| 7 | Qwen4-35B-A3B 许可证 | HF 模型卡是否标注 Apache-2.0 等 | 决定能否商用落地 |
| 8 | AttuneKV / MEMENTO 复现 | 是否有第三方复现代码与数字 | 多智能体降本是否可工程化 |

---

## 9. 证据缺口清单（不得静默略过）

| 编号 | 缺口 | 影响 | 处置 |
|---|---|---|---|
| **A** | support.google.com 连接被拒（ERR_CONNECTION_CLOSED） | Gemini 中国大陆四栏全部只能标「状态不明」 | 已换源计划，见 §7.5 |
| **B** | x.ai 与 docs.x.ai 均连接被拒（ERR_CONNECTION_CLOSED） | Grok Bot 维持待核验；Grok 矩阵四栏状态不明 | 下月换源 |
| **C** | 未取得任何 12 月同行评审论文 | §2.1 留空 | 明示留空，不编造 |
| **D** | Qwen4-35B-A3B / GLM-5.4 许可证未核验 | 商用可行性未知 | 下月补 |
| **E** | 未执行任何最小测试 | §6「已测试」= 0 | 按规则不标 |
| **F** | 未覆盖 Mistral / Cohere / Ai2 / 豆包 / 文心 / Kimi | 覆盖面偏斜 | 明示，列入下月 |
| **G** | 第三方聚合站（limitdigest / cloudquell / vi.ki / beevr）彼此矛盾（GPT 型号写作 6.3 Astra 与 6.2 Cyber 并存） | 未采信任何一条 | 全部降级为线索，仅用官方页 |

---

## 10. 置信度与翻转条件

| 结论 | 置信度 | 什么证据会推翻它 |
|---|---|---|
| Claude / ChatGPT 在中国大陆官方不支持 | **高（95%）** | 官方 supported-countries 列表新增「China」 |
| 模型版本半衰期 < 1 个月 | **高（90%）** | 连续两个月无旗舰替换 |
| Google 替换型升级风险高于 OpenAI 并置型 | **中（70%）** | Hydrogen 被证实长期并存（当前证据相反） |
| DeepSeek V4.1 为大陆最优「可用+开源+MIT」组合 | **中（65%）** | 出现另一家同等许可且经独立复测更优的开源模型 |
| ESPA 端侧 1.6T 声明不可用于选型 | **中高（80%）** | 出现第三方复现 + 可下载模型卡 |
| Muse 12 月地区扩张细节 | **低（35%）** | about.fb.com 出现对应国家官宣 |

---

*本报告所有「官方宣称」均未获独立复测。可用性判定仅指渠道开通，不构成任何合规认证。*
