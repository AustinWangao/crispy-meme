import { learningConcepts, pathwayNotes, researchSources } from '../data';
import { PurposeNote, SectionTitle } from './shared';
import type { ViewProps } from './shared';

export function LearnView({ navigate }: ViewProps) {
  return (
    <div className="view-stack learn-view">
      <section className="editorial-hero">
        <p className="eyebrow">认知地图 / 先校准，再行动</p>
        <h1>AGI 是远方议题，<br />客户问题是今天的事。</h1>
        <p>研发、开发和应用不是同一条赛道。对个人而言，使用现有能力解决具体问题，不等于参与基础模型竞赛。</p>
      </section>

      <PurposeNote
        purpose="选对参与方式：研发、开发还是应用，避免把“参与 AGI”理解成训练大模型或购买算力。"
        output="适合当前资源约束的参与路径，以及“现在做什么、暂时不做什么”的边界清单。"
        caveat="认知地图只能减少方向误判，不能证明客户愿意付钱；需求仍需用访谈和实收验证。"
      />

      <section className="paper-section">
        <SectionTitle eyebrow="01 / 概念边界" title="五个词，五种工作" description="点击展开。定义来自对应原始资料；个人行动建议属于本工作台推断，不代表来源机构背书。" />
        <div className="concept-list">
          {learningConcepts.map((concept, index) => {
            const source = researchSources.find((item) => item.id === concept.sourceId);
            return (
              <details key={concept.id} className="concept-item" open={index === 0}>
                <summary><span>{String(index + 1).padStart(2, '0')}</span><strong>{concept.title}</strong><small>{concept.kicker}</small></summary>
                <div className="concept-body">
                  <p>{concept.description}</p>
                  <div className="boundary-note"><strong>边界</strong><p>{concept.boundary}</p></div>
                  {source ? <a href={source.url} target="_blank" rel="noreferrer">查看原始来源：{source.publisher} ↗</a> : null}
                </div>
              </details>
            );
          })}
        </div>
      </section>

      <section className="paper-section">
        <SectionTitle eyebrow="02 / 三条路径" title="同一个模型，不同的胜负手" description="以下是路径选择框架，不是收入排名。" />
        <div className="pathway-table">
          {pathwayNotes.map((path) => (
            <article key={path.label}>
              <span className="pathway-label">{path.label}</span>
              <h3>{path.question}</h3>
              <dl>
                <div><dt>关键约束</dt><dd>{path.constraint}</dd></div>
                <div><dt>个人第一步</dt><dd>{path.move}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="strategy-sheet">
        <div>
          <p className="eyebrow">面向当前起点的默认策略 / 建议</p>
          <h2>先服务，后半自动化，最后才考虑产品。</h2>
          <p>主选是用现有工具人工交付一个小结果；备选是先补一项可交付技能；中间态是固定模板加人工质检。若无法触达目标客户，或连续访谈显示痛点分散，推荐会反转，应换人群而不是继续加功能。</p>
        </div>
        <div className="strategy-rules">
          <p><span>现在做</span>找一个能直接接触的人，问清最近一次问题。</p>
          <p><span>暂不做</span>训练模型、开发通用 Agent 平台、承诺被动收入。</p>
          <p><span>判断稳定性</span>同一输入重访可能改变结论；真实付费与重复交付比评分更能改变推荐。</p>
        </div>
        <button className="button primary" onClick={() => navigate('opportunities')}>把方向写成待验证假设</button>
      </section>

      <section className="paper-section">
        <SectionTitle eyebrow="03 / 来源簿" title="事实必须能回到原文" description="核验日期表示本次阅读时间，不表示资料发布日期。网页内容可能更新，重要决策应重新打开核对。" />
        <div className="source-list">
          {researchSources.map((source) => (
            <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="source-item">
              <span className="tag">事实来源</span>
              <strong>{source.title}</strong>
              <p>{source.summary}</p>
              <small>{source.publisher} · 核验于 {source.verifiedAt} ↗</small>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
