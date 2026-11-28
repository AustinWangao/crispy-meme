import type {
  Experiment,
  GateLog,
  GateStatus,
  Interview,
  LedgerEntry,
  Opportunity,
  ScoreMap,
  ScoreReport,
  ScoreWeights,
  Stage,
} from './model';
import { SCORE_KEYS, STAGES } from './model';

export function calculateScore(scores: ScoreMap, weights: ScoreWeights): ScoreReport {
  const missing = SCORE_KEYS.filter((key) => scores[key] === null);
  const inputCoverage = ((SCORE_KEYS.length - missing.length) / SCORE_KEYS.length) * 100;
  const totalWeight = SCORE_KEYS.reduce((sum, key) => sum + weights[key], 0);

  if (missing.length > 0 || totalWeight <= 0) {
    return { score: null, complete: false, missing, inputCoverage };
  }

  const weightedTotal = SCORE_KEYS.reduce((sum, key) => {
    const score = scores[key];
    return sum + (score === null ? 0 : score * weights[key]);
  }, 0);

  return {
    score: weightedTotal / totalWeight,
    complete: true,
    missing,
    inputCoverage,
  };
}

export function getGateStatus(
  opportunity: Opportunity,
  interviews: Interview[],
  experiments: Experiment[],
  ledger: LedgerEntry[],
): GateStatus {
  const stageIndex = STAGES.indexOf(opportunity.stage);
  const nextStage = STAGES[stageIndex + 1] ?? null;
  const missing: string[] = [];

  if (!nextStage) return { canAdvance: false, missing, nextStage: null };
  if (opportunity.status !== 'active') {
    return { canAdvance: false, missing: ['已停止或归档的机会不能推进'], nextStage };
  }
  if (!opportunity.stopCondition.trim()) missing.push('停止条件');

  if (opportunity.stage === 'definition') {
    if (!opportunity.customer.trim()) missing.push('目标客户');
    if (!opportunity.problem.trim()) missing.push('问题描述');
    if (!opportunity.alternative.trim()) missing.push('现有替代方案');
    if (!opportunity.hypothesis.trim()) missing.push('待验证假设');
    if (!opportunity.evidence.some((item) => item.text.trim() && item.date)) {
      missing.push('至少一条带日期证据');
    }
  }

  if (opportunity.stage === 'interviews') {
    const relevant = interviews.filter((item) => item.opportunityId === opportunity.id);
    const confirmed = relevant.filter((item) => item.confirmsProblem).length;
    if (relevant.length < opportunity.validationPlan.interviewTarget) {
      missing.push(`还需 ${opportunity.validationPlan.interviewTarget - relevant.length} 次有效访谈`);
    }
    if (confirmed < opportunity.validationPlan.sharedProblemTarget) {
      missing.push(`共同问题确认还差 ${opportunity.validationPlan.sharedProblemTarget - confirmed} 人`);
    }
  }

  if (opportunity.stage === 'delivery') {
    const passed = experiments.some(
      (item) => item.opportunityId === opportunity.id && item.status === 'passed' && item.evidence.trim(),
    );
    if (!passed) missing.push('至少一个已通过且留有证据的交付实验');
  }

  if (opportunity.stage === 'payment') {
    const payments = ledger.filter(
      (item) => item.opportunityId === opportunity.id && item.type === 'income' && item.amount > 0,
    ).length;
    if (payments < opportunity.validationPlan.paymentTarget) {
      missing.push(`实际收入记录还差 ${opportunity.validationPlan.paymentTarget - payments} 笔`);
    }
  }

  return { canAdvance: missing.length === 0, missing, nextStage };
}

function appendGateLog(
  opportunity: Opportunity,
  action: GateLog['action'],
  to: Stage | null,
  evidence: string,
  date: string,
): GateLog[] {
  if (!evidence.trim()) throw new Error('必须填写证据说明');
  if (!date) throw new Error('必须填写证据日期');
  return [
    ...opportunity.gateLog,
    {
      id: `gate-${opportunity.id}-${opportunity.gateLog.length + 1}`,
      from: opportunity.stage,
      to,
      action,
      evidence: evidence.trim(),
      date,
    },
  ];
}

export function advanceStage(
  opportunity: Opportunity,
  interviews: Interview[],
  experiments: Experiment[],
  ledger: LedgerEntry[],
  evidence: string,
  date: string,
): Opportunity {
  const status = getGateStatus(opportunity, interviews, experiments, ledger);
  if (!status.nextStage) throw new Error('当前已是复盘阶段');
  if (!status.canAdvance) throw new Error(`阶段门未满足：${status.missing.join('、')}`);
  return {
    ...opportunity,
    stage: status.nextStage,
    gateLog: appendGateLog(opportunity, 'advance', status.nextStage, evidence, date),
    updatedAt: new Date().toISOString(),
  };
}

export function rollbackStage(opportunity: Opportunity, evidence: string, date: string): Opportunity {
  const stageIndex = STAGES.indexOf(opportunity.stage);
  if (stageIndex <= 0) throw new Error('问题定义阶段不能再回退');
  const previousStage = STAGES[stageIndex - 1];
  return {
    ...opportunity,
    stage: previousStage,
    status: 'active',
    gateLog: appendGateLog(opportunity, 'rollback', previousStage, evidence, date),
    updatedAt: new Date().toISOString(),
  };
}

export function stopOpportunity(opportunity: Opportunity, reason: string, date: string): Opportunity {
  return {
    ...opportunity,
    status: 'stopped',
    stopReason: reason.trim(),
    gateLog: appendGateLog(opportunity, 'stop', null, reason, date),
    updatedAt: new Date().toISOString(),
  };
}

export function calculateLedger(
  entries: LedgerEntry[],
  experiments: Experiment[],
  opportunityId: string,
) {
  let income = 0;
  let expense = 0;
  let hours = 0;

  for (const entry of entries) {
    if (entry.opportunityId !== opportunityId) continue;
    if (entry.type === 'income') income += entry.amount;
    else expense += entry.amount;
  }
  for (const experiment of experiments) {
    if (experiment.opportunityId === opportunityId) hours += experiment.hours;
  }

  return { income, expense, balance: income - expense, hours };
}
