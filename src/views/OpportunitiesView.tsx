import { useState } from 'react';
import type { FormEvent } from 'react';
import { createBlankOpportunity, SCORE_DEFINITIONS, STAGE_DEFINITIONS } from '../data';
import { calculateScore } from '../score';
import type { Evidence, EvidenceKind, OpportunityStatus } from '../model';
import { EmptyState, Modal, PurposeNote, SectionTitle, createId, todayISO } from './shared';
import type { ViewProps } from './shared';

const emptyDraft = {
  title: '', customer: '', problem: '', alternative: '', hypothesis: '', stopCondition: '',
};

type Filter = 'all' | OpportunityStatus;

export function OpportunitiesView({ workspace, active, updateWorkspace, updateOpportunity, setActive, navigate, notify }: ViewProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [newOpen, setNewOpen] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [evidenceText, setEvidenceText] = useState('');
  const [evidenceSource, setEvidenceSource] = useState('');
  const [evidenceType, setEvidenceType] = useState<EvidenceKind>('fact');
  const [evidenceDate, setEvidenceDate] = useState(todayISO());

  const visible = workspace.opportunities
    .filter((item) => filter === 'all' || item.status === filter)
    .sort((a, b) => {
      const scoreA = calculateScore(a.scores, a.weights);
      const scoreB = calculateScore(b.scores, b.weights);
      if (scoreA.score !== null && scoreB.score !== null) return scoreB.score - scoreA.score;
      if (scoreA.score !== null) return -1;
      if (scoreB.score !== null) return 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });

  function createOpportunity(event: FormEvent) {
    event.preventDefault();
    const now = new Date().toISOString();
    const opportunity = { ...createBlankOpportunity(createId('opp'), now), ...draft };
    updateWorkspace((current) => ({
      ...current,
      opportunities: [opportunity, ...current.opportunities],
      activeOpportunityId: opportunity.id,
    }));
    setDraft(emptyDraft);
    setNewOpen(false);
    notify('机会已建立，当前仍只是待验证假设');
    navigate('dashboard');
  }

  function addEvidence(event: FormEvent) {
    event.preventDefault();
    if (!active) return;
    const evidence: Evidence = {
      id: createId('evidence'), type: evidenceType, text: evidenceText.trim(), source: evidenceSource.trim(), date: evidenceDate,
    };
    updateOpportunity(active.id, (current) => ({ ...current, evidence: [evidence, ...current.evidence] }));
    setEvidenceText('');
    setEvidenceSource('');
    setEvidenceDate(todayISO());
    notify('证据已加入，不与推断混写');
  }

  return (
    <div className="view-stack opportunities-view">
      <SectionTitle
        eyebrow="机会池 / 假设不是结论"
        title="先比较可验证性，再比较想象力"
        description="完整评分只用于辅助排序，不是成功概率或收益预测。缺一项就不出分。"
        action={<button className="button primary" onClick={() => setNewOpen(true)}>新建机会</button>}
      />

      <PurposeNote
        purpose="从一堆 AGI 想法里，选出真正值得验证的一个：先看能不能接触到客户，再谈想象力。"
        output="一张可验证的机会假设卡、验证优先级，以及哪些判断已有证据、哪些仍属想象。"
        caveat="评分只用于排序，不代表成功概率；缺任一项输入就不出分。"
      />

      <div className="filter-bar" role="group" aria-label="筛选机会状态">
        {([['all', '全部'], ['active', '验证中'], ['stopped', '已停止'], ['archived', '已归档']] as const).map(([value, label]) => (
          <button key={value} className={filter === value ? 'filter-chip selected' : 'filter-chip'} onClick={() => setFilter(value)} aria-pressed={filter === value}>{label}</button>
        ))}
        <span>{visible.length} 个机会</span>
      </div>

      {visible.length === 0 ? <EmptyState title="这个筛选下没有机会" description="切换筛选，或建立一个你确实能接触到客户的问题。" action={<button className="button primary" onClick={() => setNewOpen(true)}>新建机会</button>} /> : null}

      <div className="opportunity-layout">
        <div className="opportunity-list">
          {visible.map((opportunity) => {
            const report = calculateScore(opportunity.scores, opportunity.weights);
            const selected = active?.id === opportunity.id;
            return (
              <article key={opportunity.id} className={selected ? 'opportunity-card selected' : 'opportunity-card'}>
                <button className="opportunity-select" onClick={() => setActive(opportunity.id)} aria-pressed={selected}>
                  <span className="opportunity-meta">{STAGE_DEFINITIONS.find((stage) => stage.id === opportunity.stage)?.label} · {opportunity.status === 'active' ? '验证中' : opportunity.status === 'stopped' ? '已停止' : '已归档'}</span>
                  <strong>{opportunity.title}</strong>
                  <span>{opportunity.customer}</span>
                </button>
                <div className="score-line">
                  {report.score !== null ? <><strong>{report.score.toFixed(2)}</strong><span>/ 5 · 完整输入加权分</span></> : <><strong>{Math.round(report.inputCoverage)}%</strong><span>输入完整度 · 不参与评分排序</span></>}
                </div>
              </article>
            );
          })}
        </div>

        {active ? (
          <section className="opportunity-editor paper-section">
            <div className="split-heading">
              <div><p className="eyebrow">当前机会 / 自动保存</p><h2>假设与评分</h2></div>
              {active.status === 'archived' ? (
                <button className="button quiet" onClick={() => updateOpportunity(active.id, (current) => ({ ...current, status: 'active' }))}>恢复</button>
              ) : (
                <button className="button quiet" onClick={() => { updateOpportunity(active.id, (current) => ({ ...current, status: 'archived' })); notify('已归档，可随时恢复'); }}>归档</button>
              )}
            </div>

            <div className="form-grid two-columns">
              <label className="full-field">机会名称<input value={active.title} onChange={(event) => updateOpportunity(active.id, (current) => ({ ...current, title: event.target.value }))} /></label>
              <label className="full-field">目标客户<input value={active.customer} onChange={(event) => updateOpportunity(active.id, (current) => ({ ...current, customer: event.target.value }))} placeholder="具体到你能接触的人，不写“所有商家”" /></label>
              <label className="full-field">问题描述<textarea rows={3} value={active.problem} onChange={(event) => updateOpportunity(active.id, (current) => ({ ...current, problem: event.target.value }))} /></label>
              <label>现有替代方案<textarea rows={3} value={active.alternative} onChange={(event) => updateOpportunity(active.id, (current) => ({ ...current, alternative: event.target.value }))} /></label>
              <label>待验证假设<textarea rows={3} value={active.hypothesis} onChange={(event) => updateOpportunity(active.id, (current) => ({ ...current, hypothesis: event.target.value }))} /></label>
              <label className="full-field">停止条件<textarea rows={2} value={active.stopCondition} onChange={(event) => updateOpportunity(active.id, (current) => ({ ...current, stopCondition: event.target.value }))} /></label>
            </div>

            <details className="settings-fold">
              <summary>实验门槛</summary>
              <div className="form-grid three-columns compact-fields">
                <label>访谈目标<input type="number" min={1} value={active.validationPlan.interviewTarget} onChange={(event) => updateOpportunity(active.id, (current) => ({ ...current, validationPlan: { ...current.validationPlan, interviewTarget: Number(event.target.value) } }))} /></label>
                <label>共同问题人数<input type="number" min={1} value={active.validationPlan.sharedProblemTarget} onChange={(event) => updateOpportunity(active.id, (current) => ({ ...current, validationPlan: { ...current.validationPlan, sharedProblemTarget: Number(event.target.value) } }))} /></label>
                <label>实收笔数目标<input type="number" min={1} value={active.validationPlan.paymentTarget} onChange={(event) => updateOpportunity(active.id, (current) => ({ ...current, validationPlan: { ...current.validationPlan, paymentTarget: Number(event.target.value) } }))} /></label>
              </div>
              <small>默认 5 / 3 / 1 是低成本实验规则，不是统计证明或行业标准。</small>
            </details>

            <div className="score-editor">
              <div className="split-heading"><h3>六项输入</h3><span>1 = 证据很弱 / 很不利，5 = 证据很强 / 很有利</span></div>
              {SCORE_DEFINITIONS.map((definition) => (
                <div className="score-row" key={definition.key}>
                  <label>{definition.label}<small>{definition.description}</small></label>
                  <select aria-label={`${definition.label}评分`} value={active.scores[definition.key] ?? ''} onChange={(event) => updateOpportunity(active.id, (current) => ({
                    ...current,
                    scores: { ...current.scores, [definition.key]: event.target.value === '' ? null : Number(event.target.value) },
                  }))}>
                    <option value="">未评</option>{[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}
                  </select>
                  <label className="weight-field">权重<input aria-label={`${definition.label}权重`} type="number" min={0} value={active.weights[definition.key]} onChange={(event) => updateOpportunity(active.id, (current) => ({
                    ...current,
                    weights: { ...current.weights, [definition.key]: Number(event.target.value) },
                  }))} /></label>
                </div>
              ))}
              <p className="formula-note">算法：Σ(评分 × 权重) ÷ Σ权重。当前总权重 {Object.values(active.weights).reduce((sum, value) => sum + value, 0)}；分数不估计收入，也不替代阶段证据。</p>
            </div>

            <div className="evidence-editor">
              <h3>证据簿</h3>
              <form className="form-stack bordered-form" onSubmit={addEvidence}>
                <div className="form-grid two-columns">
                  <label>证据类型<select value={evidenceType} onChange={(event) => setEvidenceType(event.target.value as EvidenceKind)}><option value="fact">事实</option><option value="inference">推断</option><option value="assumption">假设</option></select></label>
                  <label>日期<input type="date" value={evidenceDate} onChange={(event) => setEvidenceDate(event.target.value)} required /></label>
                  <label className="full-field">内容<textarea rows={3} value={evidenceText} onChange={(event) => setEvidenceText(event.target.value)} required placeholder="写可观察事实；推断请说明由哪些事实推出。" /></label>
                  <label className="full-field">来源<input value={evidenceSource} onChange={(event) => setEvidenceSource(event.target.value)} required placeholder="例如：访谈 I-1、客户提供的匿名截图、原始链接" /></label>
                </div>
                <button className="button quiet" type="submit">添加证据</button>
              </form>
              {active.evidence.length === 0 ? <p className="muted">尚无证据。模板中的问题描述仍是待验证假设。</p> : (
                <ul className="evidence-list">{active.evidence.map((item) => <li key={item.id}><span className={`tag ${item.type}`}>{item.type === 'fact' ? '事实' : item.type === 'inference' ? '推断' : '假设'}</span><div><p>{item.text}</p><small>{item.date} · {item.source}</small></div></li>)}</ul>
              )}
            </div>
          </section>
        ) : <EmptyState title="选择一个机会" description="点击左侧机会，补充假设、评分和证据。" />}
      </div>

      <Modal open={newOpen} title="新建待验证机会" onClose={() => setNewOpen(false)} wide>
        <form className="form-stack" onSubmit={createOpportunity}>
          <p className="form-intro">只写你准备验证的假设。此处不需要商业计划书，也不需要收入预测。</p>
          <div className="form-grid two-columns">
            <label className="full-field">机会名称<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required /></label>
            <label className="full-field">目标客户<input value={draft.customer} onChange={(event) => setDraft({ ...draft, customer: event.target.value })} required placeholder="你实际能接触到哪类人？" /></label>
            <label className="full-field">问题描述<textarea rows={3} value={draft.problem} onChange={(event) => setDraft({ ...draft, problem: event.target.value })} required /></label>
            <label>现有替代方案<textarea rows={3} value={draft.alternative} onChange={(event) => setDraft({ ...draft, alternative: event.target.value })} required /></label>
            <label>待验证假设<textarea rows={3} value={draft.hypothesis} onChange={(event) => setDraft({ ...draft, hypothesis: event.target.value })} required /></label>
            <label className="full-field">停止条件<textarea rows={2} value={draft.stopCondition} onChange={(event) => setDraft({ ...draft, stopCondition: event.target.value })} required placeholder="出现什么结果就停止或改题？" /></label>
          </div>
          <div className="modal-actions"><button type="button" className="button quiet" onClick={() => setNewOpen(false)}>取消</button><button className="button primary" type="submit">建立机会</button></div>
        </form>
      </Modal>
    </div>
  );
}
