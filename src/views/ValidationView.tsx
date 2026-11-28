import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ExperimentStatus } from '../model';
import { EmptyState, PurposeNote, SectionTitle, createId, todayISO } from './shared';
import type { ViewProps } from './shared';

const interviewInitial = {
  date: todayISO(), role: '', currentAlternative: '', pain: '', confirmsProblem: false,
  paymentSignal: '', quote: '', nextStep: '',
};

const experimentInitial = {
  title: '', hypothesis: '', variable: '', successSignal: '', failureSignal: '', neededData: '',
  evidence: '', status: 'planned' as ExperimentStatus, hours: 0,
};

export function ValidationView({ workspace, active, updateWorkspace, navigate, notify }: ViewProps) {
  const [interviewDraft, setInterviewDraft] = useState(interviewInitial);
  const [experimentDraft, setExperimentDraft] = useState(experimentInitial);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState('');

  if (!active) {
    return <EmptyState title="先选择机会" description="访谈、实验和任务必须归属于一个具体问题。" action={<button className="button primary" onClick={() => navigate('opportunities')}>打开机会池</button>} />;
  }

  const interviews = workspace.interviews.filter((item) => item.opportunityId === active.id);
  const experiments = workspace.experiments.filter((item) => item.opportunityId === active.id);
  const tasks = workspace.tasks.filter((item) => item.opportunityId === active.id);
  const confirmed = interviews.filter((item) => item.confirmsProblem).length;

  function addInterview(event: FormEvent) {
    event.preventDefault();
    if (!active) return;
    updateWorkspace((current) => ({
      ...current,
      interviews: [{ ...interviewDraft, id: createId('interview'), opportunityId: active.id }, ...current.interviews],
    }));
    setInterviewDraft({ ...interviewInitial, date: todayISO() });
    notify('访谈已记录；请区分原话与自己的解释');
  }

  function addExperiment(event: FormEvent) {
    event.preventDefault();
    if (!active) return;
    updateWorkspace((current) => ({
      ...current,
      experiments: [{
        ...experimentDraft, id: createId('experiment'), opportunityId: active.id, createdAt: new Date().toISOString(),
      }, ...current.experiments],
    }));
    setExperimentDraft(experimentInitial);
    notify('实验已建立，唯一改变量已锁定');
  }

  function addTask(event: FormEvent) {
    event.preventDefault();
    if (!active) return;
    updateWorkspace((current) => ({
      ...current,
      tasks: [{ id: createId('task'), opportunityId: active.id, title: taskTitle.trim(), done: false, dueDate: taskDate }, ...current.tasks],
    }));
    setTaskTitle('');
    setTaskDate('');
  }

  return (
    <div className="view-stack validation-view">
      <SectionTitle eyebrow={`${active.title} / 验证记录`} title="把“我觉得”改成可回查的证据" description="访谈证明有人怎么说，实验证明这次怎么做，实收证明是否真的付钱。三者不能互相替代。" />

      <PurposeNote
        purpose="证明问题真实存在，并且你能把结果交付出去。访谈问最近一次发生的事，实验先人工交付。"
        output="可回查的访谈原话、共同问题确认人数、单变量实验结果证据和阶段决策日志。"
        caveat="访谈证明客户怎么说，实验证明你能怎么做，实收证明是否真的付钱，三者不能互相替代。"
      />

      <section className="validation-progress paper-section">
        <div><span>访谈记录</span><strong>{interviews.length} / {active.validationPlan.interviewTarget}</strong></div>
        <div><span>共同问题确认</span><strong>{confirmed} / {active.validationPlan.sharedProblemTarget}</strong></div>
        <div><span>已通过交付实验</span><strong>{experiments.filter((item) => item.status === 'passed' && item.evidence.trim()).length}</strong></div>
      </section>

      <section className="paper-section">
        <div className="split-heading"><div><p className="eyebrow">01 / 访谈</p><h2>问最近一次，不问“你会不会买”</h2></div><span>{interviews.length} 条</span></div>
        <details className="form-fold">
          <summary>新增访谈</summary>
          <form className="form-stack fold-content" onSubmit={addInterview}>
            <div className="form-grid two-columns">
              <label>访谈日期<input type="date" value={interviewDraft.date} onChange={(event) => setInterviewDraft({ ...interviewDraft, date: event.target.value })} required /></label>
              <label>对象角色<input value={interviewDraft.role} onChange={(event) => setInterviewDraft({ ...interviewDraft, role: event.target.value })} required placeholder="例如：门店经营者，不写真实姓名" /></label>
              <label className="full-field">最近一次问题与原话<textarea rows={3} value={interviewDraft.quote} onChange={(event) => setInterviewDraft({ ...interviewDraft, quote: event.target.value })} required placeholder="尽量记录对方原话，不替对方总结成需求" /></label>
              <label>问题造成的影响<textarea rows={3} value={interviewDraft.pain} onChange={(event) => setInterviewDraft({ ...interviewDraft, pain: event.target.value })} required /></label>
              <label>当前替代方案<textarea rows={3} value={interviewDraft.currentAlternative} onChange={(event) => setInterviewDraft({ ...interviewDraft, currentAlternative: event.target.value })} required /></label>
              <label>付费信号<textarea rows={2} value={interviewDraft.paymentSignal} onChange={(event) => setInterviewDraft({ ...interviewDraft, paymentSignal: event.target.value })} required placeholder="无信号也可以如实记录；不要诱导报价" /></label>
              <label>下一步<textarea rows={2} value={interviewDraft.nextStep} onChange={(event) => setInterviewDraft({ ...interviewDraft, nextStep: event.target.value })} required /></label>
            </div>
            <label className="checkbox-field"><input type="checkbox" checked={interviewDraft.confirmsProblem} onChange={(event) => setInterviewDraft({ ...interviewDraft, confirmsProblem: event.target.checked })} />对方明确确认本次要验证的共同问题</label>
            <button className="button primary" type="submit">保存访谈</button>
          </form>
        </details>
        {interviews.length === 0 ? <p className="empty-inline">还没有访谈。先问“上一次发生是什么时候、你怎么处理”，不要先展示产品。</p> : (
          <div className="record-list">{interviews.map((item) => (
            <article className="record-item" key={item.id}>
              <div className="record-head"><strong>{item.role}</strong><span>{item.date}</span><span className={item.confirmsProblem ? 'tag positive' : 'tag'}>{item.confirmsProblem ? '确认共同问题' : '未确认共同问题'}</span></div>
              <blockquote>“{item.quote}”</blockquote>
              <dl className="record-details"><div><dt>影响</dt><dd>{item.pain}</dd></div><div><dt>替代</dt><dd>{item.currentAlternative}</dd></div><div><dt>付费信号</dt><dd>{item.paymentSignal}</dd></div><div><dt>下一步</dt><dd>{item.nextStep}</dd></div></dl>
            </article>
          ))}</div>
        )}
      </section>

      <section className="paper-section">
        <div className="split-heading"><div><p className="eyebrow">02 / 单变量实验</p><h2>先人工交付，再决定自动化</h2></div><span>{experiments.length} 条</span></div>
        <details className="form-fold">
          <summary>新增实验</summary>
          <form className="form-stack fold-content" onSubmit={addExperiment}>
            <div className="form-grid two-columns">
              <label className="full-field">实验名称<input value={experimentDraft.title} onChange={(event) => setExperimentDraft({ ...experimentDraft, title: event.target.value })} required /></label>
              <label className="full-field">待验证假设<textarea rows={2} value={experimentDraft.hypothesis} onChange={(event) => setExperimentDraft({ ...experimentDraft, hypothesis: event.target.value })} required /></label>
              <label className="full-field">唯一改变量<input value={experimentDraft.variable} onChange={(event) => setExperimentDraft({ ...experimentDraft, variable: event.target.value })} required placeholder="本轮只改变什么？其他条件尽量保持一致" /></label>
              <label>成功信号<textarea rows={2} value={experimentDraft.successSignal} onChange={(event) => setExperimentDraft({ ...experimentDraft, successSignal: event.target.value })} required /></label>
              <label>失败信号<textarea rows={2} value={experimentDraft.failureSignal} onChange={(event) => setExperimentDraft({ ...experimentDraft, failureSignal: event.target.value })} required /></label>
              <label className="full-field">后续所需数据<input value={experimentDraft.neededData} onChange={(event) => setExperimentDraft({ ...experimentDraft, neededData: event.target.value })} required /></label>
              <label>实际交付小时<input type="number" min={0} step={0.5} value={experimentDraft.hours} onChange={(event) => setExperimentDraft({ ...experimentDraft, hours: Number(event.target.value) })} required /></label>
              <label>状态<select value={experimentDraft.status} onChange={(event) => setExperimentDraft({ ...experimentDraft, status: event.target.value as ExperimentStatus })}><option value="planned">计划中</option><option value="running">进行中</option><option value="passed">已通过</option><option value="failed">未通过</option><option value="stopped">已停止</option></select></label>
              <label className="full-field">结果证据<textarea rows={2} value={experimentDraft.evidence} onChange={(event) => setExperimentDraft({ ...experimentDraft, evidence: event.target.value })} placeholder="计划阶段可留空；标记已通过前必须补充" /></label>
            </div>
            <button className="button primary" type="submit">保存实验</button>
          </form>
        </details>
        {experiments.length === 0 ? <p className="empty-inline">还没有实验。一个实验只改变一个变量，并提前写失败信号。</p> : (
          <div className="record-list">{experiments.map((item) => (
            <article className="record-item experiment-record" key={item.id}>
              <div className="record-head"><strong>{item.title}</strong><select aria-label={`${item.title}状态`} value={item.status} onChange={(event) => updateWorkspace((current) => ({ ...current, experiments: current.experiments.map((experiment) => experiment.id === item.id ? { ...experiment, status: event.target.value as ExperimentStatus } : experiment) }))}><option value="planned">计划中</option><option value="running">进行中</option><option value="passed">已通过</option><option value="failed">未通过</option><option value="stopped">已停止</option></select></div>
              <dl className="record-details"><div><dt>假设</dt><dd>{item.hypothesis}</dd></div><div><dt>唯一变量</dt><dd>{item.variable}</dd></div><div><dt>成功 / 失败</dt><dd>{item.successSignal} / {item.failureSignal}</dd></div><div><dt>后续数据</dt><dd>{item.neededData}</dd></div></dl>
              <div className="form-grid experiment-update-fields">
                <label>实际小时<input type="number" min={0} step={0.5} value={item.hours} onChange={(event) => updateWorkspace((current) => ({ ...current, experiments: current.experiments.map((experiment) => experiment.id === item.id ? { ...experiment, hours: Number(event.target.value) } : experiment) }))} /></label>
                <label>结果证据<textarea rows={2} value={item.evidence} onChange={(event) => updateWorkspace((current) => ({ ...current, experiments: current.experiments.map((experiment) => experiment.id === item.id ? { ...experiment, evidence: event.target.value } : experiment) }))} /></label>
              </div>
            </article>
          ))}</div>
        )}
      </section>

      <div className="two-section-grid">
        <section className="paper-section">
          <div className="split-heading"><div><p className="eyebrow">03 / 下一动作</p><h2>小任务</h2></div><span>{tasks.filter((item) => !item.done).length} 未完成</span></div>
          <form className="inline-form" onSubmit={addTask}><label className="grow">任务<input value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} required /></label><label>日期<input type="date" value={taskDate} onChange={(event) => setTaskDate(event.target.value)} /></label><button className="button quiet" type="submit">添加</button></form>
          {tasks.length === 0 ? <p className="empty-inline">把下一步写成可完成动作，不写“研究 AGI”。</p> : <ul className="task-list">{tasks.map((task) => <li key={task.id}><label className="checkbox-field"><input type="checkbox" checked={task.done} onChange={() => updateWorkspace((current) => ({ ...current, tasks: current.tasks.map((item) => item.id === task.id ? { ...item, done: !item.done } : item) }))} /><span className={task.done ? 'completed-text' : ''}>{task.title}</span></label><small>{task.dueDate || '无日期'}</small></li>)}</ul>}
        </section>

        <section className="paper-section">
          <div className="split-heading"><div><p className="eyebrow">04 / 决策日志</p><h2>不静默改写</h2></div><span>{active.gateLog.length} 条</span></div>
          {active.gateLog.length === 0 ? <p className="empty-inline">推进、回退和停止都会留在这里。</p> : <ol className="decision-log">{[...active.gateLog].reverse().map((log) => <li key={log.id}><span>{log.date} · {log.action === 'advance' ? '推进' : log.action === 'rollback' ? '回退' : '停止'}</span><p>{log.evidence}</p><small>{log.from} → {log.to ?? 'stopped'}</small></li>)}</ol>}
        </section>
      </div>
    </div>
  );
}
