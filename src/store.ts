import type { Workspace } from './model';
import { SCORE_KEYS, STAGES } from './model';

export const STORAGE_KEY = 'agi-opportunity-workbench:v1';

export function serializeWorkspace(workspace: Workspace): string {
  return JSON.stringify(workspace, null, 2);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireRecord(value: unknown, path: string): asserts value is Record<string, unknown> {
  if (!isRecord(value)) throw new Error(`${path} 必须是对象`);
}

function requireString(value: unknown, path: string): asserts value is string {
  if (typeof value !== 'string') throw new Error(`${path} 必须是文本`);
}

function requireArray(value: unknown, path: string): asserts value is unknown[] {
  if (!Array.isArray(value)) throw new Error(`${path} 必须是列表`);
}

function requireStringFields(record: Record<string, unknown>, keys: string[], path: string): void {
  for (const key of keys) requireString(record[key], `${path}.${key}`);
}

function requireNumber(value: unknown, path: string, minimum = 0): asserts value is number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < minimum) {
    throw new Error(`${path} 必须是不小于 ${minimum} 的数字`);
  }
}

function validateOpportunity(value: unknown, index: number): void {
  requireRecord(value, `机会 ${index + 1}`);
  for (const key of ['id', 'title', 'customer', 'problem', 'alternative', 'hypothesis', 'stopCondition', 'createdAt', 'updatedAt']) {
    requireString(value[key], `机会 ${index + 1}.${key}`);
  }
  if (!['active', 'archived', 'stopped'].includes(String(value.status))) throw new Error('机会状态无效');
  if (!STAGES.includes(value.stage as (typeof STAGES)[number])) throw new Error('机会阶段无效');
  requireRecord(value.scores, '评分');
  requireRecord(value.weights, '权重');
  for (const key of SCORE_KEYS) {
    const score = value.scores[key];
    if (score !== null && (typeof score !== 'number' || score < 1 || score > 5)) {
      throw new Error(`评分 ${key} 必须为空或介于 1–5`);
    }
    requireNumber(value.weights[key], `权重 ${key}`);
  }
  requireArray(value.evidence, '证据');
  for (const item of value.evidence) {
    requireRecord(item, '证据');
    requireStringFields(item, ['id', 'text', 'source', 'date'], '证据');
    if (!['fact', 'inference', 'assumption'].includes(String(item.type))) throw new Error('证据类型无效');
  }
  requireArray(value.gateLog, '阶段日志');
  for (const item of value.gateLog) {
    requireRecord(item, '阶段日志');
    requireStringFields(item, ['id', 'evidence', 'date'], '阶段日志');
    if (!STAGES.includes(item.from as (typeof STAGES)[number])) throw new Error('阶段日志来源无效');
    if (item.to !== null && !STAGES.includes(item.to as (typeof STAGES)[number])) throw new Error('阶段日志目标无效');
    if (!['advance', 'rollback', 'stop'].includes(String(item.action))) throw new Error('阶段日志动作无效');
  }
  if (value.stopReason !== undefined) requireString(value.stopReason, '停止理由');
  requireRecord(value.validationPlan, '验证计划');
  requireNumber(value.validationPlan.interviewTarget, '访谈目标', 1);
  requireNumber(value.validationPlan.sharedProblemTarget, '共同问题目标', 1);
  requireNumber(value.validationPlan.paymentTarget, '付费目标', 1);
}

function validateWorkspace(value: unknown): asserts value is Workspace {
  requireRecord(value, '工作区');
  if (value.version !== 1) throw new Error('不支持的工作区版本');
  requireArray(value.opportunities, '机会');
  requireArray(value.interviews, '访谈');
  requireArray(value.experiments, '实验');
  requireArray(value.tasks, '任务');
  requireArray(value.ledger, '台账');
  requireArray(value.reviews, '复盘');
  requireString(value.updatedAt, '更新时间');
  if (value.activeOpportunityId !== null && typeof value.activeOpportunityId !== 'string') {
    throw new Error('当前机会 ID 无效');
  }
  value.opportunities.forEach(validateOpportunity);

  for (const [index, item] of value.ledger.entries()) {
    requireRecord(item, `台账 ${index + 1}`);
    requireNumber(item.amount, `台账 ${index + 1} 金额`);
    if (!['income', 'expense'].includes(String(item.type))) throw new Error('台账类型无效');
    requireStringFields(item, ['id', 'opportunityId', 'occurredAt', 'note'], '台账');
  }
  for (const item of value.interviews) {
    requireRecord(item, '访谈');
    requireStringFields(item, ['id', 'opportunityId', 'date', 'role', 'currentAlternative', 'pain', 'paymentSignal', 'quote', 'nextStep'], '访谈');
    if (typeof item.confirmsProblem !== 'boolean') throw new Error('访谈问题确认值无效');
  }
  for (const item of value.experiments) {
    requireRecord(item, '实验');
    requireStringFields(item, ['id', 'opportunityId', 'title', 'hypothesis', 'variable', 'successSignal', 'failureSignal', 'neededData', 'evidence', 'createdAt'], '实验');
    requireNumber(item.hours, '实验交付小时');
    if (!['planned', 'running', 'passed', 'failed', 'stopped'].includes(String(item.status))) {
      throw new Error('实验状态无效');
    }
  }
  for (const item of value.tasks) {
    requireRecord(item, '任务');
    requireStringFields(item, ['id', 'opportunityId', 'title', 'dueDate'], '任务');
    if (typeof item.done !== 'boolean') throw new Error('任务完成值无效');
  }
  for (const item of value.reviews) {
    requireRecord(item, '复盘');
    requireStringFields(item, ['id', 'opportunityId', 'weekOf', 'evidence', 'alternativeExplanations', 'notes', 'createdAt'], '复盘');
    requireRecord(item.monitor, '复盘监控');
    requireStringFields(item.monitor, ['metric', 'source', 'frequency', 'threshold'], '复盘监控');
    if (!['continue', 'adjust', 'stop'].includes(String(item.decision))) throw new Error('复盘决定无效');
  }
}

export function parseWorkspace(json: string): Workspace {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    throw new Error('文件格式无效：请选择由本工作台导出的 JSON 文件');
  }
  validateWorkspace(value);
  return value;
}

export function saveWorkspace(storage: Storage, workspace: Workspace): void {
  storage.setItem(STORAGE_KEY, serializeWorkspace(workspace));
}

export function loadWorkspace(storage: Storage): Workspace | null {
  const json = storage.getItem(STORAGE_KEY);
  return json === null ? null : parseWorkspace(json);
}
