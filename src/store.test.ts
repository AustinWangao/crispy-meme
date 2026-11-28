import { describe, expect, it } from 'vitest';
import type { Workspace } from './model';
import { loadWorkspace, parseWorkspace, saveWorkspace, serializeWorkspace, STORAGE_KEY } from './store';

const workspace: Workspace = {
  version: 1,
  activeOpportunityId: null,
  opportunities: [],
  interviews: [],
  experiments: [],
  tasks: [],
  ledger: [],
  reviews: [],
  updatedAt: '2026-11-29T00:00:00.000Z',
};

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear() { values.clear(); },
    getItem(key) { return values.get(key) ?? null; },
    key(index) { return [...values.keys()][index] ?? null; },
    removeItem(key) { values.delete(key); },
    setItem(key, value) { values.set(key, value); },
  };
}

describe('工作区持久化', () => {
  it('保存后可以从同一 Storage 恢复', () => {
    const storage = memoryStorage();
    saveWorkspace(storage, workspace);
    expect(storage.getItem(STORAGE_KEY)).not.toBeNull();
    expect(loadWorkspace(storage)).toEqual(workspace);
  });

  it('没有保存数据时返回 null', () => {
    expect(loadWorkspace(memoryStorage())).toBeNull();
  });

  it('序列化与解析完整往返', () => {
    expect(parseWorkspace(serializeWorkspace(workspace))).toEqual(workspace);
  });

  it('拒绝损坏 JSON，不静默覆盖原数据', () => {
    const storage = memoryStorage();
    saveWorkspace(storage, workspace);
    storage.setItem(STORAGE_KEY, '{broken');
    expect(() => loadWorkspace(storage)).toThrow('格式');
    expect(storage.getItem(STORAGE_KEY)).toBe('{broken');
  });

  it('拒绝未知版本和不合法金额', () => {
    expect(() => parseWorkspace(JSON.stringify({ ...workspace, version: 2 }))).toThrow('版本');
    const invalid = {
      ...workspace,
      ledger: [{ id: '1', opportunityId: '1', type: 'income', amount: -1, occurredAt: '2026-11-29', note: '无效' }],
    };
    expect(() => parseWorkspace(JSON.stringify(invalid))).toThrow('金额');
  });

  it('拒绝字段残缺的嵌套实验和复盘记录', () => {
    const invalidExperiment = {
      ...workspace,
      experiments: [{ id: 'experiment-1', opportunityId: 'opp-1', status: 'passed', hours: 1 }],
    };
    expect(() => parseWorkspace(JSON.stringify(invalidExperiment))).toThrow('实验');

    const invalidReview = {
      ...workspace,
      reviews: [{ id: 'review-1', decision: 'continue', monitor: { metric: 3 } }],
    };
    expect(() => parseWorkspace(JSON.stringify(invalidReview))).toThrow('复盘');
  });
});
