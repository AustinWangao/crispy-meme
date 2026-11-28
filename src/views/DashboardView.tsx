import { useState } from 'react';
import type { FormEvent } from 'react';
import { STAGE_DEFINITIONS } from '../data';
import { advanceStage, calculateLedger, getGateStatus, rollbackStage, stopOpportunity } from '../score';
import type { Task } from '../model';
import { EmptyState, Modal, PurposeNote, SectionTitle, StageRail, createId, formatMoney, todayISO } from './shared';
import type { ViewProps } from './shared';

type TransitionMode = 'advance' | 'rollback' | 'stop';

export function DashboardView(props: ViewProps) {
  const { workspace, active, updateWorkspace, updateOpportunity, navigate, notify } = props;
  const [transitionMode, setTransitionMode] = useState<TransitionMode | null>(null);
  const [transitionEvidence, setTransitionEvidence] = useState('');
  const [transitionDate, setTransitionDate] = useState(todayISO());
  const [transitionError, setTransitionError] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState('');

  if (!active) {
    return (
      <div className="view-stack">
        <SectionTitle eyebrow="今日作战台" title="先选择一个真实问题" description="工作台不会替你编造客户或收入。新建机会后，从第一条访谈证据开始。" />
        <EmptyState title="还没有当前机会" description="可以新建自己的假设，或从机会池打开一个待验证模板。" action={<button className="button primary" onClick={() => navigate('opportunities')}>打开机会池</button>} />
      </div>
    );
  }

  const gate = getGateStatus(active, workspace.interviews, workspace.experiments, workspace.ledger);
  const ledger = calculateLedger(workspace.ledger, workspace.experiments, active.id);
  const interviews = workspace.interviews.filter((item) => item.opportunityId === active.id);
  const experiments = workspace.experiments.filter((item) => item.opportunityId === active.id);
  const tasks = workspace.tasks.filter((item) => item.opportunityId === active.id);
  const nextTask = tasks.find((item) => !item.done);
  const stage = STAGE_DEFINITIONS.find((item) => item.id === active.stage)!;

  function openTransition(mode: TransitionMode) {
    setTransitionMode(mode);
    setTransitionEvidence('');
    setTransitionError('');
    setTransitionDate(todayISO());
  }

  function submitTransition(event: FormEvent) {
    event.preventDefault();
    if (!active || !transitionMode) return;
    try {
      const next = transitionMode === 'advance'
        ? advanceStage(active, workspace.interviews, workspace.experiments, workspace.ledger, transitionEvidence, transitionDate)
        : transitionMode === 'rollback'
          ? rollbackStage(active, transitionEvidence, transitionDate)
          : stopOpportunity(active, transitionEvidence, transitionDate);
      updateOpportunity(active.id, () => next);
      setTransitionMode(null);
      notify(transitionMode === 'advance' ? '已留证推进到下一阶段' : transitionMode === 'rollback' ? '已回退，原记录仍保留' : '已停止该机会，记录未删除');
    } catch (error) {
      setTransitionError(error instanceof Error ? error.message : '操作未完成');
    }
  }

  function addTask(event: FormEvent) {
    event.preventDefault();
    if (!active || !taskTitle.trim()) return;
    const task: Task = {
      id: createId('task'), opportunityId: active.id, title: taskTitle.trim(), done: false, dueDate: taskDate,
    };
    updateWorkspace((current) => ({ ...current, tasks: [task, ...current.tasks] }));
    setTaskTitle('');
    setTaskDate('');
    notify('下一动作已加入');
  }

  return (
    <div className="view-stack dashboard-view">
      <section className="opportunity-hero">
        <div>
          <p className="eyebrow">当前机会 / {stage.label}</p>
          <h1>{active.title}</h1>
          <p>{active.problem}</p>
        </div>
        <button className="button quiet" onClick={() => navigate('opportunities')}>评估与设置</button>
      </section>

      <PurposeNote
        purpose="决定今天到底做什么，避免一直研究、一直准备。一次只聚焦一个当前机会。"
        output="今天的下一动作、距离下一阶段的证据缺口、实际现金与交付小时。"
        caveat="本页不直接产生收入，它只让今天更接近真实证据和第一笔实收。"
      />

      <StageRail current={active.stage} />

      <div className="dashboard-grid">
        <div className="dashboard-main view-stack">
          <section className="paper-section next-action-section">
            <p className="eyebrow">下一步，不是宏大路线图</p>
            <h2>{nextTask ? nextTask.title : stage.outcome}</h2>
            {nextTask?.dueDate ? <p className="muted">目标日期：{nextTask.dueDate}</p> : null}
            <div className="button-row">
              <button className="button primary" onClick={() => navigate(active.stage === 'review' ? 'review' : 'validation')}>
                {active.stage === 'review' ? '写周报复盘' : '补充验证记录'}
              </button>
              {nextTask ? (
                <button className="button quiet" onClick={() => updateWorkspace((current) => ({
                  ...current,
                  tasks: current.tasks.map((task) => task.id === nextTask.id ? { ...task, done: true } : task),
                }))}>标记完成</button>
              ) : null}
            </div>
            <form className="inline-form task-quick-form" onSubmit={addTask}>
              <label className="grow">下一动作<input value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} placeholder="例如：约一家可接触的门店做问题访谈" required /></label>
              <label>目标日期<input type="date" value={taskDate} onChange={(event) => setTaskDate(event.target.value)} /></label>
              <button className="button quiet" type="submit">添加</button>
            </form>
          </section>

          <section className="paper-section">
            <div className="split-heading">
              <div><p className="eyebrow">阶段门</p><h2>{gate.nextStage ? `进入${STAGE_DEFINITIONS.find((item) => item.id === gate.nextStage)?.label}` : '已到复盘阶段'}</h2></div>
              <span className={gate.canAdvance || !gate.nextStage ? 'status-dot ready' : 'status-dot'}>{!gate.nextStage ? '持续复盘' : gate.canAdvance ? '证据已齐' : '仍缺证据'}</span>
            </div>
            {!gate.nextStage ? (
              <p className="success-note">付费验证门已通过；仍需按周记录新证据。到达复盘不等于市场已被证明，也不建议自动扩大投入。</p>
            ) : gate.missing.length > 0 ? (
              <ul className="check-list warning-list">{gate.missing.map((item) => <li key={item}>{item}</li>)}</ul>
            ) : (
              <p className="success-note">可以推进，但仍要写明这次判断依据；阶段通过不代表市场已被证明。</p>
            )}
            <div className="button-row">
              {gate.nextStage ? <button className="button primary" disabled={!gate.canAdvance || active.status !== 'active'} onClick={() => openTransition('advance')}>留证推进</button> : null}
              {active.stage !== 'definition' ? <button className="button quiet" onClick={() => openTransition('rollback')}>留证回退</button> : null}
              {active.status === 'active' ? <button className="button danger-text" onClick={() => openTransition('stop')}>停止机会</button> : null}
            </div>
            {active.status !== 'active' ? (
              <div className="stopped-note">
                <strong>{active.status === 'stopped' ? '已停止' : '已归档'}</strong>
                <p>{active.stopReason || '记录保留，可随时恢复继续验证。'}</p>
                <button className="button quiet" onClick={() => updateOpportunity(active.id, (current) => ({ ...current, status: 'active', stopReason: undefined }))}>重新打开</button>
              </div>
            ) : null}
          </section>

          <section className="paper-section">
            <SectionTitle eyebrow="执行证据" title="本机会记录" description="数量只是投入，不是结论；结论仍要看记录内容。" />
            <div className="evidence-counts">
              <button onClick={() => navigate('validation')}><strong>{interviews.length}</strong><span>访谈</span></button>
              <button onClick={() => navigate('validation')}><strong>{experiments.length}</strong><span>实验</span></button>
              <button onClick={() => navigate('validation')}><strong>{active.gateLog.length}</strong><span>阶段决策</span></button>
            </div>
          </section>
        </div>

        <aside className="dashboard-aside">
          <section className="ink-panel">
            <p className="eyebrow">实际现金 / 人民币</p>
            <strong className="cash-number">{formatMoney(ledger.balance)}</strong>
            <p>实收 {formatMoney(ledger.income)} − 实支 {formatMoney(ledger.expense)}</p>
            <div className="ink-divider" />
            <p>已记录交付 {ledger.hours.toFixed(1)} 小时</p>
            <small>现金结余未计你的劳动价值，不等于利润或 ROI。</small>
            <button className="text-link light" onClick={() => navigate('ledger')}>登记实际收支 →</button>
          </section>
          <section className="aside-note">
            <p className="eyebrow">零基础防线</p>
            <ul className="plain-list">
              <li>不先训练模型或购买昂贵算力</li>
              <li>不先囤货、投广告或辞职</li>
              <li>不把口头兴趣记成付费</li>
              <li>相关变化没有对照，只写“疑似”</li>
            </ul>
          </section>
        </aside>
      </div>

      <Modal open={transitionMode !== null} title={transitionMode === 'advance' ? '留证推进' : transitionMode === 'rollback' ? '留证回退' : '停止这个机会'} onClose={() => setTransitionMode(null)}>
        <form className="form-stack" onSubmit={submitTransition}>
          <p className="form-intro">这次决定由什么输入支持？记录会进入阶段日志，原证据不会被改写。</p>
          <label>{transitionMode === 'stop' ? '停止理由与证据' : '证据说明'}
            <textarea value={transitionEvidence} onChange={(event) => setTransitionEvidence(event.target.value)} rows={4} required placeholder="例如：5 次访谈记录 I-1 至 I-5，其中 3 人展示了近一周相同问题。" />
          </label>
          <label>证据日期<input type="date" value={transitionDate} onChange={(event) => setTransitionDate(event.target.value)} required /></label>
          {transitionError ? <p className="form-error" role="alert">{transitionError}</p> : null}
          <div className="modal-actions"><button type="button" className="button quiet" onClick={() => setTransitionMode(null)}>取消</button><button className={transitionMode === 'stop' ? 'button danger' : 'button primary'} type="submit">确认并记录</button></div>
        </form>
      </Modal>
    </div>
  );
}
