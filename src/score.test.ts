import { describe, expect, it } from 'vitest';
import type { Experiment, LedgerEntry, Opportunity, Interview } from './model';
import {
  advanceStage,
  calculateLedger,
  calculateScore,
  getGateStatus,
  rollbackStage,
  stopOpportunity,
} from './score';

const completeScores = {
  demand: 5,
  access: 4,
  capability: 3,
  payment: 2,
  differentiation: 1,
  economics: 5,
};

const weights = {
  demand: 25,
  access: 15,
  capability: 15,
  payment: 25,
  differentiation: 10,
  economics: 10,
};

const baseOpportunity: Opportunity = {
  id: 'opp-1',
  title: '测试机会',
  customer: '五人的本地餐饮店',
  problem: '每天重复回答相同咨询',
  alternative: '店员逐个回复',
  hypothesis: '整理 FAQ 能减少重复劳动',
  status: 'active',
  stage: 'definition',
  scores: completeScores,
  weights,
  evidence: [
    {
      id: 'evidence-1',
      type: 'fact',
      text: '店主展示了近七天客服记录',
      source: '访谈记录 I-1',
      date: '2026-11-28',
    },
  ],
  gateLog: [],
  stopCondition: '五次访谈无人承认该问题则停止',
  validationPlan: { interviewTarget: 5, sharedProblemTarget: 3, paymentTarget: 1 },
  createdAt: '2026-11-20T00:00:00.000Z',
  updatedAt: '2026-11-20T00:00:00.000Z',
};

function makeInterview(id: string, confirmsProblem = true): Interview {
  return {
    id,
    opportunityId: 'opp-1',
    date: '2026-11-28',
    role: '店主',
    currentAlternative: '人工回复',
    pain: '重复占用时间',
    confirmsProblem,
    paymentSignal: '愿意看样例',
    quote: '每天都在回答一样的问题',
    nextStep: '提供样例',
  };
}

function makeExperiment(status: Experiment['status'] = 'passed'): Experiment {
  return {
    id: 'experiment-1',
    opportunityId: 'opp-1',
    title: '人工整理一周 FAQ',
    hypothesis: 'FAQ 能被店主采用',
    variable: '只改变咨询回复方式',
    successSignal: '店主在一周内实际使用',
    failureSignal: '店主不采用',
    neededData: '使用次数和修改记录',
    evidence: '店主使用了 FAQ',
    status,
    hours: 2,
    createdAt: '2026-11-28T00:00:00.000Z',
  };
}

describe('calculateScore', () => {
  it('按公开权重计算完整六项分数', () => {
    const result = calculateScore(completeScores, weights);
    expect(result.score).toBeCloseTo(3.4);
    expect(result.complete).toBe(true);
    expect(result.missing).toEqual([]);
    expect(result.inputCoverage).toBe(100);
  });

  it('任一评分缺失时不输出分数或排名依据', () => {
    const result = calculateScore({ ...completeScores, payment: null }, weights);
    expect(result.score).toBeNull();
    expect(result.complete).toBe(false);
    expect(result.missing).toEqual(['payment']);
    expect(result.inputCoverage).toBeCloseTo(83.333, 2);
  });

  it('总权重为零时不输出分数', () => {
    const zeroWeights = { demand: 0, access: 0, capability: 0, payment: 0, differentiation: 0, economics: 0 };
    expect(calculateScore(completeScores, zeroWeights).score).toBeNull();
  });
});

describe('阶段门', () => {
  it('问题定义缺少证据时不可推进', () => {
    const opportunity = { ...baseOpportunity, evidence: [] };
    const status = getGateStatus(opportunity, [], [], []);
    expect(status.canAdvance).toBe(false);
    expect(status.missing).toContain('至少一条带日期证据');
  });

  it('推进必须留下证据说明和日期', () => {
    expect(() => advanceStage(baseOpportunity, [], [], [], ' ', '2026-11-29')).toThrow('证据说明');
    const advanced = advanceStage(baseOpportunity, [], [], [], '店主客服记录', '2026-11-29');
    expect(advanced.stage).toBe('interviews');
    expect(advanced.gateLog).toHaveLength(1);
    expect(advanced.gateLog[0].evidence).toBe('店主客服记录');
  });

  it('访谈阶段同时检查目标数量和共同问题数量', () => {
    const opportunity = { ...baseOpportunity, stage: 'interviews' as const };
    const interviews = [
      makeInterview('1'), makeInterview('2'), makeInterview('3'),
      makeInterview('4', false), makeInterview('5', false),
    ];
    expect(getGateStatus(opportunity, interviews, [], []).canAdvance).toBe(true);
    expect(getGateStatus(opportunity, interviews.slice(0, 4), [], []).canAdvance).toBe(false);
  });

  it('人工交付阶段要求已通过的实验及证据', () => {
    const opportunity = { ...baseOpportunity, stage: 'delivery' as const };
    expect(getGateStatus(opportunity, [], [makeExperiment('running')], []).canAdvance).toBe(false);
    expect(getGateStatus(opportunity, [], [makeExperiment()], []).canAdvance).toBe(true);
  });

  it('付费阶段只把实际收入记录计为付费证据', () => {
    const opportunity = { ...baseOpportunity, stage: 'payment' as const };
    const income: LedgerEntry = {
      id: 'ledger-1', opportunityId: 'opp-1', type: 'income', amount: 199,
      occurredAt: '2026-11-29', note: '首笔人工交付实收',
    };
    expect(getGateStatus(opportunity, [], [], [{ ...income, type: 'expense' }]).canAdvance).toBe(false);
    expect(getGateStatus(opportunity, [], [], [income]).canAdvance).toBe(true);
  });

  it('允许留证回退和停止，不能从复盘继续推进', () => {
    const interviewStage = { ...baseOpportunity, stage: 'interviews' as const };
    const rolledBack = rollbackStage(interviewStage, '共同问题不足', '2026-11-29');
    expect(rolledBack.stage).toBe('definition');
    expect(rolledBack.gateLog[0].action).toBe('rollback');

    const stopped = stopOpportunity(interviewStage, '没有重复痛点', '2026-11-29');
    expect(stopped.status).toBe('stopped');
    expect(stopped.stopReason).toBe('没有重复痛点');

    const review = { ...baseOpportunity, stage: 'review' as const };
    expect(getGateStatus(review, [], [], []).nextStage).toBeNull();
  });
});

describe('calculateLedger', () => {
  it('仅汇总当前机会的实收、实支和交付小时', () => {
    const entries: LedgerEntry[] = [
      { id: '1', opportunityId: 'opp-1', type: 'income', amount: 500, occurredAt: '2026-11-29', note: '实收' },
      { id: '2', opportunityId: 'opp-1', type: 'expense', amount: 120, occurredAt: '2026-11-29', note: '工具' },
      { id: '3', opportunityId: 'opp-1', type: 'expense', amount: 30, occurredAt: '2026-11-29', note: '交通' },
      { id: '4', opportunityId: 'opp-2', type: 'income', amount: 999, occurredAt: '2026-11-29', note: '其他' },
    ];
    const experiments = [makeExperiment(), { ...makeExperiment(), id: 'experiment-2', hours: 1.5 }];
    expect(calculateLedger(entries, experiments, 'opp-1')).toEqual({
      income: 500,
      expense: 150,
      balance: 350,
      hours: 3.5,
    });
  });
});
