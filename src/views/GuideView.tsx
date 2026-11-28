import { SectionTitle } from './shared';
import type { ViewProps } from './shared';

const outcomeCards = [
  {
    title: '证据',
    body: '客户最近一次真实发生的问题、客户原话，以及你交付后对方是否真的使用。问题描述和自我感受不算证据。',
  },
  {
    title: '实收',
    body: '实际收到的钱。询价、点赞、口头称赞和预计收入都不算；发生第一笔真实付款才跨过付费门。',
  },
  {
    title: '可复核的决定',
    body: '继续、调整还是停止，以及什么证据会推翻这个决定。没有回退阈值的决定不算决定。',
  },
];

const boardGuides = [
  {
    index: '01',
    name: '今日作战台',
    solves: '我今天到底该做什么，离下一道门还差什么。',
    strategy: '一次只聚焦一个当前机会；显示当前阶段、下一动作、证据缺口、实际现金与交付小时；证据不足不允许推进，判断失误可以留证回退或停止。',
    output: '今天最该完成的动作、缺失证据清单，以及每次推进、回退、停止的依据。',
    value: '把“继续研究 AGI”换成“今天约一位客户访谈”，减少无效准备。',
  },
  {
    index: '02',
    name: '机会池',
    solves: 'AGI 方向这么多，到底选哪一个值得验证。',
    strategy: '不从“市场很大”开始，而从你能接触到谁开始；写清客户、问题、现有替代方案、待验证假设和停止条件；把事实、推断、假设分开记录。',
    output: '一张可验证的机会假设卡、验证优先级，以及已有证据和仍属想象的部分。',
    value: '把“我要做一个行业 Agent”收窄成“我能帮身边几家门店解决什么”，避免在错误选题上开发。',
  },
  {
    index: '03',
    name: '验证记录',
    solves: '这个需求是真的吗，我到底能不能交付。',
    strategy: '访谈问最近一次发生的事而不是“以后会不会买”，记录原话、影响、替代办法和付费信号；实验先人工交付，每轮只改一个变量，并提前写好成功与失败信号。',
    output: '可回查的访谈原话、共同问题确认人数、实验结果证据、实际交付小时和决策日志。',
    value: '把“客户说不错”和“客户真的付钱”分成三件独立可验证的事。',
  },
  {
    index: '04',
    name: '实际收支',
    solves: '忙了这么久，究竟有没有发生真实交易。',
    strategy: '只登记已经发生的收入与支出，每笔保留日期、说明和来源；交付小时单独记录，不与现金混算。',
    output: '实际收入、实际支出、现金结余和已记录的交付小时。',
    value: '用一笔真实付款替代十次口头好评，同时看清工具与获客的真实成本。',
  },
  {
    index: '05',
    name: '周报复盘',
    solves: '什么时候该坚持，什么时候该换方向。',
    strategy: '每周只根据新增证据决定；没有单变量对照时至少列两个替代解释；同时锁定监控指标、数据来源、观察频率和回退判定值。',
    output: '继续、调整或停止的决定记录，支持它和推翻它的条件，以及下周的检查口径。',
    value: '及时止损，也防止因为已经投入时间而不断为失败项目找理由。',
  },
  {
    index: '06',
    name: 'AGI 认知地图',
    solves: '研发、开发、应用分别是什么，我这种起点该站哪里。',
    strategy: '区分基础研发、工程开发和行业应用的工作内容；重要概念保留原始来源；面向当前起点，默认先做人工服务，再半自动化，验证充分后才考虑做产品。',
    output: '一条适合当前资源约束的参与路径，以及“现在做什么、暂时不做什么”的边界清单。',
    value: '避免一开始就把参与 AGI 理解成训练大模型或买算力，把时间投在验证服务上。',
  },
];

const firstRunSteps = [
  { title: '先读认知地图，选定参与方式', body: '确认自己先做应用与服务，不先参加基础模型竞赛，也不先买算力。' },
  { title: '只建一个能接触到客户的机会', body: '写清客户、最近一次发生的问题、现有替代办法、待验证假设和停止条件。' },
  { title: '去做访谈，并试一次人工交付', body: '问最近一次，不先展示产品；每轮只改一个变量，记录实际交付小时。' },
  { title: '发生真实收付款就登记', body: '实收、实支、说明和来源逐笔录入；没有付款就如实保持未付费状态。' },
  { title: '每周做一次去留决定', body: '写下新增证据、两个替代解释、决定，以及回退判定值。' },
  { title: '每次回来先看今日作战台', body: '按缺口推进，不按兴趣推进；六个板块不需要每天全部填写。' },
];

const boundaries = [
  {
    title: '评分口径',
    body: '六项输入加权：Σ(评分 × 权重) ÷ Σ权重，范围 1–5。缺任一项或总权重为 0 时不出分；评分只用于排序，不是成功概率，也不估计收入。',
  },
  {
    title: '阶段门口径',
    body: '默认门槛是 5 次访谈、3 人确认共同问题、1 笔实际收入，可逐项编辑。它是低成本实验规则，不是行业标准，也不构成统计证明；通过阶段门不代表市场已被证明。',
  },
  {
    title: '台账口径',
    body: '现金结余＝当前机会全部实际收入 − 全部实际支出，来源是你录入的真实流水。未录入的支出、免费工具和你的劳动时间都不在其中，因此不等于利润，也不能用来推断时薪或 ROI。',
  },
  {
    title: '数据边界',
    body: '数据只保存在当前浏览器的本地存储，没有账号、没有云同步、没有模型 API。顶部可导出 JSON 备份、导入恢复；换设备或清理浏览器数据前请先导出。',
  },
];

const notDoing = [
  '不预测收入，不承诺收益，也不替你做投资决策。',
  '不代替你找客户、约访谈或完成交付。',
  '不把评分当成成功概率，不把口头兴趣记成付费。',
  '不在没有单变量对照时把相关变化写成因果。',
  '不替你决定停止；停止必须由你留证确认，记录不会被删除。',
];

export function GuideView({ navigate }: ViewProps) {
  return (
    <div className="view-stack guide-view">
      <SectionTitle
        eyebrow="使用说明 / 先看结果，再看功能"
        title="这套工作台不负责把页面填满"
        description="它的作用是用尽可能低的成本，换取三个可判定结果：真实的共同问题、能交付且有人付钱、明确的继续或停止决定。评分、访谈条数、实验数量都只是过程指标。"
      />

      <section className="paper-section">
        <SectionTitle eyebrow="01 / 最终只认三类结果" title="其他都是过程" />
        <div className="guide-result-grid">
          {outcomeCards.map((card) => (
            <article className="guide-result-card" key={card.title}>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="paper-section">
        <SectionTitle eyebrow="02 / 六个板块各管什么" title="解决什么 · 怎么用 · 产出什么" description="同一套例子贯穿：帮能接触到的餐饮店，把顾客评价整理成每周问题清单，先用现有 AI 加人工复核交付。" />
        <div className="guide-grid">
          {boardGuides.map((board) => (
            <article className="guide-card" key={board.index}>
              <div className="guide-card-head">
                <span>{board.index}</span>
                <h3>{board.name}</h3>
              </div>
              <dl>
                <div><dt>解决什么</dt><dd>{board.solves}</dd></div>
                <div><dt>怎么用</dt><dd>{board.strategy}</dd></div>
                <div><dt>产出结果</dt><dd>{board.output}</dd></div>
              </dl>
              <p className="guide-value"><strong>对你的作用：</strong>{board.value}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="paper-section">
        <SectionTitle eyebrow="03 / 第一次照着做" title="按证据推进，不按兴趣推进" description="不需要先把六个板块填满；完成一轮真实证据后，页面才有意义。" />
        <ol className="guide-steps">
          {firstRunSteps.map((step, index) => (
            <li key={step.title}>
              <span className="num">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <strong>{step.title}</strong>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="paper-section">
        <SectionTitle eyebrow="04 / 口径与边界" title="数字必须能回查" description="以下口径决定页面上的数字怎么算、适用到哪里。" />
        <div className="guide-boundary">
          {boundaries.map((item) => (
            <article className="guide-boundary-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="paper-section">
        <SectionTitle eyebrow="05 / 这套工具不做什么" title="能力边界" />
        <ul className="plain-list">
          {notDoing.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <div className="button-row guide-actions">
          <button className="button primary" onClick={() => navigate('opportunities')}>建第一个待验证假设</button>
          <button className="button quiet" onClick={() => navigate('learn')}>先看 AGI 认知地图</button>
        </div>
      </section>
    </div>
  );
}
