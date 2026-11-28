export const SCORE_KEYS = [
  'demand',
  'access',
  'capability',
  'payment',
  'differentiation',
  'economics',
] as const;

export type ScoreKey = (typeof SCORE_KEYS)[number];
export type ScoreMap = Record<ScoreKey, number | null>;
export type ScoreWeights = Record<ScoreKey, number>;

export const STAGES = ['definition', 'interviews', 'delivery', 'payment', 'review'] as const;
export type Stage = (typeof STAGES)[number];
export type OpportunityStatus = 'active' | 'archived' | 'stopped';
export type EvidenceKind = 'fact' | 'inference' | 'assumption';

export interface Evidence {
  id: string;
  type: EvidenceKind;
  text: string;
  source: string;
  date: string;
}

export interface GateLog {
  id: string;
  from: Stage;
  to: Stage | null;
  action: 'advance' | 'rollback' | 'stop';
  evidence: string;
  date: string;
}

export interface ValidationPlan {
  interviewTarget: number;
  sharedProblemTarget: number;
  paymentTarget: number;
}

export interface Opportunity {
  id: string;
  title: string;
  customer: string;
  problem: string;
  alternative: string;
  hypothesis: string;
  status: OpportunityStatus;
  stage: Stage;
  scores: ScoreMap;
  weights: ScoreWeights;
  evidence: Evidence[];
  gateLog: GateLog[];
  stopCondition: string;
  stopReason?: string;
  validationPlan: ValidationPlan;
  createdAt: string;
  updatedAt: string;
}

export interface Interview {
  id: string;
  opportunityId: string;
  date: string;
  role: string;
  currentAlternative: string;
  pain: string;
  confirmsProblem: boolean;
  paymentSignal: string;
  quote: string;
  nextStep: string;
}

export type ExperimentStatus = 'planned' | 'running' | 'passed' | 'failed' | 'stopped';

export interface Experiment {
  id: string;
  opportunityId: string;
  title: string;
  hypothesis: string;
  variable: string;
  successSignal: string;
  failureSignal: string;
  neededData: string;
  evidence: string;
  status: ExperimentStatus;
  hours: number;
  createdAt: string;
}

export interface Task {
  id: string;
  opportunityId: string;
  title: string;
  done: boolean;
  dueDate: string;
}

export interface LedgerEntry {
  id: string;
  opportunityId: string;
  type: 'income' | 'expense';
  amount: number;
  occurredAt: string;
  note: string;
}

export interface Review {
  id: string;
  opportunityId: string;
  weekOf: string;
  evidence: string;
  alternativeExplanations: string;
  decision: 'continue' | 'adjust' | 'stop';
  notes: string;
  monitor: {
    metric: string;
    source: string;
    frequency: string;
    threshold: string;
  };
  createdAt: string;
}

export interface Workspace {
  version: 1;
  activeOpportunityId: string | null;
  opportunities: Opportunity[];
  interviews: Interview[];
  experiments: Experiment[];
  tasks: Task[];
  ledger: LedgerEntry[];
  reviews: Review[];
  updatedAt: string;
}

export interface ResearchSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  summary: string;
  claimType: 'fact';
  verifiedAt: string;
}

export interface ScoreReport {
  score: number | null;
  complete: boolean;
  missing: ScoreKey[];
  inputCoverage: number;
}

export interface GateStatus {
  canAdvance: boolean;
  missing: string[];
  nextStage: Stage | null;
}
