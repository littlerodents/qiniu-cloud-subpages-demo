/* ==========================================================================
   七牛云 Agentic Cloud · 核心子页视图 (views-core.js) · Mengjia V4 设计体系
   页面 1: Agentic Cloud / 页面 2: Managed Agents / 页面 3: Agent 沙箱
   ========================================================================== */
(function () {
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightCode(rawCode) {
    return escapeHtml(rawCode);
  }

  window.QN_UI = {
    escapeHtml: escapeHtml,
    highlightCode: highlightCode
  };

  window.QN_VIEWS = window.QN_VIEWS || {};

  function svgIcon(pathD, w) {
    const size = w || 24;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${pathD}</svg>`;
  }

  function renderSkillStrip(state, skillCmd, copyId) {
    const open = Boolean(state.skillsDrawerOpen);
    const mode = state.skillsMode || "agents";
    const agentCmd = "Read https://www.qiniu.com/llms.txt and follow the instructions.";
    const activeCmd = mode === "agents" ? agentCmd : skillCmd;

    return `
      <div class="ma-skill-row">
        <span class="ma-skill-chip">
          <code>${escapeHtml(skillCmd)}</code>
          <button type="button" class="ma-skill-btn" id="${copyId}">复制</button>
        </span>
        <button type="button" class="ma-link" data-skills-toggle="1" aria-expanded="${open}">For Agents ↗</button>
      </div>
      ${open ? `
        <div class="ma-skills-panel">
          <div class="ma-skills-tabs" role="tablist">
            <button type="button" role="tab" class="ma-skills-tab" data-skills-mode="agents" aria-selected="${mode === "agents"}">For Agents (llms.txt)</button>
            <button type="button" role="tab" class="ma-skills-tab" data-skills-mode="dev" aria-selected="${mode === "dev"}">For Developers (CLI)</button>
          </div>
          <div class="ma-skills-code">
            <code>${escapeHtml(activeCmd)}</code>
            <button type="button" class="ma-skill-btn" data-copy-text="${escapeHtml(activeCmd)}">复制</button>
          </div>
        </div>` : ""}`;
  }

  /* 通用四步引导演示卡 (.ma-screen.cr)，完全替代黑框 bash 终端墙 */
  function renderStepCard(opts) {
    const step = Math.max(1, Math.min(4, Number(opts.step || 1)));
    const tabsHtml = opts.stepLabels.map(function (lbl, idx) {
      const n = idx + 1;
      const isCur = n === step;
      const isPast = n < step;
      return `<button type="button" class="${isPast ? "past" : ""}" data-step-set="${opts.group}:${n}" ${isCur ? 'aria-current="step"' : ""}><i>${n}</i><span>${escapeHtml(lbl)}</span></button>`;
    }).join("");

    const scenePillsHtml = opts.scenes ? `
      <div class="cr-scene-pills" role="tablist" aria-label="切换场景">
        ${opts.scenes.map(function (sc) {
          return `<button type="button" role="tab" class="cr-scene-pill" ${opts.sceneAttr}="${escapeHtml(sc.key)}" aria-selected="${sc.active}">${escapeHtml(sc.label)}</button>`;
        }).join("")}
      </div>` : "";

    let bodyHtml = "";
    const cur = opts.steps[step - 1];
    if (step === 4) {
      bodyHtml = `
        <div class="ma-between">
          <h3>${escapeHtml(cur.heading)}</h3>
          <span class="badge-ok">✓ 已完成</span>
        </div>
        <div class="cr-events">
          ${opts.timeline.map(function (ev) {
            return `<div><time>${escapeHtml(ev.t)}</time><i></i><span>${escapeHtml(ev.label)}</span></div>`;
          }).join("")}
        </div>
        <div class="cr-deliver">
          <svg width="28" height="32" viewBox="0 0 32 36" fill="none"><path d="M5 2h14l8 8v23H5z" fill="#fff" stroke="#1570ef" stroke-width="1.6" stroke-linejoin="round"/><path d="M19 2v9h8" fill="#cfe0fa" stroke="#1570ef"/><path d="M10 17h12m-12 5h12m-12 5h7" stroke="#1570ef" stroke-width="2"/></svg>
          <div>
            <strong>${escapeHtml(opts.deliverFile)}</strong>
            <small>${escapeHtml(opts.deliverMeta)}</small>
          </div>
        </div>`;
    } else {
      bodyHtml = `
        <h3>${escapeHtml(cur.heading)}</h3>
        <dl class="cr-dl">
          <dt>${escapeHtml(cur.k1)}</dt><dd>${escapeHtml(cur.v1)}</dd>
          <dt>${escapeHtml(cur.k2)}</dt><dd>${escapeHtml(cur.v2)}</dd>
        </dl>
        <div class="cr-paper">
          <b>${escapeHtml(cur.noteTitle)}</b>
          ${escapeHtml(cur.noteText)}
        </div>`;
    }

    const nextText = step < 4 ? (opts.stepLabels[step] + " →") : opts.finalCtaText;

    return `
      <div class="ma-screen cr" aria-label="${escapeHtml(opts.title)}">
        <div class="ma-head">
          <div class="ma-tool">
            ${svgIcon('<rect x="2" y="3" width="20" height="18" rx="4"/><path d="m6 8 4 4-4 4m6 0h6"/>', 20)}
            <strong>${escapeHtml(opts.title)}</strong>
          </div>
          <button type="button" class="ma-link" id="${opts.playId}">▷ 回放过程</button>
        </div>
        ${scenePillsHtml}
        <div class="cr-tabs" role="group" aria-label="切换步骤">${tabsHtml}</div>
        <div class="cr-body">${bodyHtml}</div>
        <div class="cr-foot">
          <button type="button" class="ma-link cr-jump" data-step-set="${opts.group}:4">直接看结果</button>
          <button type="button" class="cr-prev" data-step-set="${opts.group}:${Math.max(1, step - 1)}" ${step === 1 ? "disabled" : ""} aria-label="上一步">←</button>
          ${step < 4
            ? `<button type="button" class="cr-next" data-step-set="${opts.group}:${step + 1}">${escapeHtml(nextText)}</button>`
            : `<button type="button" class="cr-next" id="${opts.finalCtaId}">${escapeHtml(nextText)}</button>`}
        </div>
      </div>`;
  }

  function renderCodeLines(lines, highlightIdx) {
    return lines.map(function (line, i) {
      return `<span class="src-line${i === highlightIdx ? " selected" : ""}">${escapeHtml(line)}</span>`;
    }).join("");
  }

  /* ==========================================================================
     页面 1：?page=agentic-cloud（Agentic Cloud 全栈总览）
     ========================================================================== */
  const AGENTIC_LAYERS = [
    {
      num: "01",
      name: "X-Fetch 网页抽取",
      desc: "并发抓取公开网页，直出结构化 Markdown 与 JSON。",
      linkText: "安装网页抽取技能 →",
      jump: "managed-agents",
      nodes: [
        { label: "输入目标网址", ico: '<circle cx="12" cy="12" r="9"/><path d="M2 12h20M12 3a14 14 0 0 1 0 18"/>' },
        { label: "并发清洗正文", ico: '<path d="M4 6h16M4 12h12M4 18h8"/>' },
        { label: "抽取结构字段", ico: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9h8M8 14h5"/>' },
        { label: "送入模型推理", ico: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>' }
      ]
    },
    {
      num: "02",
      name: "企业级 MaaS 网关",
      desc: "统一 OpenAI 接口，一把 Key 调度七大国产旗舰模型。",
      linkText: "查看模型与实测 →",
      jump: "maas-api",
      nodes: [
        { label: "统一入口调用", ico: '<path d="M12 2L2 7l10 5 10-5-10-5z"/>' },
        { label: "七大旗舰路由", ico: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>' },
        { label: "毫秒容灾切流", ico: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>' },
        { label: "统一账单对账", ico: '<path d="M4 19h16M6 15V9m6 6V5m6 10v-7"/>' }
      ]
    },
    {
      num: "03",
      name: "Agent 安全沙箱",
      desc: "180 毫秒拉起微虚拟机，隔离运行代码与浏览器。",
      linkText: "进入沙箱产品页 →",
      jump: "sandbox",
      nodes: [
        { label: "创建隔离环境", ico: '<rect x="3" y="4" width="18" height="16" rx="2"/>' },
        { label: "挂载只读存储", ico: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>' },
        { label: "执行代码测试", ico: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>' },
        { label: "快照自动回收", ico: '<polyline points="20 6 9 17 4 12"/>' }
      ]
    },
    {
      num: "04",
      name: "Managed Agents 托管",
      desc: "后台异步运行长任务，按活跃秒计费，空闲 0 元。",
      linkText: "进入托管产品页 →",
      jump: "managed-agents",
      nodes: [
        { label: "提交异步任务", ico: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>' },
        { label: "关页后台续跑", ico: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
        { label: "敏感动作审批", ico: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
        { label: "归档并推群", ico: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>' }
      ]
    }
  ];

  window.QN_VIEWS.renderAgenticCloud = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const sc = D.AGENTIC_SCENARIOS[state.agenticScenario];
    const archIdx = Math.max(0, Math.min(AGENTIC_LAYERS.length - 1, Number(state.archIdx || 0)));
    const curLayer = AGENTIC_LAYERS[archIdx];

    const stepCard = renderStepCard({
      group: "agentic",
      title: sc.tab,
      step: state.agenticStep,
      playId: "run-agentic-sim",
      finalCtaId: "side-agentic-cta",
      finalCtaText: "带样板进控制台 →",
      sceneAttr: "data-agentic-sc",
      scenes: [
        { key: "competitorXfetch", label: "竞品比对", active: state.agenticScenario === "competitorXfetch" },
        { key: "repoSandboxAudit", label: "仓库巡检", active: state.agenticScenario === "repoSandboxAudit" },
        { key: "multimodalOncall", label: "工单值班", active: state.agenticScenario === "multimodalOncall" }
      ],
      stepLabels: ["网页抽取", "模型归因", "沙箱校验", "交付结果"],
      steps: [
        { heading: sc.steps[0].title, k1: "接入端点", v1: "xfetch.qiniuapi.com", k2: "输出格式", v2: "Markdown / JSON", noteTitle: "执行说明", noteText: "并发读取公开页面并剔除导航噪声，直出干净语料。" },
        { heading: sc.steps[1].title, k1: "模型网关", v1: "api.qnaigc.com/v1", k2: "路由模型", v2: "DeepSeek / GLM / Kimi", noteTitle: "推理归因", noteText: "按预设结构提取差异字段与风险点，附带来源定位。" },
        { heading: sc.steps[2].title, k1: "隔离环境", v1: "cn-yangzhou-1 沙箱", k2: "安全边界", v2: "Vault 注入 · 零落盘", noteTitle: "沙箱验证", noteText: "在独立微虚拟机内跑通脚本校验，不污染业务主机。" },
        { heading: "后台交付完成" }
      ],
      timeline: sc.steps.map(function (s) { return { t: s.t, label: s.title }; }),
      deliverFile: sc.artifactPreview.title.split("/").pop(),
      deliverMeta: sc.estCost + " · " + sc.freeNote
    });

    return `
      <section class="ma-hero">
        <div class="ma-w ma-intro">
          <div class="ma-hero-copy">
            <div class="ma-kicker">${svgIcon('<path d="M2 7 12 2 22 7 12 12Z M2 12l10 5 10-5M2 17l10 5 10-5"/>')}Agentic Cloud</div>
            <h1 class="hero-h1">智能体云端<br><em>全栈运行时</em></h1>
            <p>一套入口串联抓取、国产模型、沙箱与托管，关页照常跑完。</p>
            <div class="ma-actions">
              <button type="button" class="ma-btn" id="hero-agentic-cta">免费体验样板 →</button>
              <a class="ma-btn alt" href="#products">查看核心产品</a>
            </div>
            <div class="ma-note">公测赠 10 小时免费时长，跑 30 分钟约 ¥0.25，空闲 ¥0。</div>
            ${renderSkillStrip(state, "npx skills add qiniu/skills", "copy-agentic-skill")}
          </div>
          ${stepCard}
        </div>
      </section>

      <nav class="ma-local" aria-label="本页目录">
        <div class="ma-w">
          <strong>Agentic Cloud</strong>
          <div class="ma-local-links">
            <a href="#benefits" class="current">核心优势</a>
            <a href="#products">产品矩阵</a>
            <a href="#architecture">四层架构</a>
            <a href="#compare">对比传统云</a>
            <a href="#faq">常见问题</a>
          </div>
          <a class="ma-link" href="https://portal.qiniu.com/agentapi" target="_blank" rel="noopener">进入控制台 →</a>
        </div>
      </nav>

      <section class="ma-sec ma-w" id="benefits">
        <h2>核心优势</h2>
        <div class="ma-cols">
          <article>
            ${svgIcon('<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5M12 7v5l3 2"/>', 36)}
            <h3>全栈免拼装</h3>
            <p>抓取、推理、沙箱与托管开箱联动，省去自建胶水层。</p>
          </article>
          <article>
            ${svgIcon('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', 36)}
            <h3>密钥零落盘</h3>
            <p>凭据按会话经 Vault 注入，隔离运行不污染主机。</p>
          </article>
          <article>
            ${svgIcon('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', 36)}
            <h3>按活跃秒计费</h3>
            <p>空闲与等待人工确认 ¥0，告别按月空转服务器。</p>
          </article>
          <article>
            ${svgIcon('<circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/>', 36)}
            <h3>两级透明领包</h3>
            <p>手机号领首单包，企业域解锁 10 小时与 1,200 万额度。</p>
          </article>
        </div>
      </section>

      <section class="ma-sec ma-bg" id="products">
        <div class="ma-w">
          <h2>四大核心产品</h2>
          <p class="ma-sec-lead">既可按需单点接入，也可一把 Key 串联端到端工作流。</p>
          <div class="tpl-grid">
            <button type="button" class="tpl-card" data-jump-page="managed-agents">
              ${svgIcon('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>')}
              <h3>Managed Agents</h3>
              <p>云端长任务托管，关页续跑，空闲与审批 ¥0。</p>
              <div class="tpl-card-foot"><span class="tpl-metric">10h 免费</span><span>查看详情 →</span></div>
            </button>
            <button type="button" class="tpl-card" data-jump-page="sandbox">
              ${svgIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><polyline points="8 9 11 12 8 15"/><line x1="13" y1="15" x2="16" y2="15"/>')}
              <h3>Agent 沙箱</h3>
              <p>180 毫秒微虚拟机，跑代码、终端与无头浏览器。</p>
              <div class="tpl-card-foot"><span class="tpl-metric">&lt;180 ms</span><span>查看详情 →</span></div>
            </button>
            <button type="button" class="tpl-card" data-jump-page="maas-api">
              ${svgIcon('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/>')}
              <h3>企业级 MaaS</h3>
              <p>统一 OpenAI 接口，调通七大国产旗舰模型。</p>
              <div class="tpl-card-foot"><span class="tpl-metric">7 大旗舰</span><span>查看详情 →</span></div>
            </button>
            <button type="button" class="tpl-card" data-jump-page="ai-coding">
              ${svgIcon('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>')}
              <h3>Token Plan</h3>
              <p>独立专用 Key 适配 6 款编程工具，夜间 ×0.3。</p>
              <div class="tpl-card-foot"><span class="tpl-metric">首月 ¥79</span><span>查看详情 →</span></div>
            </button>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-w" id="architecture">
        <h2>四层协同架构</h2>
        <div class="explorer">
          <div class="explorer-index" role="group" aria-label="切换架构层">
            ${AGENTIC_LAYERS.map(function (item, i) {
              return `<button type="button" data-arch-idx="${i}" aria-pressed="${i === archIdx}"><small>${item.num}</small>${escapeHtml(item.name)}</button>`;
            }).join("")}
          </div>
          <div class="explorer-card" aria-live="polite">
            <h3>${escapeHtml(curLayer.name)}</h3>
            <p>${escapeHtml(curLayer.desc)}</p>
            <div class="flowgrid">
              ${curLayer.nodes.map(function (n) {
                return `<div>${svgIcon(n.ico, 62)}<span>${escapeHtml(n.label)}</span></div>`;
              }).join("")}
            </div>
            <div><button type="button" class="ma-link" data-jump-page="${curLayer.jump}">${escapeHtml(curLayer.linkText)}</button></div>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-bg" id="compare">
        <div class="ma-w">
          <h2>对比传统云拼装</h2>
          <div class="ma-table-wrap">
            <table class="ma-table">
              <thead>
                <tr><th>维度</th><th>七牛 Agentic Cloud</th><th>传统自建方式</th></tr>
              </thead>
              <tbody>
                <tr><td><strong>网页输入</strong></td><td>X-Fetch 并发清洗 Markdown / JSON</td><td>自维护代理池与反爬解析</td></tr>
                <tr><td><strong>模型调度</strong></td><td>api.qnaigc.com/v1 统一容灾</td><td>多厂商 SDK 分散对接</td></tr>
                <tr><td><strong>隔离执行</strong></td><td>180 ms 沙箱 + Vault 会话注入</td><td>虚机冷启慢且易漏密钥</td></tr>
                <tr><td><strong>长任务计费</strong></td><td>按活跃秒计费，空闲与审批 ¥0</td><td>包月空转服务器</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-w questions" id="faq">
        <div>
          <h2>常见问题</h2>
          <button type="button" class="ma-link" data-open-agent="1">问智能助手算月费 →</button>
        </div>
        <div>
          <details open><summary>不登录可以直接试用吗？</summary><p>可以。首屏样板与模型输出均支持免登录体验，确认合适后再领免费包进入控制台。</p></details>
          <details><summary>个人包和企业体验包怎么区分？</summary><p>手机号注册领首单基础包，填企业邮箱或公司官网域名解锁 10 小时时长与 1,200 万企业包。</p></details>
          <details><summary>空闲等待审批期间会扣费吗？</summary><p>不会。托管服务按活跃运行秒数计量，等待人工确认或会话空闲一律 ¥0。</p></details>
          <details><summary>已用自有工具如何接入？</summary><p>运行 npx skills add qiniu/skills 或指向 api.qnaigc.com/v1 即可无缝复用。</p></details>
        </div>
      </section>

      <section class="ma-end">
        <div class="ma-w">
          <h2>运行你的第一个云端智能体</h2>
          <p>免运维起步，公测享 10 小时免费时长。</p>
          <div class="ma-actions">
            <button type="button" class="ma-btn" data-open-agent="1">咨询选型与月费 →</button>
            <a class="ma-btn alt" href="https://portal.qiniu.com/agentapi" target="_blank" rel="noopener">前往控制台</a>
          </div>
        </div>
      </section>`;
  };

  /* ==========================================================================
     页面 2：?page=managed-agents（Managed Agents 托管子页 · 严格合规无海外工具名）
     ========================================================================== */
  const MA_RUNTIMES = {
    native: {
      tab: "Native 托管",
      desc: "七牛原生智能体运行时，支持提示缓存、上下文压缩与断点续跑，直接调度七牛沙箱与 MCP。",
      highlightLine: 2,
      lines: [
        "{",
        '  "name": "代码审查助手",',
        '  "runtime": "native",',
        '  "model": { "id": "deepseek-v4.1-flash" },',
        '  "sandbox": { "region": "cn-east", "tier": "standard" }',
        "}"
      ]
    },
    opensource: {
      tab: "开源运行时",
      desc: "兼容主流开源智能体框架与标准工具协议，现有工作流迁移零重写，由平台托管调度与状态。",
      highlightLine: 2,
      lines: [
        "{",
        '  "name": "开源工作流助手",',
        '  "runtime": "open-agent-protocol",',
        '  "model": { "id": "kimi-k3.1-pro" },',
        '  "mcp_servers": ["github-ro", "xfetch-web"]',
        "}"
      ]
    },
    vpc: {
      tab: "自有 VPC",
      desc: "执行节点部署在企业自有机房或 VPC 内，代码与文件不出内网，平台仅负责控制面调度。",
      highlightLine: 2,
      lines: [
        "{",
        '  "name": "内网运维助手",',
        '  "runtime": "native-self-hosted",',
        '  "worker_pool": "vpc-prod-east-01",',
        '  "approval_required": ["purge_cdn", "restart_node"]',
        "}"
      ]
    }
  };

  const MA_FEATURES = [
    {
      num: "01",
      name: "状态化长会话",
      desc: "服务端持久保存对话、文件与执行轨迹，关闭页面或重启后从断点继续。",
      nodes: [
        { label: "创建会话", ico: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>' },
        { label: "后台续跑", ico: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
        { label: "断点恢复", ico: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5"/>' },
        { label: "产物交付", ico: '<polyline points="20 6 9 17 4 12"/>' }
      ]
    },
    {
      num: "02",
      name: "企业级隔离沙箱",
      desc: "每个会话分配独立沙箱，支持出站白名单与自定义镜像，结束自动回收。",
      nodes: [
        { label: "创建会话", ico: '<rect x="3" y="4" width="18" height="16" rx="2"/>' },
        { label: "分配独立沙箱", ico: '<path d="M12 2L2 7l10 5 10-5-10-5z"/>' },
        { label: "执行命令", ico: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>' },
        { label: "回收资源", ico: '<polyline points="20 6 9 17 4 12"/>' }
      ]
    },
    {
      num: "03",
      name: "定时任务与记忆",
      desc: "按 Cron 定时唤醒会话，跨会话保留业务口径，所有记忆变更可审计。",
      nodes: [
        { label: "Cron 唤醒", ico: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>' },
        { label: "加载记忆", ico: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
        { label: "增量执行", ico: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>' },
        { label: "推送回执", ico: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>' }
      ]
    },
    {
      num: "04",
      name: "凭证与审批门禁",
      desc: "Vault 按会话注入凭证，调用敏感工具前暂停等待人工确认，等待期 ¥0。",
      nodes: [
        { label: "Vault 注入", ico: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' },
        { label: "拦截高危操作", ico: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
        { label: "人工确认 ¥0", ico: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
        { label: "审计留档", ico: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>' }
      ]
    },
    {
      num: "05",
      name: "SSE 事件可观测",
      desc: "实时订阅事件流或导出 Raw JSONL，全链路回溯每次工具调用与耗时。",
      nodes: [
        { label: "SSE 实时流", ico: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>' },
        { label: "记录工具轨迹", ico: '<path d="M4 6h16M4 12h12M4 18h8"/>' },
        { label: "活跃秒计量", ico: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5"/>' },
        { label: "导出 JSONL", ico: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>' }
      ]
    }
  ];

  const MA_CASES = [
    {
      tab: "研发代码审查",
      title: "提交后自动拉起沙箱跑全量单测",
      desc: "关掉电脑后台持续排查空指针与边界缺陷，自动生成修改补丁。",
      steps: ["只读检出最新提交的 14 个变更文件", "隔离沙箱运行单元测试并补写 3 条用例", "请求放行前挂起等待开发者确认合并"],
      actionTitle: "待确认动作：向分支推送修复补丁",
      approveMsg: "已放行推送，产物 diff 已归档至原会话，等待期间计费 ¥0。",
      rejectMsg: "已保留本地补丁草稿并中止推送，本次会话安全挂起。"
    },
    {
      tab: "值班工单排查",
      title: "跨小时关联日志定位回源异常",
      desc: "结合 X-Fetch 与监控指标定位根因，刷新缓存等敏感动作需人工放行。",
      steps: ["拉取工单上下文与边缘状态码走势", "定位 302 回源兜底引发缓存失真", "生成修复指令并等待值班工程师确认"],
      actionTitle: "待确认动作：刷新华东边缘节点缓存",
      approveMsg: "已执行缓存刷新并核验 200 OK，等待确认期间计费 ¥0。",
      rejectMsg: "已取消刷新，排查报告已保存至跨会话 Memory。"
    },
    {
      tab: "定时竞品晨报",
      title: "每日 08:00 无人值守抓取与推送",
      desc: "定时唤醒拉取多源公告并核对原始链接，自动推送企微或飞书群。",
      steps: ["08:00 Cron 唤醒并加载昨日增量游标", "X-Fetch 并发清洗 18 个官方更新源", "核验原始链接后生成结构化晨报"],
      actionTitle: "待确认动作：向研发运营群推送今日晨报",
      approveMsg: "已通过 Webhook 验签推送至群，本次活跃耗时 16 秒。",
      rejectMsg: "已暂存 /outputs/brief.md，可在控制台随时手动发送。"
    }
  ];

  window.QN_VIEWS.renderManagedAgents = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const tpl = D.AGENT_TEMPLATES[state.agentTemplate];
    const rtKey = MA_RUNTIMES[state.maRuntime] ? state.maRuntime : "native";
    const rt = MA_RUNTIMES[rtKey];
    const featIdx = Math.max(0, Math.min(MA_FEATURES.length - 1, Number(state.maFeatureIdx || 0)));
    const curFeat = MA_FEATURES[featIdx];
    const caseIdx = Math.max(0, Math.min(MA_CASES.length - 1, Number(state.caseTab || 0)));
    const curCase = MA_CASES[caseIdx];

    const stepCard = renderStepCard({
      group: "agent",
      title: tpl.tab + " · 快速演示",
      step: state.agentStep,
      playId: "run-agent-sim",
      finalCtaId: "side-agent-cta",
      finalCtaText: "带模板进控制台 →",
      sceneAttr: "data-agent-tpl",
      scenes: [
        { key: "codeReview", label: "代码审查", active: state.agentTemplate === "codeReview" },
        { key: "ticketOps", label: "值班工单", active: state.agentTemplate === "ticketOps" },
        { key: "dailyBrief", label: "定时晨报", active: state.agentTemplate === "dailyBrief" }
      ],
      stepLabels: ["创建 Agent", "配置环境", "创建会话", "后台交付"],
      steps: [
        { heading: "定义助手行为", k1: "Agent 名称", v1: tpl.tab, k2: "运行时", v2: "Native 托管", noteTitle: "系统指令", noteText: "按设定步骤调用沙箱与工具，记录全过程轨迹并输出文件。" },
        { heading: "配置运行环境", k1: "运行方式", v1: "华东云端沙箱", k2: "计费标准", v2: "¥0.008333 / 分钟", noteTitle: "安全边界", noteText: "按会话通过 Vault 注入只读凭证，与业务生产环境完全隔离。" },
        { heading: "绑定会话状态", k1: "托管接口", v1: "agent.qiniuapi.com", k2: "空闲计费", v2: "¥0（仅计活跃秒）", noteTitle: "异步执行", noteText: "投递任务后关闭网页仍照常执行，实例重启自动断点续跑。" },
        { heading: "审查结果" }
      ],
      timeline: tpl.steps.map(function (s) { return { t: s.t, label: s.title }; }),
      deliverFile: tpl.artifactPreview.title.split("/").pop(),
      deliverMeta: tpl.duration + " · " + tpl.cost
    });

    return `
      <section class="ma-hero">
        <div class="ma-w ma-intro">
          <div class="ma-hero-copy">
            <div class="ma-kicker">${svgIcon('<path d="M2 7 12 2 22 7 12 12Z M2 12l10 5 10-5M2 17l10 5 10-5"/>')}Managed Agents</div>
            <h1 class="hero-h1">让 Agent 在后台<br><em>持续执行长任务</em></h1>
            <p>一套 API 托管沙箱、调度与会话状态，关页照常跑完，空闲 0 元。</p>
            <div class="ma-actions">
              <button type="button" class="ma-btn" id="hero-agent-cta">立即体验 →</button>
              <a class="ma-btn alt" href="#runtime">查看运行时与 API</a>
            </div>
            <div class="ma-note">公测至 2027-02-28 赠 10 小时免费时长，30 分钟约 ¥0.25。</div>
            ${renderSkillStrip(state, "npx skills add qiniu/skills --skill managed-agents", "copy-ma-skill")}
          </div>
          ${stepCard}
        </div>
      </section>

      <nav class="ma-local" aria-label="产品页导航">
        <div class="ma-w">
          <strong>Managed Agents</strong>
          <div class="ma-local-links">
            <a href="#benefits" class="current">核心优势</a>
            <a href="#templates">模板</a>
            <a href="#runtime">运行时</a>
            <a href="#features">产品功能</a>
            <a href="#cases">应用场景</a>
            <a href="#faq">常见问题</a>
          </div>
          <a class="ma-link" href="https://portal.qiniu.com/agentapi" target="_blank" rel="noopener">立即体验 →</a>
        </div>
      </nav>

      <section class="ma-sec ma-w" id="benefits">
        <h2>核心优势</h2>
        <div class="ma-cols">
          <article>
            ${svgIcon('<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5M12 7v5l3 2"/>', 36)}
            <h3>长任务不中断</h3>
            <p>超时重试与断点续跑由平台接管，关闭页面照常完成。</p>
          </article>
          <article>
            ${svgIcon('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', 36)}
            <h3>数据边界可控</h3>
            <p>按会话注入凭证，支持自有 VPC 节点让代码留在内网。</p>
          </article>
          <article>
            ${svgIcon('<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>', 36)}
            <h3>执行环境免运维</h3>
            <p>自动创建与回收沙箱，无需自建容器集群与任务队列。</p>
          </article>
          <article>
            ${svgIcon('<circle cx="12" cy="12" r="9"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/>', 36)}
            <h3>空闲与审批 0 元</h3>
            <p>按活跃运行秒数计量，等待人工确认自动停表。</p>
          </article>
        </div>
      </section>

      <section class="ma-sec ma-bg" id="templates">
        <div class="ma-w">
          <h2>从一个模板开始</h2>
          <p class="ma-sec-lead">点击模板切换首屏演示，登录后直达控制台同名快速开始。</p>
          <div class="tpl-grid cols-3">
            <button type="button" class="tpl-card ${state.agentTemplate === "codeReview" ? "is-selected" : ""}" data-agent-tpl="codeReview">
              ${svgIcon('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>')}
              <h3>代码审查</h3>
              <p>检出变更跑单测，输出可审阅修改补丁。</p>
              <div class="tpl-card-foot"><span>10 小时免费</span><span>切换演示 →</span></div>
            </button>
            <button type="button" class="tpl-card ${state.agentTemplate === "ticketOps" ? "is-selected" : ""}" data-agent-tpl="ticketOps">
              ${svgIcon('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>')}
              <h3>值班工单</h3>
              <p>关联日志定位根因，敏感动作等待放行。</p>
              <div class="tpl-card-foot"><span>审批等待 ¥0</span><span>切换演示 →</span></div>
            </button>
            <button type="button" class="tpl-card ${state.agentTemplate === "dailyBrief" ? "is-selected" : ""}" data-agent-tpl="dailyBrief">
              ${svgIcon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>')}
              <h3>定时晨报</h3>
              <p>Cron 定时抓取多源更新，核验链接推送群。</p>
              <div class="tpl-card-foot"><span>按活跃秒计费</span><span>切换演示 →</span></div>
            </button>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-w engine" id="runtime">
        <div>
          <h2>一套 API，三种运行时</h2>
          <p>按业务隔离需求自由切换运行时，底层模型单独按需指定。</p>
          <div class="ma-tabs" role="group" aria-label="切换运行时">
            ${Object.keys(MA_RUNTIMES).map(function (k) {
              return `<button type="button" data-ma-rt="${k}" aria-pressed="${rtKey === k}">${escapeHtml(MA_RUNTIMES[k].tab)}</button>`;
            }).join("")}
          </div>
          <div class="engine-info" aria-live="polite"><p>${escapeHtml(rt.desc)}</p></div>
          <a class="ma-link" href="https://portal.qiniu.com/agentapi" target="_blank" rel="noopener">前往控制台配置 →</a>
        </div>
        <div class="src">
          <div class="ma-between">
            <span><b>POST</b> /v1/agents</span>
            <button type="button" id="copy-agent-cli">复制请求体</button>
          </div>
          <pre>${renderCodeLines(rt.lines, rt.highlightLine)}</pre>
          <div class="srcnote">
            <span>华东网关：https://agent.qiniuapi.com</span>
            <a href="https://developer.qiniu.com/" target="_blank" rel="noopener">接口文档 ↗</a>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-bg" id="features">
        <div class="ma-w">
          <h2>产品功能</h2>
          <div class="explorer">
            <div class="explorer-index" role="group" aria-label="查看各项功能">
              ${MA_FEATURES.map(function (f, i) {
                return `<button type="button" data-ma-feat="${i}" aria-pressed="${i === featIdx}"><small>${f.num}</small>${escapeHtml(f.name)}</button>`;
              }).join("")}
            </div>
            <div class="explorer-card" aria-live="polite">
              <h3>${escapeHtml(curFeat.name)}</h3>
              <p>${escapeHtml(curFeat.desc)}</p>
              <div class="flowgrid">
                ${curFeat.nodes.map(function (n) {
                  return `<div>${svgIcon(n.ico, 62)}<span>${escapeHtml(n.label)}</span></div>`;
                }).join("")}
              </div>
              <div><a class="ma-link" href="https://portal.qiniu.com/agentapi" target="_blank" rel="noopener">在控制台配置 →</a></div>
            </div>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-w" id="cases">
        <h2>应用场景与审批门禁</h2>
        <div class="ma-tabs" role="group" aria-label="选择场景">
          ${MA_CASES.map(function (c, i) {
            return `<button type="button" data-case-tab="${i}" aria-pressed="${i === caseIdx}">${escapeHtml(c.tab)}</button>`;
          }).join("")}
        </div>
        <div class="ma-use" aria-live="polite">
          <div>
            <h3>${escapeHtml(curCase.title)}</h3>
            <p>${escapeHtml(curCase.desc)}</p>
          </div>
          <div class="ma-screen">
            <div class="ma-between">
              <strong>${escapeHtml(curCase.tab)} · 执行轨迹</strong>
              <span class="badge-ok">等待人工确认 · ¥0</span>
            </div>
            <ol>${curCase.steps.map(function (s) { return `<li>${escapeHtml(s)}</li>`; }).join("")}</ol>
            <div class="decision">
              <strong>${escapeHtml(curCase.actionTitle)}</strong>
              <div class="decision-actions">
                <button type="button" class="is-primary" data-case-decide="approve">同意放行</button>
                <button type="button" data-case-decide="reject">暂不执行</button>
              </div>
              ${state.caseDecision ? `<div class="decision-feedback">${escapeHtml(state.caseDecision === "approve" ? curCase.approveMsg : curCase.rejectMsg)}</div>` : ""}
            </div>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-w questions" id="faq">
        <div>
          <h2>常见问题</h2>
          <button type="button" class="ma-link" data-open-agent="1">问智能助手 →</button>
        </div>
        <div>
          <details open><summary>Managed Agents 如何计费？</summary><p>按活跃运行秒数计费，华东标准型 ¥0.008333/分钟，空闲与等待确认均 ¥0；公测赠 10 小时免费时长。</p></details>
          <details><summary>和直接调模型 API 有什么区别？</summary><p>单轮问答直接调 MaaS；多轮工具调用、跑沙箱和文件交付由 Managed Agents 统一托管。</p></details>
          <details><summary>关闭浏览器后怎么找回产物？</summary><p>返回控制台打开原会话，可直接查看执行轨迹并下载已交付的产物文件。</p></details>
          <details><summary>代码和文件可以留在内网吗？</summary><p>支持。选用自有 VPC 运行时部署执行节点，代码与文件保留在企业内网。</p></details>
        </div>
      </section>

      <section class="ma-end">
        <div class="ma-w">
          <h2>运行你的第一个托管 Agent</h2>
          <p>领免费体验包，十分钟跑通后台长任务。</p>
          <div class="ma-actions">
            <button type="button" class="ma-btn" data-open-agent="1">咨询选型 →</button>
            <a class="ma-btn alt" href="https://portal.qiniu.com/agentapi" target="_blank" rel="noopener">进入控制台</a>
          </div>
        </div>
      </section>`;
  };

  /* ==========================================================================
     页面 3：?page=sandbox（Agent 沙箱子页）
     ========================================================================== */
  const SB_FEATURES = [
    {
      num: "01",
      name: "毫秒级微虚拟机",
      desc: "每个任务独享内核级隔离环境，180 毫秒冷启动，结束即销毁或自动暂停。",
      nodes: [
        { label: "发起创建", ico: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
        { label: "180ms 就绪", ico: '<rect x="3" y="4" width="18" height="16" rx="2"/>' },
        { label: "隔离执行", ico: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>' },
        { label: "自动冻结", ico: '<circle cx="12" cy="12" r="9"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/>' }
      ]
    },
    {
      num: "02",
      name: "Kodo 与仓库挂载",
      desc: "只读挂载 Kodo 存储桶或公开 GitHub 仓库，零明文密钥写入容器磁盘。",
      nodes: [
        { label: "配置资源", ico: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' },
        { label: "只读挂载", ico: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' },
        { label: "脚本处理", ico: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>' },
        { label: "回传结果", ico: '<polyline points="20 6 9 17 4 12"/>' }
      ]
    },
    {
      num: "03",
      name: "无头浏览器巡检",
      desc: "预置浏览器快照直接打开页面、截双视口图并断言接口状态。",
      nodes: [
        { label: "拉起快照", ico: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/>' },
        { label: "渲染页面", ico: '<circle cx="12" cy="12" r="9"/><path d="M2 12h20"/>' },
        { label: "断言校验", ico: '<polyline points="9 11 12 14 22 4"/>' },
        { label: "导出截图", ico: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>' }
      ]
    },
    {
      num: "04",
      name: "公开仓库一键部署",
      desc: "解析 .qiniu/deploy.yaml 自动构建并输出可访问 HTTPS 预览地址。",
      nodes: [
        { label: "锁定 Commit", ico: '<circle cx="12" cy="12" r="4"/><line x1="1.05" y1="12" x2="7" y2="12"/><line x1="17.01" y1="12" x2="22.96" y2="12"/>' },
        { label: "沙箱构建", ico: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>' },
        { label: "健康检查", ico: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>' },
        { label: "输出 HTTPS", ico: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>' }
      ]
    }
  ];

  window.QN_VIEWS.renderSandbox = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const sc = D.SANDBOX_SCENARIOS[state.sandboxScenario];
    const sdk = D.SANDBOX_SDKS[state.sandboxSdk];
    const sbFeatIdx = Math.max(0, Math.min(SB_FEATURES.length - 1, Number(state.sbFeatIdx || 0)));
    const curSbFeat = SB_FEATURES[sbFeatIdx];

    const stepCard = renderStepCard({
      group: "sandbox",
      title: sc.tab,
      step: state.sandboxStep,
      playId: "run-sandbox-sim",
      finalCtaId: "side-sandbox-cta",
      finalCtaText: "获取沙箱 Key →",
      sceneAttr: "data-sb-sc",
      scenes: [
        { key: "codeInterpreter", label: "清洗日志", active: state.sandboxScenario === "codeInterpreter" },
        { key: "terminalBrowser", label: "浏览器巡检", active: state.sandboxScenario === "terminalBrowser" },
        { key: "githubDeploy", label: "仓库部署", active: state.sandboxScenario === "githubDeploy" }
      ],
      stepLabels: ["拉起沙箱", "挂载数据", "隔离执行", "交付快照"],
      steps: [
        { heading: sc.steps[0].title, k1: "接入区域", v1: sc.region, k2: "启动耗时", v2: sc.bootMs, noteTitle: "隔离实例", noteText: "按模板拉起独立微虚拟机，支持出站域名白名单与资源配额。" },
        { heading: sc.steps[1].title, k1: "挂载模式", v1: "只读挂载 /mnt/kodo", k2: "凭证保护", v2: "零明文落盘", noteTitle: "数据边界", noteText: "对象存储与仓库按只读方式挂载进隔离环境，避免密钥外泄。" },
        { heading: sc.steps[2].title, k1: "运行时", v1: "envd + PTY / 浏览器", k2: "暂停策略", v2: "--auto-pause", noteTitle: "受控执行", noteText: "实时回传标准输出与错误日志，任务结束自动冻结省费。" },
        { heading: "产物已就绪" }
      ],
      timeline: sc.steps.map(function (s) { return { t: s.t, label: s.title }; }),
      deliverFile: sc.artifactPreview.title,
      deliverMeta: sc.artifactPreview.format
    });

    const sdkLines = sdk.code.split("\n");
    const sdkHighlight = sdkLines.findIndex(function (l) { return l.indexOf("qiniuapi.com") !== -1 || l.indexOf("qshell sandbox") !== -1; });

    return `
      <section class="ma-hero">
        <div class="ma-w ma-intro">
          <div class="ma-hero-copy">
            <div class="ma-kicker">${svgIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><polyline points="8 9 11 12 8 15"/><line x1="13" y1="15" x2="16" y2="15"/>')}Agent 沙箱</div>
            <h1 class="hero-h1">毫秒级启动的<br><em>Agent 安全沙箱</em></h1>
            <p>微虚拟机隔离运行代码与浏览器，支持自动休眠与仓库部署。</p>
            <div class="ma-actions">
              <button type="button" class="ma-btn" id="hero-sandbox-cta">立即使用 →</button>
              <a class="ma-btn alt" href="#sdk">四语言 SDK</a>
            </div>
            <div class="ma-note">扬州 / 达拉斯双区接入，兼容标准沙箱协议。</div>
            ${renderSkillStrip(state, "npx skills add qiniu/skills --skill qiniu-sandbox", "copy-sandbox-skill")}
          </div>
          ${stepCard}
        </div>
      </section>

      <nav class="ma-local" aria-label="沙箱导航">
        <div class="ma-w">
          <strong>Agent 沙箱</strong>
          <div class="ma-local-links">
            <a href="#benefits" class="current">核心优势</a>
            <a href="#sdk">快速接入</a>
            <a href="#capabilities">能力流转</a>
            <a href="#faq">常见问题</a>
          </div>
          <a class="ma-link" href="https://portal.qiniu.com/las" target="_blank" rel="noopener">沙箱控制台 →</a>
        </div>
      </nav>

      <section class="ma-sec ma-w" id="benefits">
        <h2>核心优势</h2>
        <div class="ma-cols">
          <article>
            ${svgIcon('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', 36)}
            <h3>180ms 毫秒启动</h3>
            <p>按需秒级拉起隔离实例，响应实时交互式代码执行。</p>
          </article>
          <article>
            ${svgIcon('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', 36)}
            <h3>内核级强隔离</h3>
            <p>独立微虚拟机运行不可信代码，支持出站白名单。</p>
          </article>
          <article>
            ${svgIcon('<circle cx="12" cy="12" r="9"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/>', 36)}
            <h3>自动暂停省费</h3>
            <p>开启 --auto-pause 保留现场快照，空闲自动停费。</p>
          </article>
          <article>
            ${svgIcon('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', 36)}
            <h3>兼容标准生态</h3>
            <p>提供 qshell、Go、TypeScript 与 Python 四套接入。</p>
          </article>
        </div>
      </section>

      <section class="ma-sec ma-bg" id="sdk">
        <div class="ma-w engine">
          <div>
            <h2>四语言快速接入</h2>
            <p>替换接入点为七牛扬州区域，即可直接复用现有沙箱脚本。</p>
            <div class="ma-tabs" role="tablist" aria-label="切换 SDK">
              ${Object.keys(D.SANDBOX_SDKS).map(function (k) {
                return `<button type="button" role="tab" data-sb-sdk="${k}" aria-selected="${state.sandboxSdk === k}">${escapeHtml(D.SANDBOX_SDKS[k].tab)}</button>`;
              }).join("")}
            </div>
            <div class="engine-info" aria-live="polite"><p>${escapeHtml(sdk.note)}</p></div>
            <a class="ma-link" href="https://developer.qiniu.com/las/api/13479/sandbox-api-overview" target="_blank" rel="noopener">查看完整 API 文档 →</a>
          </div>
          <div class="src">
            <div class="ma-between">
              <span><b>SDK</b> · ${escapeHtml(sdk.tab)}</span>
              <button type="button" id="copy-sandbox-sdk">复制代码</button>
            </div>
            <pre>${renderCodeLines(sdkLines, sdkHighlight >= 0 ? sdkHighlight : 0)}</pre>
            <div class="srcnote">
              <span>环境变量：QINIU_SANDBOX_API_KEY</span>
              <a href="https://portal.qiniu.com/las" target="_blank" rel="noopener">前往建 Key ↗</a>
            </div>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-w" id="capabilities">
        <h2>核心能力流转</h2>
        <div class="explorer">
          <div class="explorer-index" role="group" aria-label="切换沙箱能力">
            ${SB_FEATURES.map(function (f, i) {
              return `<button type="button" data-sb-feat="${i}" aria-pressed="${i === sbFeatIdx}"><small>${f.num}</small>${escapeHtml(f.name)}</button>`;
            }).join("")}
          </div>
          <div class="explorer-card" aria-live="polite">
            <h3>${escapeHtml(curSbFeat.name)}</h3>
            <p>${escapeHtml(curSbFeat.desc)}</p>
            <div class="flowgrid">
              ${curSbFeat.nodes.map(function (n) {
                return `<div>${svgIcon(n.ico, 62)}<span>${escapeHtml(n.label)}</span></div>`;
              }).join("")}
            </div>
            <div><a class="ma-link" href="https://portal.qiniu.com/las" target="_blank" rel="noopener">进入 LAS 控制台 →</a></div>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-w questions" id="faq">
        <div>
          <h2>常见问题</h2>
          <button type="button" class="ma-link" data-open-agent="1">问智能助手 →</button>
        </div>
        <div>
          <details open><summary>沙箱启动速度大概多快？</summary><p>标准基础模板与预置快照平均冷启动低于 180 毫秒，适合交互式智能体即时调用。</p></details>
          <details><summary>支持哪些区域和接入协议？</summary><p>支持中国扬州与美西达拉斯节点，兼容标准代码解释器协议与官方 qshell / Go SDK。</p></details>
          <details><summary>如何防止闲置沙箱持续产生费用？</summary><p>创建时传入 --auto-pause 参数或设置 timeout，任务空闲自动冻结快照并停止计费。</p></details>
        </div>
      </section>

      <section class="ma-end">
        <div class="ma-w">
          <h2>几行代码拉起你的安全沙箱</h2>
          <p>支持毫秒冷启、只读挂载与公开仓库一键预览。</p>
          <div class="ma-actions">
            <button type="button" class="ma-btn" data-open-agent="1">问选型与额度 →</button>
            <a class="ma-btn alt" href="https://portal.qiniu.com/las" target="_blank" rel="noopener">前往控制台</a>
          </div>
        </div>
      </section>`;
  };
})();
