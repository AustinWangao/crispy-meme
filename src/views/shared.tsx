import { useEffect, useId, useRef } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import type { Opportunity, Workspace } from '../model';

export type ViewKey = 'dashboard' | 'learn' | 'opportunities' | 'validation' | 'ledger' | 'review' | 'guide';

export interface ViewProps {
  workspace: Workspace;
  active: Opportunity | null;
  updateWorkspace: (updater: (current: Workspace) => Workspace) => void;
  updateOpportunity: (id: string, updater: (opportunity: Opportunity) => Opportunity) => void;
  setActive: (id: string) => void;
  navigate: (view: ViewKey) => void;
  notify: (message: string) => void;
  setWorkspace: Dispatch<SetStateAction<Workspace>>;
}

export function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function todayISO(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export function formatMoney(value: number): string {
  return `¥${new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`;
}

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}

export function Modal({ open, title, onClose, children, wide = false }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={wide ? 'modal modal-wide' : 'modal'}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClose={onClose}
    >
      <div className="modal-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="关闭对话框">×</button>
      </div>
      {children}
    </dialog>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <span className="empty-mark" aria-hidden="true">＋</span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function SectionTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="section-title">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function PurposeNote({ purpose, output, caveat }: { purpose: string; output: string; caveat?: string }) {
  return (
    <aside className="purpose-note">
      <div className="purpose-main">
        <p className="eyebrow">本板块作用</p>
        <p className="purpose-text">{purpose}</p>
      </div>
      <div className="purpose-output">
        <p className="eyebrow">产出结果</p>
        <p>{output}</p>
        {caveat ? <small>{caveat}</small> : null}
      </div>
    </aside>
  );
}

export function StageRail({ current }: { current: Opportunity['stage'] }) {
  const stages: { id: Opportunity['stage']; label: string }[] = [
    { id: 'definition', label: '定义' },
    { id: 'interviews', label: '访谈' },
    { id: 'delivery', label: '交付' },
    { id: 'payment', label: '付费' },
    { id: 'review', label: '复盘' },
  ];
  const currentIndex = stages.findIndex((stage) => stage.id === current);
  return (
    <ol className="stage-rail" aria-label="验证阶段">
      {stages.map((stage, index) => (
        <li key={stage.id} className={index < currentIndex ? 'is-done' : index === currentIndex ? 'is-current' : ''} aria-current={index === currentIndex ? 'step' : undefined}>
          <span>{String(index + 1).padStart(2, '0')}</span>{stage.label}
        </li>
      ))}
    </ol>
  );
}
