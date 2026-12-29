/* ==========================================================================
   七牛云 Agentic Cloud · 核心子页视图 (views-core.js)
   Agentic Cloud 总览页 / Managed Agents 托管子页 / Agent 沙箱子页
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
    const src = String(rawCode == null ? "" : rawCode);
    const tokenRe = /(#[^\n]*|\/\/[^\n]*|https?:\/\/[^\s'"`<>)]+|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:import|from|const|let|var|await|async|export|return|func|package|def|with|as|if|else|true|false|null|None|curl|npx|qshell|xfetch|maas|agentctl)\b|\b\d+(?:\.\d+)?(?:ms|s|h|K|M|%)?\b|\$[A-Z0-9_]+|^\s*\$)/gm;
    let out = "";
    let last = 0;
    let m;
    while ((m = tokenRe.exec(src)) !== null) {
      if (m.index > last) out += escapeHtml(src.slice(last, m.index));
      const tok = m[0];
      let cls = "";
      if (tok.startsWith("#") || tok.startsWith("//")) cls = "tok-cm";
      else if (tok.startsWith("http://") || tok.startsWith("https://")) cls = "tok-url";
      else if (tok.startsWith('"') || tok.startsWith("'")) cls = "tok-str";
      else if (/^\s*\$$/.test(tok) || /^(curl|npx|qshell|xfetch|maas|agentctl)$/.test(tok)) cls = "tok-cmd";
      else if (tok.startsWith("$") || /^\d/.test(tok)) cls = "tok-num";
      else cls = "tok-kw";
      out += `<span class="${cls}">${escapeHtml(tok)}</span>`;
      last = tokenRe.lastIndex;
    }
    if (last < src.length) out += escapeHtml(src.slice(last));
    return out;
  }

  window.QN_UI = {
    escapeHtml: escapeHtml,
    highlightCode: highlightCode
  };

  window.QN_VIEWS = window.QN_VIEWS || {};

  function renderSkillsBar(state, skillCmd, copyId) {
    const open = Boolean(state.skillsDrawerOpen);
    const mode = state.skillsMode || "agents";
    const agentCmd = "Read https://www.qiniu.com/llms.txt and follow the instructions.";
    const devCmd = skillCmd || "npx skills add qiniu/skills";
    const activeCmd = mode === "agents" ? agentCmd : devCmd;

    return `
      <div class="qc-skills-wrap">
        <div class="qc-skills-bar">
          <span class="qc-skills-label">安装 Skills</span>
          <code class="qc-skills-cmd">${escapeHtml(devCmd)}</code>
          <button type="button" class="qc-skills-copy" id="${copyId}">复制</button>
          <button type="button" class="qc-skills-agent-btn" data-skills-toggle="1" aria-expanded="${open}">For Agents</button>
        </div>
        ${open ? `
          <div class="qc-skills-panel">
            <div class="qc-skills-panel-tabs" role="tablist">
              <button type="button" role="tab" class="qc-skills-tab" data-skills-mode="agents" aria-selected="${mode === "agents"}">For Agents (llms.txt)</button>
              <button type="button" role="tab" class="qc-skills-tab" data-skills-mode="dev" aria-selected="${mode === "dev"}">For Developers (CLI)</button>
            </div>
            <div class="qc-skills-code-row">
              <code>${escapeHtml(activeCmd)}</code>
              <button type="button" class="qc-skills-copy" data-copy-text="${escapeHtml(activeCmd)}">复制</button>
            </div>
          </div>` : ""}
      </div>`;
  }

  /* ==========================================================================
     页面 1：?page=agentic-cloud（Agentic Cloud 全栈子页总览）
     ========================================================================== */
  window.QN_VIEWS.renderAgenticCloud = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const sc = D.AGENTIC_SCENARIOS[state.agenticScenario];
    const activeIdx = Math.max(0, Math.min(sc.steps.length - 1, state.agenticStep - 1));
    const curStep = sc.steps[activeIdx];

    const scTabs = Object.keys(D.AGENTIC_SCENARIOS).map(function (k) {
      return `<button type="button" role="tab" class="qc-tab-btn" data-agentic-sc="${k}" aria-selected="${state.agenticScenario === k}">${escapeHtml(D.AGENTIC_SCENARIOS[k].tab)}</button>`;
    }).join("");

    const stepsRow = sc.steps.map(function (s, idx) {
      const n = idx + 1;
      const cls = n < state.agenticStep ? "is-done" : (n === state.agenticStep ? "is-active" : "");
      return `<div class="qc-step-item ${cls}">${escapeHtml(s.stage)}</div>`;
    }).join("");

    const termLines = (sc.terminalCmds || []).map(function (line, idx) {
      const n = idx + 1;
      const cls = n < state.agenticStep ? "is-done" : (n === state.agenticStep ? "is-active" : "");
      return `<div class="qc-wb-term-line ${cls}">${escapeHtml(line)}</div>`;
    }).join("");

    const wbBody = state.agenticMode === "pipeline"
      ? `
        <div class="qc-steps-row">${stepsRow}</div>
        <div class="qc-wb-split">
          <div>
            <div class="qc-wb-time">${escapeHtml(curStep.t)} · ${escapeHtml(curStep.stage)}</div>
            <h3 class="qc-wb-h3">${escapeHtml(curStep.title)}</h3>
            <p class="qc-wb-p">${escapeHtml(curStep.detail)}</p>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="qc-btn-primary qc-btn-sm" id="side-agentic-cta">带此样板进入控制台</button>
              <button type="button" class="qc-btn-ghost qc-btn-sm" id="run-agentic-sim">重新演示流程</button>
            </div>
          </div>
          <div class="qc-wb-terminal" aria-label="实时执行输出">${termLines}</div>
        </div>`
      : `
        <div class="qc-code-box">
          <div class="qc-code-head">
            <span style="font-size:13.5px;font-weight:600;color:var(--dark-1);">${escapeHtml(sc.tab)} · CLI 接入命令</span>
            <button type="button" class="qc-code-copy" id="copy-agentic-cli">复制命令</button>
          </div>
          <pre class="qc-code-pre">${highlightCode(sc.cli)}</pre>
        </div>
        <div style="margin-top:14px;display:flex;justify-content:flex-end;">
          <button type="button" class="qc-btn-primary qc-btn-sm" id="side-agentic-cta">带此样板进入控制台</button>
        </div>`;

    return `
      <section class="qc-hero">
        <div class="wrap qc-hero-inner">
          <div class="qc-hero-copy">
            ${renderSkillsBar(state, "npx skills add qiniu/skills", "copy-agentic-skill")}
            <h1 class="hero-h1">
              <span>七牛云 Agentic Cloud，</span><br>
              <span class="hl-blue">智能体全栈运行时基础设施</span>
            </h1>
            <p class="qc-hero-desc">聚合 150+ 国产旗舰模型 API、毫秒级安全沙箱与云端长任务托管。公测赠 <strong>10 小时免费时长</strong>，跑 30 分钟仅 <strong>¥0.25</strong>，空闲与等待人工确认 <strong>¥0</strong>。</p>
            <div class="qc-hero-actions">
              <button type="button" class="qc-btn-primary" id="hero-agentic-cta">免费体验样板</button>
              <a class="qc-btn-outline" href="#agentic-products">浏览核心产品</a>
            </div>
          </div>

          <div class="qc-hero-visual" aria-label="Agentic Cloud 四层实时架构">
            <div class="qc-hv-bar">
              <span class="qc-hv-dots"><i></i><i></i><i></i></span>
              <span>Agentic Cloud · 全栈协同链路</span>
              <span style="color:var(--ok);font-weight:600;">99.9% SLA</span>
            </div>
            <div class="qc-hv-body">
              <div class="qc-hv-node">
                <div class="qc-hv-node-main">
                  <span class="qc-hv-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M2 12h20M12 3a14 14 0 0 1 0 18"/></svg></span>
                  <div><strong>01 X-Fetch 网页抽取</strong><span>xfetch.qiniuapi.com · 清洗 Markdown / JSON</span></div>
                </div>
                <span class="qc-hv-metric">1.1s</span>
              </div>
              <div class="qc-hv-node">
                <div class="qc-hv-node-main">
                  <span class="qc-hv-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg></span>
                  <div><strong>02 企业级 MaaS 网关</strong><span>api.qnaigc.com/v1 · 七大国产旗舰模型</span></div>
                </div>
                <span class="qc-hv-metric">420 ms</span>
              </div>
              <div class="qc-hv-node">
                <div class="qc-hv-node-main">
                  <span class="qc-hv-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/></svg></span>
                  <div><strong>03 Agent 安全沙箱</strong><span>cn-yangzhou-1 · MicroVM 内核隔离执行</span></div>
                </div>
                <span class="qc-hv-metric">&lt;180 ms</span>
              </div>
              <div class="qc-hv-node is-active">
                <div class="qc-hv-node-main">
                  <span class="qc-hv-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></span>
                  <div><strong>04 Managed Agents 托管</strong><span>agent.qiniuapi.com · 关掉网页照常跑完</span></div>
                </div>
                <span class="qc-hv-metric is-ok">空闲 ¥0</span>
              </div>
              <div class="qc-hv-footer">
                <div class="qc-hv-kpi"><strong class="is-blue">10h</strong><span>公测免费时长</span></div>
                <div class="qc-hv-kpi"><strong>¥0.25</strong><span>每 30 分钟运行</span></div>
                <div class="qc-hv-kpi"><strong class="is-ok">¥0</strong><span>空闲与审批等待</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="qc-sec is-compact">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">免登录在线试跑三大业务样板</h2>
            <p class="qc-sec-sub">先看真实流程与命令行回执，再决定领取免费体验包进入控制台</p>
          </div>
          <div class="qc-workbench" aria-label="免登录全栈协同实跑台">
            <div class="qc-wb-bar">
              <div class="qc-tab-group" role="tablist">${scTabs}</div>
              <div class="qc-tab-group" role="tablist">
                <button type="button" role="tab" class="qc-tab-btn" data-agentic-mode="pipeline" aria-selected="${state.agenticMode === "pipeline"}">流程演示</button>
                <button type="button" role="tab" class="qc-tab-btn" data-agentic-mode="cli" aria-selected="${state.agenticMode === "cli"}">CLI 与技能</button>
              </div>
            </div>
            <div class="qc-wb-body">${wbBody}</div>
            <div class="qc-wb-foot">
              <span>${escapeHtml(sc.estCost)} · ${escapeHtml(sc.freeNote)}</span>
              <button type="button" class="qc-skills-copy" data-open-agent="1">打开智能助手算账或划词解释 →</button>
            </div>
          </div>
        </div>
      </section>

      <section id="agentic-products" class="qc-sec is-gray">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">核心产品矩阵</h2>
            <p class="qc-sec-sub">四层能力既可按需单独接入，也可共用一把 API Key 端到端串联</p>
          </div>
          <div class="qc-grid-4">
            <button type="button" class="qc-hub-card" data-jump-page="managed-agents">
              <div>
                <div class="qc-hub-metric">10 小时免费</div>
                <h3>Managed Agents</h3>
                <p>云端长任务异步托管，华东标准型每分钟 ¥0.008333，空闲与等待确认 0 元。</p>
              </div>
              <span class="qc-hub-cta">进入产品页 →</span>
            </button>

            <button type="button" class="qc-hub-card" data-jump-page="sandbox">
              <div>
                <div class="qc-hub-metric">&lt;180 ms</div>
                <h3>Agent 沙箱</h3>
                <p>内核级隔离微虚拟机，支持多语言代码、终端、无头浏览器与公开仓库一键部署。</p>
              </div>
              <span class="qc-hub-cta">进入产品页 →</span>
            </button>

            <button type="button" class="qc-hub-card" data-jump-page="maas-api">
              <div>
                <div class="qc-hub-metric">7 大旗舰</div>
                <h3>企业级 MaaS</h3>
                <p>统一 OpenAI 兼容入口，先免登录测延迟与效果，注册即领 300 万、企业领 1,200 万 Token。</p>
              </div>
              <span class="qc-hub-cta">进入产品页 →</span>
            </button>

            <button type="button" class="qc-hub-card" data-jump-page="ai-coding">
              <div>
                <div class="qc-hub-metric">夜间 ×0.3</div>
                <h3>AI 编程 Token Plan</h3>
                <p>独立专用 Key 适配 6 款主流合规编程工具，个人首月 ¥79 起步，闲时省 70% 额度。</p>
              </div>
              <span class="qc-hub-cta">进入产品页 →</span>
            </button>
          </div>
        </div>
      </section>

      <section class="qc-sec">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">传统云 1.0 vs 七牛 Agentic Cloud</h2>
            <p class="qc-sec-sub">省去爬虫、沙箱隔离、多模型容灾与断点续跑的重复拼装</p>
          </div>
          <div class="qc-table-wrap" style="margin-bottom:44px;">
            <table class="clean-table">
              <thead>
                <tr>
                  <th>核心维度</th>
                  <th>传统云 1.0 拼装方式</th>
                  <th>七牛 Agentic Cloud</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>网页与多模态输入</strong></td>
                  <td>自建代理池与反爬解析，维护成本高</td>
                  <td><strong>X-Fetch 原生抽取</strong>，并发输出结构化 Markdown / JSON</td>
                </tr>
                <tr>
                  <td><strong>模型路由与容灾</strong></td>
                  <td>对接多家厂商 SDK，限流需手动切流</td>
                  <td><strong>api.qnaigc.com/v1 统一入口</strong>，七大国产旗舰毫秒容灾</td>
                </tr>
                <tr>
                  <td><strong>代码与浏览器隔离</strong></td>
                  <td>虚机冷启慢，易污染宿主或泄露明文密钥</td>
                  <td><strong>&lt;180 ms 沙箱拉起</strong>，Vault 会话注入、支持 --auto-pause</td>
                </tr>
                <tr>
                  <td><strong>长任务计费与交付</strong></td>
                  <td>按月空转买服务器，断网中断进度丢失</td>
                  <td><strong>按活跃秒计费</strong>，华东 ¥0.008333/分，空闲与审批等待 0 元</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="qc-cta-banner">
            <h2>开始使用七牛 Agentic Cloud，快速上线生产级智能体</h2>
            <p>手机号快捷登录即领首单基础包，补充企业邮箱或公司域名解锁 10 小时全额时长与 1,200 万体验包。</p>
            <div class="qc-cta-banner-btns">
              <button type="button" class="qc-btn-white" data-open-agent="1">咨询智能助手</button>
              <a class="qc-btn-trans" href="https://portal.qiniu.com/agentapi" target="_blank" rel="noopener">前往控制台</a>
            </div>
          </div>
        </div>
      </section>`;
  };

  /* ==========================================================================
     页面 2：?page=managed-agents（Managed Agents 云端托管子页）
     ========================================================================== */
  window.QN_VIEWS.renderManagedAgents = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const tpl = D.AGENT_TEMPLATES[state.agentTemplate];
    const activeIdx = Math.max(0, Math.min(tpl.steps.length - 1, state.agentStep - 1));
    const curStep = tpl.steps[activeIdx];

    const tplTabs = Object.keys(D.AGENT_TEMPLATES).map(function (k) {
      return `<button type="button" role="tab" class="qc-tab-btn" data-agent-tpl="${k}" aria-selected="${state.agentTemplate === k}">${escapeHtml(D.AGENT_TEMPLATES[k].tab)}</button>`;
    }).join("");

    const stepsRow = ["01 创建 Agent", "02 注入凭证", "03 后台执行", "04 交付产物"].map(function (label, idx) {
      const n = idx + 1;
      const cls = n < state.agentStep ? "is-done" : (n === state.agentStep ? "is-active" : "");
      return `<div class="qc-step-item ${cls}">${label}</div>`;
    }).join("");

    const termLines = (tpl.terminalCmds || []).map(function (line, idx) {
      const n = idx + 1;
      const cls = n < state.agentStep ? "is-done" : (n === state.agentStep ? "is-active" : "");
      return `<div class="qc-wb-term-line ${cls}">${escapeHtml(line)}</div>`;
    }).join("");

    const wbBody = state.agentViewMode === "sandbox"
      ? `
        <div class="qc-steps-row">${stepsRow}</div>
        <div class="qc-wb-split">
          <div>
            <div class="qc-wb-time">${escapeHtml(curStep.t)} · 第 ${state.agentStep} 步</div>
            <h3 class="qc-wb-h3">${escapeHtml(curStep.title)}</h3>
            <p class="qc-wb-p">${escapeHtml(curStep.detail)}</p>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="qc-btn-primary qc-btn-sm" id="side-agent-cta">带此模板进入控制台</button>
              <button type="button" class="qc-btn-ghost qc-btn-sm" id="run-agent-sim">重新演示</button>
            </div>
          </div>
          <div class="qc-wb-terminal">${termLines}</div>
        </div>`
      : `
        <div class="qc-code-box">
          <div class="qc-code-head">
            <span style="font-size:13.5px;font-weight:600;color:var(--dark-1);">HTTP / SSE 接入示例（华东网关）</span>
            <button type="button" class="qc-code-copy" id="copy-agent-cli">复制接入命令</button>
          </div>
          <pre class="qc-code-pre">${highlightCode(tpl.cli)}</pre>
        </div>
        <div style="margin-top:14px;display:flex;justify-content:flex-end;">
          <button type="button" class="qc-btn-primary qc-btn-sm" id="side-agent-cta">带此模板进入控制台</button>
        </div>`;

    return `
      <section class="qc-hero">
        <div class="wrap qc-hero-inner">
          <div class="qc-hero-copy">
            ${renderSkillsBar(state, "npx skills add qiniu/skills --skill managed-agents", "copy-ma-skill")}
            <h1 class="hero-h1">
              <span>云端 Managed Agents，</span><br>
              <span class="hl-blue">一键托管长任务，暂停即停费</span>
            </h1>
            <p class="qc-hero-desc">将复杂多步智能体部署到七牛云端托管沙箱，关掉网页任务照常跑完。公测赠 <strong>10 小时免费时长</strong>，华东标准型每分钟 <strong>¥0.008333</strong>，空闲与等待确认 <strong>0 元</strong>。</p>
            <div class="qc-hero-actions">
              <button type="button" class="qc-btn-primary" id="hero-agent-cta">免费试跑模板</button>
              <a class="qc-btn-outline" href="https://portal.qiniu.com/agentapi" target="_blank" rel="noopener">查看控制台与文档</a>
            </div>
          </div>

          <div class="qc-hero-visual" aria-label="Managed Agents 会话运行面板">
            <div class="qc-hv-bar">
              <span class="qc-hv-dots"><i></i><i></i><i></i></span>
              <span>agent.qiniuapi.com · SSE 会话流</span>
              <span style="color:var(--brand-0);font-weight:600;">按活跃秒计量</span>
            </div>
            <div class="qc-hv-body">
              <div class="qc-hv-node is-active">
                <div class="qc-hv-node-main">
                  <span class="qc-hv-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></span>
                  <div><strong>ses_repo_audit · 后台执行中</strong><span>已隔离检出 14 个变更文件并补测 48 项断言</span></div>
                </div>
                <span class="qc-hv-metric">active 15s</span>
              </div>
              <div class="qc-hv-node">
                <div class="qc-hv-node-main">
                  <span class="qc-hv-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg></span>
                  <div><strong>审批门禁挂起 · purge_cdn</strong><span>等待人工确认放行，期间自动停表不计费</span></div>
                </div>
                <span class="qc-hv-metric is-ok">¥0.00 / 分</span>
              </div>
              <div class="qc-hv-footer">
                <div class="qc-hv-kpi"><strong class="is-blue">10h</strong><span>公测免费额度</span></div>
                <div class="qc-hv-kpi"><strong>¥0.0083</strong><span>标准型 / 分钟</span></div>
                <div class="qc-hv-kpi"><strong class="is-ok">¥0</strong><span>暂停与审批等待</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="qc-sec">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">核心优势</h2>
            <p class="qc-sec-sub">专为 AI Agent 开发者打造的云端长任务托管平台</p>
          </div>
          <div class="qc-adv-grid-3">
            <div class="qc-adv-card" style="--adv-bg:#F5F0FF;--adv-line:#8B5CF6;">
              <div class="qc-adv-head">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
                <h3>可视化会话监控，断点可恢复</h3>
              </div>
              <p>通过 Web 控制台完成智能体创建、SSE 事件追踪、暂停与恢复，产物文件直达下载，零运维门槛快速上手。</p>
            </div>
            <div class="qc-adv-card" style="--adv-bg:#F4F7FF;--adv-line:#1161FE;">
              <div class="qc-adv-head">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1161FE" stroke-width="2" stroke-linecap="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>
                <h3>一键部署，十分钟跑通生产</h3>
              </div>
              <p>不需要买服务器也不需要配环境，一条技能命令或控制台模板即可启动完整运行时，默认接通七牛企业级 MaaS。</p>
            </div>
            <div class="qc-adv-card" style="--adv-bg:#ECFDF5;--adv-line:#10B981;">
              <div class="qc-adv-head">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/></svg>
                <h3>暂停即停费，按活跃秒计费</h3>
              </div>
              <p>彻底告别按月空转的云服务器，按 usage.active_seconds 精确结算，空闲挂起与等待人工确认完全 0 元。</p>
            </div>
          </div>
          <div class="qc-adv-grid-2">
            <div class="qc-adv-card" style="--adv-bg:#FFF7ED;--adv-line:#F59E0B;">
              <div class="qc-adv-head">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <h3>关掉网页照常跑完，稳定可靠</h3>
              </div>
              <p>会话运行在隔离托管环境中，不受本地电脑合盖、休眠或断网影响，支持定时 Cron 唤醒与跨会话 Memory 持久化。</p>
            </div>
            <div class="qc-adv-card" style="--adv-bg:#EFF6FF;--adv-line:#0E58EA;">
              <div class="qc-adv-head">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0E58EA" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                <h3>原生打通沙箱、Kodo 与企微飞书</h3>
              </div>
              <p>内置 Vault 按会话安全注入密钥，任务完成自动归档文件并经 Webhook 验签推送至企业微信、飞书或工单系统。</p>
            </div>
          </div>
        </div>
      </section>

      <section class="qc-sec is-gray">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">免登录试跑典型长任务模板</h2>
            <p class="qc-sec-sub">体验从创建 Agent、沙箱执行到 SSE 持久化回执的完整闭环</p>
          </div>
          <div class="qc-workbench" style="margin-bottom:44px;">
            <div class="qc-wb-bar">
              <div class="qc-tab-group" role="tablist">${tplTabs}</div>
              <div class="qc-tab-group" role="tablist">
                <button type="button" role="tab" class="qc-tab-btn" data-agent-mode="sandbox" aria-selected="${state.agentViewMode === "sandbox"}">流程演示</button>
                <button type="button" role="tab" class="qc-tab-btn" data-agent-mode="cli" aria-selected="${state.agentViewMode === "cli"}">CLI 与 API</button>
              </div>
            </div>
            <div class="qc-wb-body">${wbBody}</div>
            <div class="qc-wb-foot">
              <span>${escapeHtml(tpl.duration)} · ${escapeHtml(tpl.cost)}</span>
              <span>公测至 2027-02-28 · https://agent.qiniuapi.com</span>
            </div>
          </div>

          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">谁适合用？</h2>
            <p class="qc-sec-sub">无论个人开发者还是企业研发与运维团队，都能直接匹配落地方式</p>
          </div>
          <div class="qc-fit-list">
            <div class="qc-fit-row">
              <span class="qc-fit-q">需要代码仓定时巡检、自动补单测并输出可审阅补丁</span>
              <span class="qc-fit-a">Managed Agents + Agent 沙箱</span>
            </div>
            <div class="qc-fit-row">
              <span class="qc-fit-q">值班工单需要跨小时排查，敏感动作必须人工放行</span>
              <span class="qc-fit-a">审批门禁挂起（等待期 0 元）</span>
            </div>
            <div class="qc-fit-row">
              <span class="qc-fit-q">不想维护爬虫与定时服务器，每天自动抓取竞品与晨报</span>
              <span class="qc-fit-a">Cron 调度 + X-Fetch 抽取</span>
            </div>
            <div class="qc-fit-row">
              <span class="qc-fit-q">核心数据要求不出内网，同时想复用七牛控制面调度</span>
              <span class="qc-fit-a">自有 VPC 混合托管执行节点</span>
            </div>
          </div>
        </div>
      </section>

      <section class="qc-sec">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">两种管理方式</h2>
            <p class="qc-sec-sub">可视化控制台与命令行 / HTTP API 双通道，按需选择</p>
          </div>
          <div class="qc-channel-grid">
            <div class="qc-channel-card">
              <div class="qc-channel-head">
                <span class="qc-channel-ico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg></span>
                <div>
                  <h3>Managed Agents 控制台</h3>
                  <div class="qc-channel-sub">Web 可视化管理</div>
                </div>
              </div>
              <ul class="qc-check-list">
                <li><span class="qc-check-dot">✓</span><span>一屏查看所有会话活跃秒数、产物文件与审批状态</span></li>
                <li><span class="qc-check-dot">✓</span><span>一键创建、暂停、恢复与导出 Raw JSONL 审计日志</span></li>
                <li><span class="qc-check-dot">✓</span><span>预置官方场景模板，带参数登录后直达运行界面</span></li>
              </ul>
              <div style="margin-top:auto;">
                <a class="qc-btn-primary qc-btn-sm" href="https://portal.qiniu.com/agentapi" target="_blank" rel="noopener">前往控制台</a>
              </div>
            </div>

            <div class="qc-channel-card">
              <div class="qc-channel-head">
                <span class="qc-channel-ico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg></span>
                <div>
                  <h3>CLI 与标准 HTTP / SSE 接口</h3>
                  <div class="qc-channel-sub">开发者与 CI/CD 集成</div>
                </div>
              </div>
              <ul class="qc-check-list">
                <li><span class="qc-check-dot">✓</span><span>兼容原生托管、开源运行时与自有 VPC 三类执行节点</span></li>
                <li><span class="qc-check-dot">✓</span><span>支持 SSE 实时流式订阅事件与 Webhook 验签回调</span></li>
                <li><span class="qc-check-dot">✓</span><span>一行命令安装官方技能：<code>npx skills add qiniu/skills --skill managed-agents</code></span></li>
              </ul>
              <div style="margin-top:auto;">
                <button type="button" class="qc-btn-outline qc-btn-sm" data-copy-text="npx skills add qiniu/skills --skill managed-agents">复制安装命令</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="qc-sec is-gray">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">运行规格与计费对照表</h2>
            <p class="qc-sec-sub">按 usage.active_seconds 计量，空闲与等待确认完全免费</p>
          </div>
          <div class="qc-table-wrap" style="margin-bottom:40px;">
            <table class="clean-table">
              <thead>
                <tr>
                  <th>规格与区域</th>
                  <th>官方单价</th>
                  <th>30 分钟参考费用</th>
                  <th>免费时长与规则</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>华东 · 标准型 / Native / 自托管</strong></td>
                  <td>¥0.008333 / 分钟</td>
                  <td>约 ¥0.25</td>
                  <td>公测至 2027-02-28 每账号自动赠 10 小时</td>
                </tr>
                <tr>
                  <td><strong>华东 · 专业型 / 卓越型</strong></td>
                  <td>¥0.016667 / ¥0.025</td>
                  <td>约 ¥0.50 / ¥0.75</td>
                  <td>仅计活跃运行秒数，人工审批挂起 ¥0</td>
                </tr>
                <tr>
                  <td><strong>底层模型调用</strong></td>
                  <td>直连企业级 MaaS</td>
                  <td>按模型公开单价结算</td>
                  <td>统一账单中心明细对账</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="qc-cta-banner">
            <h2>立即体验 Managed Agents，告别长任务运维</h2>
            <p>公测期间赠送 10 小时免费活跃时长，企业核验域名即可解锁完整企业体验包。</p>
            <div class="qc-cta-banner-btns">
              <button type="button" class="qc-btn-white" id="side-agent-cta-bottom" data-open-agent="1">咨询选型与算账</button>
              <a class="qc-btn-trans" href="https://portal.qiniu.com/agentapi" target="_blank" rel="noopener">进入控制台</a>
            </div>
          </div>
        </div>
      </section>`;
  };

  /* ==========================================================================
     页面 3：?page=sandbox（Agent 沙箱子页）
     ========================================================================== */
  window.QN_VIEWS.renderSandbox = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const sc = D.SANDBOX_SCENARIOS[state.sandboxScenario];
    const sdk = D.SANDBOX_SDKS[state.sandboxSdk];
    const activeIdx = Math.max(0, Math.min(sc.steps.length - 1, state.sandboxStep - 1));
    const curStep = sc.steps[activeIdx];

    const scTabs = Object.keys(D.SANDBOX_SCENARIOS).map(function (k) {
      return `<button type="button" role="tab" class="qc-tab-btn" data-sb-sc="${k}" aria-selected="${state.sandboxScenario === k}">${escapeHtml(D.SANDBOX_SCENARIOS[k].tab)}</button>`;
    }).join("");

    const sdkTabs = Object.keys(D.SANDBOX_SDKS).map(function (k) {
      return `<button type="button" role="tab" class="qc-code-tab" data-sb-sdk="${k}" aria-selected="${state.sandboxSdk === k}">${escapeHtml(D.SANDBOX_SDKS[k].tab)}</button>`;
    }).join("");

    const stepsRow = ["01 毫秒拉起", "02 挂载资源", "03 隔离执行", "04 自动快照"].map(function (label, idx) {
      const n = idx + 1;
      const cls = n < state.sandboxStep ? "is-done" : (n === state.sandboxStep ? "is-active" : "");
      return `<div class="qc-step-item ${cls}">${label}</div>`;
    }).join("");

    const termLines = (sc.terminalCmds || []).map(function (line, idx) {
      const n = idx + 1;
      const cls = n < state.sandboxStep ? "is-done" : (n === state.sandboxStep ? "is-active" : "");
      return `<div class="qc-wb-term-line ${cls}">${escapeHtml(line)}</div>`;
    }).join("");

    const wbBody = state.sandboxMode === "console"
      ? `
        <div class="qc-steps-row">${stepsRow}</div>
        <div class="qc-wb-split">
          <div>
            <div class="qc-wb-time">${escapeHtml(sc.region)} · ${escapeHtml(sc.bootMs)}</div>
            <h3 class="qc-wb-h3">${escapeHtml(curStep.title)}</h3>
            <p class="qc-wb-p">${escapeHtml(curStep.detail)}</p>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="qc-btn-primary qc-btn-sm" id="side-sandbox-cta">获取沙箱 API Key</button>
              <button type="button" class="qc-btn-ghost qc-btn-sm" id="run-sandbox-sim">重新演示</button>
            </div>
          </div>
          <div class="qc-wb-terminal">${termLines}</div>
        </div>`
      : `
        <div class="qc-code-box">
          <div class="qc-code-head">
            <div class="qc-code-tabs" role="tablist">${sdkTabs}</div>
            <button type="button" class="qc-code-copy" id="copy-sandbox-sdk">复制代码</button>
          </div>
          <pre class="qc-code-pre">${highlightCode(sdk.code)}</pre>
        </div>`;

    return `
      <section class="qc-hero">
        <div class="wrap qc-hero-inner">
          <div class="qc-hero-copy">
            ${renderSkillsBar(state, "npx skills add qiniu/skills --skill qiniu-sandbox", "copy-sandbox-skill")}
            <h1 class="hero-h1">
              <span class="hl-grad">Agent 沙箱</span><br>
              <span>AI Agent 的新一代安全运行时</span>
            </h1>
            <p class="qc-hero-desc">专为智能体代码执行与浏览器自动化设计的云端隔离沙箱，兼容标准沙箱生态接口，<strong>&lt;180 ms</strong> 毫秒级冷启动，支持自动休眠与公开仓库一键部署。</p>
            <div class="qc-hero-actions">
              <button type="button" class="qc-btn-primary" id="hero-sandbox-cta">立即使用</button>
              <a class="qc-btn-outline" href="#sandbox-pricing">产品价格</a>
              <a class="qc-btn-ghost" href="https://developer.qiniu.com/las/api/13479/sandbox-api-overview" target="_blank" rel="noopener">帮助文档</a>
            </div>
          </div>

          <div class="qc-hero-visual" aria-label="Agent 沙箱微虚拟机实时状态">
            <div class="qc-hv-bar">
              <span class="qc-hv-dots"><i></i><i></i><i></i></span>
              <span>cn-yangzhou-1-sandbox.qiniuapi.com</span>
              <span style="color:var(--ok);font-weight:600;">MicroVM 隔离</span>
            </div>
            <div class="qc-hv-body">
              <div class="qc-hv-node is-active">
                <div class="qc-hv-node-main">
                  <span class="qc-hv-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>
                  <div><strong>sb-yz42 · Python + Chromium</strong><span>已只读挂载 kodo://ops-logs，凭据零落盘</span></div>
                </div>
                <span class="qc-hv-metric">180 ms</span>
              </div>
              <div class="qc-hv-node">
                <div class="qc-hv-node-main">
                  <span class="qc-hv-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>
                  <div><strong>出站网络白名单 + 自动快照</strong><span>任务结束触发 --auto-pause 冻结状态并停费</span></div>
                </div>
                <span class="qc-hv-metric is-ok">隔离安全</span>
              </div>
              <div class="qc-hv-footer">
                <div class="qc-hv-kpi"><strong class="is-blue">&lt;180ms</strong><span>平均启动时延</span></div>
                <div class="qc-hv-kpi"><strong>4 种</strong><span>官方 SDK / CLI</span></div>
                <div class="qc-hv-kpi"><strong class="is-ok">双区</strong><span>扬州 / 达拉斯</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="qc-sec is-compact">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2"><span class="hl-grad">七牛 Agent 沙箱</span> 核心优势</h2>
          </div>
          <div class="qc-stat-strip">
            <div class="qc-stat-cell">
              <div class="qc-stat-val">&lt;180ms</div>
              <div class="qc-stat-label">毫秒级实例冷启动</div>
            </div>
            <div class="qc-stat-cell">
              <div class="qc-stat-val">∞ 并发</div>
              <div class="qc-stat-label">多智能体弹性并发执行</div>
            </div>
            <div class="qc-stat-cell">
              <div class="qc-stat-val">MicroVM</div>
              <div class="qc-stat-label">内核级系统安全隔离</div>
            </div>
            <div class="qc-stat-cell">
              <div class="qc-stat-val">按秒计费</div>
              <div class="qc-stat-label">自动休眠省 50%+ 闲置成本</div>
            </div>
          </div>
        </div>
      </section>

      <section class="qc-sec is-gray">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">兼容标准接口生态 · 支持多种 AI Agent 应用场景</h2>
            <p class="qc-sec-sub">代码、终端、无头浏览器与公开仓库部署一站式隔离运行</p>
          </div>

          <div class="qc-scene-box" style="margin-bottom:28px;">
            <div class="qc-scene-grid">
              <div class="qc-scene-card">
                <h3>数据处理与清洗 Agent</h3>
                <p>运行 AI 生成的 Python/SQL 脚本，只读挂载 Kodo 对象存储完成结构化筛选与聚合。</p>
              </div>
              <div class="qc-scene-card">
                <h3>图表生成与可视输出</h3>
                <p>在沙箱内自动执行分析代码，输出折线图、报表截图与校验 JSON 产物。</p>
              </div>
              <div class="qc-scene-card">
                <h3>编程类 Agent 执行与补测</h3>
                <p>提供独立环境运行构建、单元测试、PTY 终端命令与安全网络访问。</p>
              </div>
              <div class="qc-scene-card">
                <h3>页面原型即时运行</h3>
                <p>读取公开仓库 .qiniu/deploy.yaml 自动构建，暴露可访问 HTTPS 预览地址。</p>
              </div>
              <div class="qc-scene-card">
                <h3>无头浏览器自动化</h3>
                <p>模拟网页打开、双视口截屏、表单交互与接口拨测，免维护本地浏览器依赖。</p>
              </div>
              <div class="qc-scene-card">
                <h3>长任务快照与断点续跑</h3>
                <p>支持 --auto-pause 保留内存与文件系统快照，随用随醒适配长程工作流。</p>
              </div>
            </div>
          </div>

          <div class="qc-workbench" style="margin-bottom:28px;">
            <div class="qc-wb-bar">
              <div class="qc-tab-group" role="tablist">${scTabs}</div>
              <div class="qc-tab-group" role="tablist">
                <button type="button" role="tab" class="qc-tab-btn" data-sb-mode="console" aria-selected="${state.sandboxMode === "console"}">运行演示</button>
                <button type="button" role="tab" class="qc-tab-btn" data-sb-mode="sdk" aria-selected="${state.sandboxMode === "sdk"}">四语言 SDK</button>
              </div>
            </div>
            <div class="qc-wb-body">${wbBody}</div>
          </div>

          <!-- 3 阶垂直能力架构与蓝紫渐变输出卡 -->
          <div class="qc-flow-box">
            <div class="qc-flow-title">
              <span>七牛 Agent 沙箱运行能力</span>
              <span class="qc-flow-subtag">毫秒级启动 · 安全隔离</span>
            </div>
            <div class="qc-usage-grid">
              <div class="qc-usage-win">
                <div class="qc-win-dots"><i></i><i></i><i></i></div>
                <h4>代码执行</h4>
                <p>支持 Python、Node.js、Go 等多语言隔离执行，满足分析、脚本与推理任务。</p>
              </div>
              <div class="qc-usage-win">
                <div class="qc-win-dots"><i></i><i></i><i></i></div>
                <h4>文件系统与 Kodo 挂载</h4>
                <p>支持上传下载、目录读写与只读对象存储挂载，零明文凭据落地。</p>
              </div>
              <div class="qc-usage-win">
                <div class="qc-win-dots"><i></i><i></i><i></i></div>
                <h4>无头浏览器访问</h4>
                <p>预置浏览器快照，支持网页渲染、表单填写与多端页面巡检。</p>
              </div>
              <div class="qc-usage-win">
                <div class="qc-win-dots"><i></i><i></i><i></i></div>
                <h4>出站网络受控访问</h4>
                <p>支持出站 CIDR 与域名白名单，辅助 Agent 安全获取外部 API 资源。</p>
              </div>
              <div class="qc-usage-win">
                <div class="qc-win-dots"><i></i><i></i><i></i></div>
                <h4>PTY 终端与系统命令</h4>
                <p>通过 envd 接口流式执行 Shell 命令、管理依赖环境与端口监听。</p>
              </div>
              <div class="qc-usage-win">
                <div class="qc-win-dots"><i></i><i></i><i></i></div>
                <h4>自动休眠与快照</h4>
                <p>支持 --auto-pause 保留完整运行现场，秒级恢复或立即销毁实例。</p>
              </div>
            </div>
          </div>

          <div class="qc-step-arrow" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/></svg>
          </div>

          <div class="qc-flow-box">
            <div class="qc-flow-title"><span>执行结果与结构化输出</span></div>
            <div class="qc-result-grid">
              <div class="qc-result-pill">
                <span class="qc-result-check">✓</span>
                <div><strong>报告与补丁生成</strong><span>自动导出分析文档与 Diff</span></div>
              </div>
              <div class="qc-result-pill">
                <span class="qc-result-check">✓</span>
                <div><strong>图表与双端截图</strong><span>可视化报表与渲染验收图</span></div>
              </div>
              <div class="qc-result-pill">
                <span class="qc-result-check">✓</span>
                <div><strong>Web 应用预览</strong><span>公开仓构建直出 HTTPS 预览</span></div>
              </div>
              <div class="qc-result-pill">
                <span class="qc-result-check">✓</span>
                <div><strong>数据集归档</strong><span>清洗结果安全写回对象存储</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="sandbox-pricing" class="qc-sec">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">灵活计费方案与全球双区接入</h2>
            <p class="qc-sec-sub">按实例实际占用的 vCPU 与内存资源按秒计费，不绑定套餐、不预留闲置资源</p>
          </div>
          <div class="qc-table-wrap" style="margin-bottom:36px;">
            <table class="clean-table">
              <thead>
                <tr>
                  <th>示例规格 / 接入区域</th>
                  <th>标识符与端点</th>
                  <th>适用场景</th>
                  <th>计费与特性</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>1 vCPU + 2 GiB · 轻量型</strong></td>
                  <td><code>base</code> 模板</td>
                  <td>单步 Python 脚本清洗、文档抽取</td>
                  <td>按秒计费，空闲 --auto-pause 停表</td>
                </tr>
                <tr>
                  <td><strong>2 vCPU + 4 GiB · 通用型</strong></td>
                  <td><code>cn-yangzhou-1</code></td>
                  <td>仓库构建、单测回归、无头浏览器巡检</td>
                  <td>直连华东 Kodo 与企业级 MaaS</td>
                </tr>
                <tr>
                  <td><strong>4 vCPU + 8 GiB · 高并发型</strong></td>
                  <td><code>us-south-1</code></td>
                  <td>出海智能体、多 Agent 并发任务</td>
                  <td>物理隔离双区，统一 QINIU_SANDBOX_API_KEY</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="qc-code-box">
            <div class="qc-code-head">
              <div class="qc-code-tabs" role="tablist">${sdkTabs}</div>
              <button type="button" class="qc-code-copy" data-copy-text="${escapeHtml(sdk.code)}">复制代码</button>
            </div>
            <pre class="qc-code-pre">${highlightCode(sdk.code)}</pre>
          </div>
        </div>
      </section>`;
  };
})();
