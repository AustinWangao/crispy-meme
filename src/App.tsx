import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { createInitialWorkspace } from './data';
import type { Opportunity, Workspace } from './model';
import { loadWorkspace, parseWorkspace, saveWorkspace, serializeWorkspace } from './store';
import { DashboardView } from './views/DashboardView';
import { GuideView } from './views/GuideView';
import { LearnView } from './views/LearnView';
import { OpportunitiesView } from './views/OpportunitiesView';
import { ValidationView } from './views/ValidationView';
import { LedgerView } from './views/LedgerView';
import { ReviewView } from './views/ReviewView';
import { Modal, todayISO } from './views/shared';
import type { ViewKey, ViewProps } from './views/shared';

const ONBOARDING_KEY = 'agi-opportunity-workbench:onboarded';

const navigation: { id: ViewKey; label: string; index: string }[] = [
  { id: 'dashboard', label: '今日作战台', index: '01' },
  { id: 'opportunities', label: '机会池', index: '02' },
  { id: 'validation', label: '验证记录', index: '03' },
  { id: 'ledger', label: '实际收支', index: '04' },
  { id: 'review', label: '周报复盘', index: '05' },
  { id: 'learn', label: 'AGI 认知地图', index: '06' },
  { id: 'guide', label: '使用说明', index: '07' },
];

function readInitialWorkspace(): { workspace: Workspace; error: string } {
  try {
    const saved = loadWorkspace(window.localStorage);
    return { workspace: saved ?? createInitialWorkspace(new Date().toISOString()), error: '' };
  } catch (error) {
    return {
      workspace: createInitialWorkspace(new Date().toISOString()),
      error: `${error instanceof Error ? error.message : '本地数据无法读取'}。当前打开的是临时工作区，尚未覆盖原数据。`,
    };
  }
}

function initialOnboarding(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDING_KEY) !== 'done';
  } catch {
    return true;
  }
}

export default function App() {
  const [initial] = useState(readInitialWorkspace);
  const [workspace, setWorkspace] = useState<Workspace>(initial.workspace);
  const [view, setView] = useState<ViewKey>('dashboard');
  const [persistEnabled, setPersistEnabled] = useState(!initial.error);
  const [persistenceError, setPersistenceError] = useState(initial.error);
  const [toast, setToast] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(initialOnboarding);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  useEffect(() => {
    if (!persistEnabled) return;
    try {
      saveWorkspace(window.localStorage, workspace);
      setPersistenceError('');
    } catch {
      setPersistenceError('浏览器无法保存本地数据。请立即导出 JSON 备份，并检查存储权限或剩余空间。');
    }
  }, [workspace, persistEnabled]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string) => setToast(message), []);
  const updateWorkspace = useCallback((updater: (current: Workspace) => Workspace) => {
    setWorkspace((current) => ({ ...updater(current), updatedAt: new Date().toISOString() }));
  }, []);
  const updateOpportunity = useCallback((id: string, updater: (opportunity: Opportunity) => Opportunity) => {
    updateWorkspace((current) => ({
      ...current,
      opportunities: current.opportunities.map((opportunity) => opportunity.id === id ? updater(opportunity) : opportunity),
    }));
  }, [updateWorkspace]);
  const setActive = useCallback((id: string) => {
    updateWorkspace((current) => ({ ...current, activeOpportunityId: id }));
  }, [updateWorkspace]);

  const active = workspace.opportunities.find((item) => item.id === workspace.activeOpportunityId) ?? null;

  function closeOnboarding() {
    setShowOnboarding(false);
    try { window.localStorage.setItem(ONBOARDING_KEY, 'done'); } catch { /* 临时使用不阻断 */ }
  }

  function exportData() {
    const blob = new Blob([serializeWorkspace(workspace)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agi-opportunity-workbench-${todayISO()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify('JSON 备份已导出');
  }

  async function importData(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const imported = parseWorkspace(await file.text());
      if (!window.confirm('导入会覆盖当前工作区。已确认当前数据另有备份，继续导入？')) return;
      setWorkspace(imported);
      setPersistEnabled(true);
      setPersistenceError('');
      setView('dashboard');
      notify('导入校验通过，工作区已恢复');
    } catch (error) {
      notify(error instanceof Error ? error.message : '导入失败，当前数据未改变');
    }
  }

  function enablePersistence() {
    if (!window.confirm('这将用当前临时工作区覆盖无法读取的本地数据。请先确认不再需要原数据，继续？')) return;
    setPersistEnabled(true);
    setPersistenceError('');
    notify('已启用本地保存');
  }

  const viewProps: ViewProps = {
    workspace, active, updateWorkspace, updateOpportunity, setActive, navigate: setView, notify, setWorkspace,
  };

  return (
    <>
      <a className="skip-link" href="#main-content">跳到主要内容</a>
      <header className="topbar">
        <button className="brand" onClick={() => setView('dashboard')} aria-label="返回今日作战台">
          <span className="brand-mark">A/</span>
          <span><strong>AGI 红利验证台</strong><small>先证据，后产品</small></span>
        </button>
        <div className="topbar-actions">
          <span className={persistenceError ? 'save-status error' : 'save-status'}><i aria-hidden="true" />{persistenceError ? '保存需注意' : persistEnabled ? '本地自动保存' : '临时工作区'}</span>
          <button className="button quiet small" onClick={() => fileInput.current?.click()}>导入</button>
          <input ref={fileInput} className="sr-only" type="file" accept="application/json,.json" onChange={importData} aria-label="导入工作区 JSON" />
          <button className="button ink small" onClick={exportData}>导出备份</button>
        </div>
      </header>

      {persistenceError ? (
        <div className="storage-alert" role="alert"><p>{persistenceError}</p><div><button className="button quiet small" onClick={exportData}>导出当前数据</button>{!persistEnabled ? <button className="button danger small" onClick={enablePersistence}>确认覆盖并启用保存</button> : null}</div></div>
      ) : null}

      <div className="app-shell">
        <aside className="sidebar">
          <nav aria-label="工作区导航">
            {navigation.map((item) => (
              <button key={item.id} className={view === item.id ? 'nav-item active' : 'nav-item'} onClick={() => setView(item.id)} aria-current={view === item.id ? 'page' : undefined}>
                <span>{item.index}</span><strong>{item.label}</strong>
              </button>
            ))}
          </nav>
          <div className="sidebar-context">
            <p className="eyebrow">当前焦点</p>
            <strong>{active?.title ?? '尚未选择机会'}</strong>
            <p>{active ? `${workspace.interviews.filter((item) => item.opportunityId === active.id).length} 次访谈 · ${workspace.ledger.filter((item) => item.opportunityId === active.id && item.type === 'income').length} 笔实收` : '从能接触的人开始'}</p>
          </div>
          <div className="sidebar-footer">
            <span className="local-seal">LOCAL / V1</span>
            <p>数据只保存在此浏览器。无账号、无云同步、无模型 API。</p>
            <button className="text-link" onClick={() => setShowOnboarding(true)}>重新打开使用引导</button>
          </div>
        </aside>

        <main id="main-content" className="main-content" tabIndex={-1}>
          {view === 'dashboard' ? <DashboardView {...viewProps} /> : null}
          {view === 'opportunities' ? <OpportunitiesView {...viewProps} /> : null}
          {view === 'validation' ? <ValidationView {...viewProps} /> : null}
          {view === 'ledger' ? <LedgerView {...viewProps} /> : null}
          {view === 'review' ? <ReviewView {...viewProps} /> : null}
          {view === 'learn' ? <LearnView {...viewProps} /> : null}
          {view === 'guide' ? <GuideView {...viewProps} /> : null}
        </main>
      </div>

      {toast ? <div className="toast" role="status">{toast}<button onClick={() => setToast('')} aria-label="关闭提示">×</button></div> : null}

      <Modal open={showOnboarding} title="先拿到一条真实证据" onClose={closeOnboarding}>
        <div className="onboarding-content">
          <p className="onboarding-lead">这不是 AGI 新闻库，也不是收益预测器。它帮你走完一个小闭环：</p>
          <ol>
            <li><span>01</span><div><strong>选一个能接触到客户的问题</strong><p>模板只是待验证假设，没有虚构评分和收入。</p></div></li>
            <li><span>02</span><div><strong>先访谈和人工交付</strong><p>证据不齐，阶段门不允许推进；评分不代表成功概率。</p></div></li>
            <li><span>03</span><div><strong>用实收和复盘决定去留</strong><p>每周检查指标、频率与回退阈值，数据可随时导出。</p></div></li>
          </ol>
          <div className="modal-actions"><button className="button quiet" onClick={() => { closeOnboarding(); setView('learn'); }}>先看认知地图</button><button className="button primary" onClick={() => { closeOnboarding(); setView('opportunities'); }}>开始真实建档</button></div>
          <p className="onboarding-link"><button type="button" className="text-link" onClick={() => { closeOnboarding(); setView('guide'); }}>先读完整使用说明 →</button></p>
        </div>
      </Modal>
    </>
  );
}
