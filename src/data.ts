import type {
  Opportunity,
  ResearchSource,
  ScoreKey,
  ScoreWeights,
  Stage,
  Workspace,
} from './model';

export interface ScoreDefinition {
  key: ScoreKey;
  label: string;
  description: string;
  defaultWeight: number;
}

export const SCORE_DEFINITIONS: ScoreDefinition[] = [
  { key: 'demand', label: '需求强度', description: '问题是否高频、迫切，已有行为证据是什么？', defaultWeight: 25 },
  { key: 'access', label: '客户可触达性', description: '你能否找到并约到目标客户，而非只在网上想象？', defaultWeight: 15 },
  { key: 'capability', label: '个人交付匹配', description: '你目前能否用人工与现有工具交付结果？', defaultWeight: 15 },
  { key: 'payment', label: '付费证据', description: '是否出现询价、预付或真实付款，而非口头称赞？', defaultWeight: 25 },
  { key: 'differentiation', label: '差异化', description: '相比现有替代，你提供的可观察改进是什么？', defaultWeight: 10 },
  { key: 'economics', label: '交付经济性', description: '实收能否覆盖工具、获客和重复交付成本？分数越高越有利。', defaultWeight: 10 },
];

export const STAGE_DEFINITIONS: { id: Stage; label: string; short: string; outcome: string }[] = [
  { id: 'definition', label: '问题定义', short: '定义', outcome: '写清客户、问题、替代方案、假设和停止条件。' },
  { id: 'interviews', label: '客户访谈', short: '访谈', outcome: '默认完成 5 次访谈、3 人确认共同问题；这是可编辑实验门槛，不是市场定律。' },
  { id: 'delivery', label: '人工交付 / MVP', short: '交付', outcome: '只改变一个变量，先人工交付并记录使用证据与小时数。' },
  { id: 'payment', label: '付费验证', short: '付费', outcome: '至少取得一笔实际收入记录；口头兴趣不等于付费。' },
  { id: 'review', label: '复盘与选择', short: '复盘', outcome: '基于证据继续、调整或停止，不把一次相关写成因果。' },
];

export const learningConcepts = [
  {
    id: 'agi', title: 'AGI｜通用人工智能', kicker: '定义并未统一',
    description: 'OpenAI 的章程把 AGI 定义为在大多数有经济价值的工作上超越人类的高度自主系统，同时明确时间表不确定。其他机构与研究者采用不同口径。',
    boundary: '不要把某个产品发布、单一榜单或“某年到来”的说法当作已验证事实。',
    sourceId: 'openai-charter',
  },
  {
    id: 'genai', title: '生成式 AI｜能力工具', kicker: '当前可用技术',
    description: '生成文本、图像、音频、代码等内容。个人可以使用现有模型完成具体任务，不等于拥有或研发 AGI。',
    boundary: '输出可能出错；隐私、版权、事实核验和人工验收属于交付责任。',
    sourceId: 'nist-genai-profile',
  },
  {
    id: 'agent', title: 'Agent｜动态任务执行', kicker: '不是聊天框别名',
    description: 'Anthropic 将 Agent 描述为模型动态指导自身流程与工具使用的系统；固定代码路径编排模型和工具则称为工作流。',
    boundary: '需要灵活决策时才考虑 Agent；明确任务优先简单工作流，并设置停止条件和人工检查点。',
    sourceId: 'anthropic-agents',
  },
  {
    id: 'research', title: '模型研发｜提高能力上限', kicker: '重资产路径',
    description: '涉及架构、数据、训练、评测、安全与算力。个人可以学习研究和做小型实验，但不应把训练通用基础模型当作低成本创业起点。',
    boundary: '研发价值依赖可复现评测，不依赖演示效果；算力投入不能替代真实问题。',
    sourceId: 'agi-levels',
  },
  {
    id: 'application', title: '应用与服务｜解决具体任务', kicker: '个人优先验证区',
    description: '把模型、检索、工具、业务流程和人工质检组合成结果。可以先卖人工交付，再决定哪些步骤值得软件化。',
    boundary: '“用了 AI”不是客户价值；节省时间、减少错误或增加可验证产出才可能是价值。',
    sourceId: 'anthropic-agents',
  },
] as const;

export const pathwayNotes = [
  { label: '研发', question: '怎样让模型能力更强？', constraint: '依赖研究能力、数据、评测和算力。', move: '学习、复现论文、参与开源，不先购买昂贵算力。' },
  { label: '开发', question: '怎样把能力接入可靠流程？', constraint: '依赖软件、集成、评测和维护。', move: '先用手工流程定义验收，再做最小自动化。' },
  { label: '应用', question: '谁愿意为哪个结果付费？', constraint: '依赖问题选择、触达、交付和信任。', move: '从可接触人群开始，先访谈和收费试验。' },
] as const;

export const researchSources: ResearchSource[] = [
  {
    id: 'openai-charter', title: 'OpenAI Charter', publisher: 'OpenAI', url: 'https://openai.com/charter/',
    summary: '给出 OpenAI 自身的 AGI 定义，并明确 AGI 时间表仍不确定。', claimType: 'fact', verifiedAt: '2026-11-29',
  },
  {
    id: 'agi-levels', title: 'Levels of AGI for Operationalizing Progress on the Path to AGI', publisher: 'ICML 2024 / arXiv', url: 'https://arxiv.org/abs/2311.02462',
    summary: '提出从性能、通用性和自主性讨论 AGI 进展的研究框架；这是框架提案，不是统一认证标准。', claimType: 'fact', verifiedAt: '2026-11-29',
  },
  {
    id: 'anthropic-agents', title: 'Building effective agents', publisher: 'Anthropic', url: 'https://www.anthropic.com/research/building-effective-agents',
    summary: '区分预定义工作流与动态 Agent，并建议从最简单的可行方案开始。', claimType: 'fact', verifiedAt: '2026-11-29',
  },
  {
    id: 'nist-genai-profile', title: 'AI RMF: Generative Artificial Intelligence Profile', publisher: 'NIST', url: 'https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence',
    summary: 'NIST AI 600-1 是自愿使用的生成式 AI 风险管理配套框架，覆盖设计、开发、使用与评估。', claimType: 'fact', verifiedAt: '2026-11-29',
  },
];

function defaultWeights(): ScoreWeights {
  return Object.fromEntries(SCORE_DEFINITIONS.map((item) => [item.key, item.defaultWeight])) as ScoreWeights;
}

export function createBlankOpportunity(id: string, now: string): Opportunity {
  return {
    id,
    title: '',
    customer: '',
    problem: '',
    alternative: '',
    hypothesis: '',
    status: 'active',
    stage: 'definition',
    scores: { demand: null, access: null, capability: null, payment: null, differentiation: null, economics: null },
    weights: defaultWeights(),
    evidence: [],
    gateLog: [],
    stopCondition: '',
    validationPlan: { interviewTarget: 5, sharedProblemTarget: 3, paymentTarget: 1 },
    createdAt: now,
    updatedAt: now,
  };
}

const seedContent = [
  {
    id: 'seed-local-faq',
    title: '本地服务店重复咨询整理',
    customer: '可线下拜访的餐饮、健身或生活服务店',
    problem: '待验证：店员是否反复回答营业时间、价格、预约等相同问题？',
    alternative: '待访谈：店员个人微信、纸质说明、平台自动回复或不做处理。',
    hypothesis: '若店员确实重复回答且愿意采用，可用 AI 辅助整理 FAQ 与回复草稿，先按次人工交付。',
    stopCondition: '完成 5 次有效访谈后，若少于 3 人确认共同问题，则停止或改题；不先开发客服机器人。',
  },
  {
    id: 'seed-team-notes',
    title: '小团队会议到任务清单',
    customer: '能直接接触到的 3–10 人小团队',
    problem: '待验证：会议后任务责任人、截止时间和周报整理是否经常遗漏？',
    alternative: '待访谈：人工纪要、群聊接龙、项目管理软件或没有固定流程。',
    hypothesis: '若遗漏造成实际返工，可用 AI 辅助生成草稿，再由人核对责任人与日期，按周提供整理服务。',
    stopCondition: '若团队已有流程且没有可观察痛点，或无人愿意提供真实样例，则停止；不先搭建协作平台。',
  },
  {
    id: 'seed-content-repurpose',
    title: '创作者长内容改稿服务',
    customer: '能直接联系且持续发布长内容的个人创作者',
    problem: '待验证：把长文、播客或视频改成多平台初稿是否重复耗时？',
    alternative: '待访谈：自己改写、兼职编辑、通用模型直接生成或少发平台。',
    hypothesis: '若通用工具直接生成仍不能满足风格与事实要求，可提供人工校核的多平台改稿服务。',
    stopCondition: '若客户只称赞但不愿提供素材、询价或试单，则停止；不先批量制作账号或自动发布。',
  },
] as const;

export function createInitialWorkspace(now: string): Workspace {
  const opportunities = seedContent.map((seed) => ({ ...createBlankOpportunity(seed.id, now), ...seed }));
  return {
    version: 1,
    activeOpportunityId: opportunities[0]?.id ?? null,
    opportunities,
    interviews: [],
    experiments: [],
    tasks: [],
    ledger: [],
    reviews: [],
    updatedAt: now,
  };
}
