import { useState } from 'react';
import type { FormEvent } from 'react';
import { stopOpportunity } from '../score';
import type { Review } from '../model';
import { EmptyState, PurposeNote, SectionTitle, createId, todayISO } from './shared';
import type { ViewProps } from './shared';

const initialDraft = {
  weekOf: todayISO(), evidence: '', alternativeExplanations: '', decision: 'continue' as Review['decision'], notes: '',
  metric: '有效访谈与实收记录', source: '本工作台当前机会记录', frequency: '每周', threshold: '',
};

export function ReviewView({ workspace, active, updateWorkspace, updateOpportunity, navigate, notify }: ViewProps) {
  const [draft, setDraft] = useState(initialDraft);
  const [error, setError] = useState('');

  if (!active) {
    return <EmptyState title="先选择机会" description="复盘必须针对一个具体机会，避免只写泛化感想。" action={<button className="button primary" onClick={() => navigate('opportunities')}>打开机会池</button>} />;
  }

  const reviews = workspace.reviews.filter((item) => item.opportunityId === active.id);

  function addReview(event: FormEvent) {
    event.preventDefault();
    if (!active) return;
    const alternatives = draft.alternativeExplanations.split('\n').map((item) => item.trim()).filter(Boolean);
    if (alternatives.length < 2) {
      setError('没有单变量对照时，请至少写两个替代解释，每行一个。');
      return;
    }
    if (!draft.threshold.trim()) {
      setError('请写出低于或超过什么值算回退，不能只写“持续关注”。');
      return;
    }
    const review: Review = {
      id: createId('review'), opportunityId: active.id, weekOf: draft.weekOf, evidence: draft.evidence.trim(),
      alternativeExplanations: draft.alternativeExplanations.trim(), decision: draft.decision, notes: draft.notes.trim(),
      monitor: { metric: draft.metric.trim(), source: draft.source.trim(), frequency: draft.frequency, threshold: draft.threshold.trim() },
      createdAt: new Date().toISOString(),
    };
    updateWorkspace((current) => ({ ...current, reviews: [review, ...current.reviews] }));
    if (draft.decision === 'stop' && active.status === 'active') {
      updateOpportunity(active.id, (current) => stopOpportunity(current, draft.notes || draft.evidence, draft.weekOf));
    }
    setDraft({ ...initialDraft, weekOf: todayISO() });
    setError('');
    notify('复盘已保存，监控口径与回退阈值已锁定');
  }

  return (
    <div className="view-stack review-view">
      <SectionTitle eyebrow={`${active.title} / 周报复盘`} title="结论可以变，证据不能消失" description="默认每周复盘一次。一次付费可能是偶然，一次失败也可能来自触达或交付；没有对照时只写疑似。" />

      <PurposeNote
        purpose="把证据变成继续、调整或停止的决定，并锁定下次检查的口径。"
        output="决定记录、监控指标与来源、观察频率，以及回退判定值。"
        caveat="没有单变量对照时只写疑似；一次付费可能只是偶然，不足以支持扩大投入。"
      />

      <div className="review-layout">
        <section className="paper-section">
          <div className="split-heading"><div><p className="eyebrow">新复盘</p><h2>继续、调整，还是停止？</h2></div><span>{reviews.length ? `上次 ${reviews[0].weekOf}` : '本周首次复盘'}</span></div>
          <form className="form-stack" onSubmit={addReview}>
            <label>复盘日期<input type="date" value={draft.weekOf} onChange={(event) => setDraft({ ...draft, weekOf: event.target.value })} required /></label>
            <label>本周新增证据<textarea rows={4} value={draft.evidence} onChange={(event) => setDraft({ ...draft, evidence: event.target.value })} required placeholder="引用访谈、实验、台账或阶段日志；写明来源与日期。" /></label>
            <label>至少两个替代解释<textarea rows={3} value={draft.alternativeExplanations} onChange={(event) => setDraft({ ...draft, alternativeExplanations: event.target.value })} required placeholder={'每行一个，例如：\n结果变化可能来自客户类型不同（疑似）\n结果变化可能来自交付人熟练度不同（疑似）'} /></label>
            <div className="form-grid two-columns">
              <label>决定<select value={draft.decision} onChange={(event) => setDraft({ ...draft, decision: event.target.value as Review['decision'] })}><option value="continue">继续当前验证</option><option value="adjust">调整假设或方法</option><option value="stop">停止机会</option></select></label>
              <label>观察频率<select value={draft.frequency} onChange={(event) => setDraft({ ...draft, frequency: event.target.value })}><option>每天</option><option>每周</option><option>每轮实验</option><option>每月</option></select></label>
            </div>
            <label>决定说明<textarea rows={3} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} required placeholder="哪些输入支持决定？什么证据会推翻它？" /></label>
            <fieldset className="monitor-fields"><legend>防回退监控</legend>
              <label>指标<input value={draft.metric} onChange={(event) => setDraft({ ...draft, metric: event.target.value })} required /></label>
              <label>来源与口径<input value={draft.source} onChange={(event) => setDraft({ ...draft, source: event.target.value })} required placeholder="数据来自哪里，如何计算，已知误差是什么？" /></label>
              <label>回退判定值<textarea rows={2} value={draft.threshold} onChange={(event) => setDraft({ ...draft, threshold: event.target.value })} required placeholder="例如：下一轮 5 次访谈中共同问题确认少于 3 人，则退回问题定义。" /></label>
            </fieldset>
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button className="button primary" type="submit">保存复盘</button>
          </form>
        </section>

        <aside className="review-guide">
          <p className="eyebrow">输出前三问</p>
          <ol><li>结论建立在哪些未经验证的假设上？</li><li>什么证据会推翻当前决定？</li><li>这个局部优化让哪里付出了代价？</li></ol>
          <div className="aside-note"><strong>项目级回退线</strong><p>每次代码变更重跑核心回归。任何数据丢失、错误评分或门禁绕过，都暂停继续加功能。</p></div>
          <button className="text-link" onClick={() => navigate('validation')}>回查原始记录 →</button>
        </aside>
      </div>

      <section className="paper-section">
        <div className="split-heading"><div><p className="eyebrow">历史复盘</p><h2>决定的时间序列</h2></div><span>{reviews.length} 条</span></div>
        {reviews.length === 0 ? <EmptyState title="还没有复盘" description="先把本周证据和两种替代解释写下来，再做继续或停止的决定。" /> : (
          <div className="review-list">{reviews.map((review) => (
            <article key={review.id} className="review-item">
              <div className="review-item-head"><span>{review.weekOf}</span><strong>{review.decision === 'continue' ? '继续' : review.decision === 'adjust' ? '调整' : '停止'}</strong></div>
              <p>{review.notes}</p>
              <details><summary>查看证据与回退口径</summary><dl className="record-details"><div><dt>新增证据</dt><dd>{review.evidence}</dd></div><div><dt>替代解释</dt><dd className="pre-line">{review.alternativeExplanations}</dd></div><div><dt>监控</dt><dd>{review.monitor.metric} · {review.monitor.frequency} · {review.monitor.source}</dd></div><div><dt>回退阈值</dt><dd>{review.monitor.threshold}</dd></div></dl></details>
            </article>
          ))}</div>
        )}
      </section>
    </div>
  );
}
