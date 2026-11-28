import { useState } from 'react';
import type { FormEvent } from 'react';
import { calculateLedger } from '../score';
import { EmptyState, PurposeNote, SectionTitle, createId, formatMoney, todayISO } from './shared';
import type { ViewProps } from './shared';

export function LedgerView({ workspace, active, updateWorkspace, navigate, notify }: ViewProps) {
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [amount, setAmount] = useState('');
  const [occurredAt, setOccurredAt] = useState(todayISO());
  const [note, setNote] = useState('');

  if (!active) {
    return <EmptyState title="先选择机会" description="实际收支必须归属于一个机会，避免把不同项目混成一笔账。" action={<button className="button primary" onClick={() => navigate('opportunities')}>打开机会池</button>} />;
  }

  const entries = workspace.ledger.filter((item) => item.opportunityId === active.id);
  const totals = calculateLedger(workspace.ledger, workspace.experiments, active.id);

  function addEntry(event: FormEvent) {
    event.preventDefault();
    if (!active) return;
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      notify('金额必须是大于 0 的实际发生额');
      return;
    }
    updateWorkspace((current) => ({
      ...current,
      ledger: [{ id: createId('ledger'), opportunityId: active.id, type, amount: numericAmount, occurredAt, note: note.trim() }, ...current.ledger],
    }));
    setAmount('');
    setNote('');
    setOccurredAt(todayISO());
    notify(type === 'income' ? '实收已登记' : '实支已登记');
  }

  function removeEntry(id: string) {
    if (!window.confirm('确定删除这条实际收支记录？此操作不可撤销。')) return;
    updateWorkspace((current) => ({ ...current, ledger: current.ledger.filter((item) => item.id !== id) }));
    notify('记录已删除');
  }

  return (
    <div className="view-stack ledger-view">
      <SectionTitle eyebrow={`${active.title} / 实际台账`} title="只记发生的钱，不画未来的饼" description="金额单位为人民币元，来源是你录入的实际收支。现金结余 = 实收 − 实支，不自动计入劳动价值，因此不等于利润。" />

      <PurposeNote
        purpose="回答“赚到钱没有”，而不是“看起来有没有前景”。只登记已经发生的收支。"
        output="实际收入、实际支出、现金结余，以及单独记录的交付小时。"
        caveat="现金结余＝实收−实支，未计入你的劳动价值，因此不等于利润，也不能用来推断时薪或 ROI。"
      />

      <section className="ledger-ledger">
        <div className="ledger-main-number"><span>现金结余</span><strong>{formatMoney(totals.balance)}</strong><small>算法：当前机会全部实际收入 − 全部实际支出</small></div>
        <dl>
          <div><dt>实际收入</dt><dd>{formatMoney(totals.income)}</dd></div>
          <div><dt>实际支出</dt><dd>{formatMoney(totals.expense)}</dd></div>
          <div><dt>交付小时</dt><dd>{totals.hours.toFixed(1)} h</dd></div>
        </dl>
        <p>已知误差：未录入的支出、免费工具和你的劳动时间都会使现金结余无法代表完整经济性；不要用此数字推断时薪或 ROI。</p>
      </section>

      <section className="paper-section">
        <div className="split-heading"><div><p className="eyebrow">新增记录</p><h2>一笔一来源</h2></div><span>单位：元</span></div>
        <form className="ledger-form" onSubmit={addEntry}>
          <label>类型<select value={type} onChange={(event) => setType(event.target.value as 'income' | 'expense')}><option value="income">实际收入</option><option value="expense">实际支出</option></select></label>
          <label>金额<input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} required placeholder="0.00" /></label>
          <label>发生日期<input type="date" value={occurredAt} onChange={(event) => setOccurredAt(event.target.value)} required /></label>
          <label className="grow">说明与来源<input value={note} onChange={(event) => setNote(event.target.value)} required placeholder="例如：首单转账 / 工具订阅，另存原始凭证" /></label>
          <button className="button primary" type="submit">登记</button>
        </form>
      </section>

      <section className="paper-section">
        <div className="split-heading"><div><p className="eyebrow">明细</p><h2>{entries.length} 条实际记录</h2></div><button className="text-link" onClick={() => navigate('validation')}>核对交付小时 →</button></div>
        {entries.length === 0 ? <EmptyState title="还没有实际收支" description="询价、意向和预计收入不属于这里。发生第一笔试单或工具支出后再登记。" /> : (
          <div className="table-wrap"><table><thead><tr><th>日期</th><th>类型</th><th>说明与来源</th><th className="number-cell">金额</th><th><span className="sr-only">操作</span></th></tr></thead><tbody>{entries.map((entry) => <tr key={entry.id}><td>{entry.occurredAt}</td><td><span className={entry.type === 'income' ? 'tag positive' : 'tag'}>{entry.type === 'income' ? '实收' : '实支'}</span></td><td>{entry.note}</td><td className="number-cell">{entry.type === 'income' ? '+' : '−'}{formatMoney(entry.amount)}</td><td><button className="text-link danger-text" onClick={() => removeEntry(entry.id)}>删除</button></td></tr>)}</tbody></table></div>
        )}
      </section>
    </div>
  );
}
