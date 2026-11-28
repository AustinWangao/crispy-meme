import { describe, expect, it } from 'vitest';
import { createInitialWorkspace, researchSources, SCORE_DEFINITIONS } from './data';
import { SCORE_KEYS } from './model';

describe('初始内容', () => {
  it('提供三个不带虚构评分和收入的待验证假设', () => {
    const workspace = createInitialWorkspace('2026-11-29T00:00:00.000Z');
    expect(workspace.opportunities).toHaveLength(3);
    expect(workspace.ledger).toEqual([]);
    for (const opportunity of workspace.opportunities) {
      expect(opportunity.hypothesis.length).toBeGreaterThan(0);
      expect(Object.values(opportunity.scores).every((score) => score === null)).toBe(true);
    }
  });

  it('评分键和公开说明一一对应，权重合计为 100', () => {
    expect(SCORE_DEFINITIONS.map((item) => item.key)).toEqual([...SCORE_KEYS]);
    expect(SCORE_DEFINITIONS.reduce((sum, item) => sum + item.defaultWeight, 0)).toBe(100);
  });

  it('事实来源均附可访问路径和核验日期', () => {
    expect(researchSources.length).toBeGreaterThanOrEqual(4);
    for (const source of researchSources) {
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(source.claimType).toBe('fact');
    }
  });
});
