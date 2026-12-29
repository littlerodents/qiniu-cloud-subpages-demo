/* ==========================================================================
   七牛云 Agentic Cloud Live Demo · 交互外壳与状态调度引擎 (app.js)
   职责：统一路由与 6 视图委托 (window.QN_VIEWS) · 44px 吸顶二级条 · 332px 停靠式 AI 栏
         #3609 免发版 KV 预览与单会话频控 · Stripe 级两级留资与邮箱过滤弹窗 · 划词 4-80 字
   ========================================================================== */
(function () {
  const D = window.QINIU_DEMO_DATA;
  if (!D) return;

  function fallbackEscapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getUI() {
    const ui = window.QN_UI || {};
    return {
      escapeHtml: typeof ui.escapeHtml === "function" ? ui.escapeHtml : fallbackEscapeHtml,
      highlightCode: typeof ui.highlightCode === "function" ? ui.highlightCode : fallbackEscapeHtml
    };
  }

  function escapeHtml(str) {
    return getUI().escapeHtml(str);
  }

  function highlightCode(rawCode, lang) {
    return getUI().highlightCode(rawCode, lang);
  }

  function getViews() {
    return window.QN_VIEWS || {};
  }

  function fallbackMaasCode(modelId, lang) {
    if (lang === "node") {
      return `import OpenAI from "openai";\n\nconst client = new OpenAI({\n  baseURL: "https://api.qnaigc.com/v1",\n  apiKey: process.env.QINIU_API_KEY\n});\n\nconst res = await client.chat.completions.create({\n  model: "${modelId}",\n  messages: [{ role: "user", content: "总结过去 10 分钟 502 日志根因" }]\n});\nconsole.log(res.choices[0].message.content);`;
    }
    if (lang === "curl") {
      return `curl https://api.qnaigc.com/v1/chat/completions \\\n  -H "Authorization: Bearer $QINIU_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "model": "${modelId}",\n    "messages": [{"role": "user", "content": "总结过去 10 分钟 502 日志根因"}]\n  }'`;
    }
    return `from openai import OpenAI\n\nclient = OpenAI(\n    base_url="https://api.qnaigc.com/v1",\n    api_key="sk-qn-你的API-Key"\n)\n\nresp = client.chat.completions.create(\n    model="${modelId}",\n    messages=[{"role": "user", "content": "总结过去 10 分钟 502 日志根因"}]\n)\nprint(resp.choices[0].message.content)`;
  }

  function getMaasCode(modelId, lang) {
    const V = getViews();
    if (typeof V.getMaasCode === "function") return V.getMaasCode(modelId, lang);
    return fallbackMaasCode(modelId, lang);
  }

  function cloneOpsKv() {
    return JSON.parse(JSON.stringify(D.OPS_KV_DEFAULTS));
  }

  const state = {
    page: "agentic-cloud",
    view: "page", // "page" | "compare"
    embed: false,
    agentOpen: false,
    agentMode: "official_free", // "official_free" | "user_sandbox"
    maRuntime: "native",
    maFeatureIdx: 0,
    skillsDrawerOpen: false,
    skillsMode: "agents",
    maasCardMode: "price",
    maasFilter: "all",
    tpBenefitIdx: 0,
    opsDebugOpen: false,
    opsKv: cloneOpsKv(),
    visitor: {
      stages: {
        pricingStay: false,
        tried: false,
        tier1: false,
        tier2: false,
        wecom: false
      },
      proactiveShownCount: 0,
      enterpriseName: "",
      enterpriseDomain: "",
      lastScenario: "竞品文档 X-Fetch 抓取与比对"
    },
    proactiveBubble: null,

    // 各承接页工作台局部状态（契约锁定字段名）
    agenticScenario: "competitorXfetch",
    agenticMode: "pipeline", // "pipeline" | "cli"
    agenticStep: 4,
    agenticTimer: null,

    sandboxScenario: "codeInterpreter",
    sandboxMode: "console", // "console" | "sdk"
    sandboxSdk: "qshell",
    sandboxStep: 4,
    sandboxTimer: null,

    agentTemplate: "codeReview",
    agentViewMode: "sandbox", // "sandbox" | "cli"
    agentStep: 4,
    agentTimer: null,

    maasModel: "deepseek",
    maasMode: "playground", // "playground" | "code"
    maasLang: "python",
    maasTimer: null,

    codingTool: "roocline",
    codingTask: "fast", // "fast" | "arch"
    pricingGroup: "personal", // "personal" | "enterprise"
    pricingCycle: "month", // "month" | "quarter" | "year"

    messages: [
      {
        role: "bot",
        mode: "official_free",
        routeLabel: "七牛官方智能咨询 · 免费消耗官方额度",
        text: "你好，我是七牛官网统一助手。产品选型、估算月费与页面划词解释均由官方免费额度秒答；如需实跑 Agent 沙箱代码、抓外部网页或查账号资源包，切换前会显式提示使用您的体验包或个人 API Key。"
      }
    ]
  };

  function clearSimTimers() {
    if (state.agenticTimer) { clearInterval(state.agenticTimer); state.agenticTimer = null; }
    if (state.sandboxTimer) { clearInterval(state.sandboxTimer); state.sandboxTimer = null; }
    if (state.agentTimer) { clearInterval(state.agentTimer); state.agentTimer = null; }
    if (state.maasTimer) { clearInterval(state.maasTimer); state.maasTimer = null; }
  }

  function countStagesDone() {
    let done = 0;
    D.VISITOR_STAGES.forEach(function (s) {
      if (state.visitor.stages[s.key]) done += 1;
    });
    return done;
  }

  function markStage(stageKey) {
    if (!stageKey || !(stageKey in state.visitor.stages)) return;
    state.visitor.stages[stageKey] = true;
    renderOpsPreview();
  }

  function toggleStage(stageKey) {
    if (!stageKey || !(stageKey in state.visitor.stages)) return;
    state.visitor.stages[stageKey] = !state.visitor.stages[stageKey];
    renderOpsPreview();
  }

  function buildPreviewUrl() {
    const staySec = state.opsKv["lead.pricing_stay"].staySec;
    const tier2 = state.opsKv["lead.trial_tiers"].tier2Label;
    return "https://www-preview.qiniu.io/ai/" + state.page
      + "?_paramsRef=kv_20261229"
      + "&lead.pricing_stay.sec=" + encodeURIComponent(staySec)
      + "&lead.trial_tiers.tier2=" + encodeURIComponent(tier2);
  }

  function readUrlParams() {
    const sp = new URLSearchParams(window.location.search);
    const p = sp.get("page");
    if (p && D.PAGE_META[p]) state.page = p;
    if (sp.get("view") === "compare") state.view = "compare";
    if (sp.get("embed") === "1") state.embed = true;
    const ag = sp.get("agent");
    if (ag === "open") state.agentOpen = true;
    else if (ag === "closed") state.agentOpen = false;
  }

  function syncUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set("page", state.page);
    if (state.view === "compare") url.searchParams.set("view", "compare");
    else url.searchParams.delete("view");
    if (state.embed) url.searchParams.set("embed", "1");
    else url.searchParams.delete("embed");
    url.searchParams.set("agent", state.agentOpen ? "open" : "closed");
    window.history.replaceState(null, "", url.toString());
  }

  function copyText(text, btn) {
    const finish = function (ok) {
      if (!btn) return;
      const prev = btn.textContent;
      btn.textContent = ok ? "已复制" : "已选中";
      setTimeout(function () {
        btn.textContent = prev;
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        finish(true);
      }).catch(function () {
        finish(false);
      });
    } else {
      finish(false);
    }
  }

  /* 零外链高清晰矢量企微顾问二维码 SVG */
  function renderWecomQrSvg(cls) {
    return `<svg class="${cls}" viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="七牛企微专属顾问二维码">
      <rect width="84" height="84" rx="6" fill="#ffffff"/>
      <rect x="6" y="6" width="22" height="22" rx="3" stroke="#162d50" stroke-width="4"/>
      <rect x="12" y="12" width="10" height="10" rx="1" fill="#1570ef"/>
      <rect x="56" y="6" width="22" height="22" rx="3" stroke="#162d50" stroke-width="4"/>
      <rect x="62" y="12" width="10" height="10" rx="1" fill="#162d50"/>
      <rect x="6" y="56" width="22" height="22" rx="3" stroke="#162d50" stroke-width="4"/>
      <rect x="12" y="62" width="10" height="10" rx="1" fill="#162d50"/>
      <rect x="34" y="8" width="6" height="6" fill="#162d50"/>
      <rect x="44" y="8" width="6" height="6" fill="#162d50"/>
      <rect x="34" y="18" width="16" height="6" fill="#1570ef"/>
      <rect x="8" y="34" width="14" height="6" fill="#162d50"/>
      <rect x="26" y="34" width="8" height="14" fill="#162d50"/>
      <rect x="38" y="34" width="12" height="12" rx="2" fill="#1570ef"/>
      <rect x="54" y="34" width="10" height="6" fill="#162d50"/>
      <rect x="68" y="34" width="10" height="14" fill="#162d50"/>
      <rect x="8" y="44" width="10" height="6" fill="#162d50"/>
      <rect x="36" y="52" width="6" height="12" fill="#162d50"/>
      <rect x="46" y="52" width="14" height="6" fill="#162d50"/>
      <rect x="64" y="52" width="14" height="6" fill="#1570ef"/>
      <rect x="36" y="68" width="16" height="8" fill="#162d50"/>
      <rect x="56" y="62" width="10" height="14" fill="#162d50"/>
      <rect x="70" y="64" width="8" height="12" fill="#1570ef"/>
    </svg>`;
  }

  /* ==========================================================================
     Stripe 级两级权益领取与 lead.org_filter 企业核验弹窗
     ========================================================================== */
  function openActionModal(kind, extraLabel) {
    const backdrop = document.getElementById("action-modal-backdrop");
    const titleEl = document.getElementById("modal-title");
    const descEl = document.getElementById("modal-desc");
    const bodyEl = document.getElementById("modal-body");
    const resEl = document.getElementById("modal-result");
    if (!backdrop || !titleEl || !descEl || !bodyEl || !resEl) return;

    resEl.hidden = true;
    resEl.className = "modal-result";
    resEl.textContent = "";

    const tierCfg = state.opsKv["lead.trial_tiers"];
    const qrCfg = state.opsKv["lead.wecom_qr"];
    const advisorTitle = (qrCfg.advisorByPage && qrCfg.advisorByPage[state.page]) || "企微 FDE 专属顾问";

    let targetUrl = "";
    let submitLabel = "";
    let sceneLabel = "";

    if (kind === "agentic") {
      const sc = D.AGENTIC_SCENARIOS[state.agenticScenario];
      sceneLabel = sc.tab;
      targetUrl = "https://portal.qiniu.com/agentapi?tab=quickstart&stack=" + encodeURIComponent(sc.id);
      titleEl.textContent = "两级免费权益领取与直达体验";
      descEl.textContent = "已锁定业务样板「" + sc.tab + "」。一级手机号领首单基础包，补企业邮箱或公司官网域名解锁二级全额企业包。";
      submitLabel = "领对应档位并带样板直达控制台";
    } else if (kind === "sandbox") {
      const sc = D.SANDBOX_SCENARIOS[state.sandboxScenario];
      sceneLabel = sc.tab;
      targetUrl = "https://portal.qiniu.com/las?tab=sandbox&template=" + encodeURIComponent(sc.id);
      titleEl.textContent = "两级沙箱体验领取与直达建 Key";
      descEl.textContent = "已锁定演示模板「" + sc.tab + "」。登录后经 SSO redirect_url 直接落入沙箱 Key 页面。";
      submitLabel = "领对应档位并前往获取沙箱 Key";
    } else if (kind === "agent") {
      const tpl = D.AGENT_TEMPLATES[state.agentTemplate];
      sceneLabel = tpl.tab;
      targetUrl = "https://portal.qiniu.com/agentapi?tab=quickstart&template=" + encodeURIComponent(tpl.id);
      titleEl.textContent = "带模板直达 Managed Agents 快速开始";
      descEl.textContent = "已锁定模板「" + tpl.tab + "」。一级基础包覆盖首次跑通，补真实企业信息解锁完整 10 小时免费时长。";
      submitLabel = "领对应档位并进入「" + tpl.tab + "」";
    } else if (kind === "maas") {
      const m = D.MAAS_MODELS[state.maasModel];
      sceneLabel = "企业级 MaaS · " + m.id;
      targetUrl = "https://portal.qiniu.com/ai-inference/api-key?model=" + encodeURIComponent(m.id) + "&from=ai_quickstart";
      titleEl.textContent = "带所选模型直达创建免费 API Key";
      descEl.textContent = "先试通 " + m.id + "，再一步领 Key，彻底替代未登录冷登录墙与先买套餐倒挂。";
      submitLabel = "领对应档位并携带 " + m.id + " 建 Key";
    } else {
      const cycleMap = { month: "包月", quarter: "包季", year: "包年" };
      const planName = extraLabel || "个人入门（首月 ¥79）";
      sceneLabel = "AI 编程 · " + planName + "（" + cycleMap[state.pricingCycle] + "）";
      targetUrl = "https://www.qiniu.com/ai/tokenplan?group=" + state.pricingGroup + "&plan=" + encodeURIComponent(planName) + "&cycle=" + state.pricingCycle;
      titleEl.textContent = "确认 AI 编程选档与企业升档";
      descEl.textContent = "已选「" + planName + "（" + cycleMap[state.pricingCycle] + "）」，18:00–08:00 闲时 ×0.3 倍率且订阅 Key 与按量余额严格隔离。";
      submitLabel = "确认选档并经 SSO 保留当前配置";
    }
    state.visitor.lastScenario = sceneLabel;

    bodyEl.innerHTML = `
      <div class="tier-split-grid">
        <div class="tier-card is-t1">
          <div class="tier-head">一级 · 个人首单基础包</div>
          <div class="tier-desc">${escapeHtml(tierCfg.tier1Label)}</div>
          <div class="tier-meta">手机号快捷登录即领，覆盖首次跑通，降低冷注册流失</div>
        </div>
        <div class="tier-card is-t2">
          <div class="tier-head is-ent">二级 · 企业全额体验包</div>
          <div class="tier-desc">${escapeHtml(tierCfg.tier2Label)}</div>
          <div class="tier-meta">填企业邮箱或公司名+域名解锁，同步首访场景供 FDE 外呼</div>
        </div>
      </div>

      <div class="field-group">
        <label class="field-label" for="m-enterprise">填写企业邮箱或公司官网域名（自动核验真实企业主体）</label>
        <input id="m-enterprise" class="field-input" type="text" value="${escapeHtml(state.visitor.enterpriseName)}" placeholder="例如 ops@company.cn 或 星云科技 / nebula.cn" />
        <div class="quick-fill-row">
          <button type="button" class="quick-fill-chip is-warn" id="m-fill-public">试填 test@qq.com（看拦截）</button>
          <button type="button" class="quick-fill-chip is-ok" id="m-fill-ent">试填 星云科技 / nebula.cn（解锁全额包）</button>
        </div>
      </div>

      <div class="sso-chip">
        <div><strong>登录后直达控制台目标态</strong></div>
        <code class="sso-chip-url">${escapeHtml(targetUrl)}</code>
      </div>

      <div class="modal-wecom-box">
        ${renderWecomQrSvg("modal-wecom-qr")}
        <div class="modal-wecom-meta">
          <strong>${escapeHtml(advisorTitle)}</strong>
          <div>微信直扫同步本次样板，PC 扫码登录可在手机端顺手加微。</div>
          <button type="button" class="qc-btn-ghost qc-btn-sm" style="margin-top:8px;height:30px;padding:0 12px;font-size:12.5px;" id="m-wecom-confirm-btn">${state.visitor.stages.wecom ? "已完成首窗企微建联" : "模拟扫码加微"}</button>
        </div>
      </div>

      <button type="button" class="qc-btn-primary" style="width:100%;" id="m-submit-btn">${escapeHtml(submitLabel)}</button>
    `;

    const entInput = document.getElementById("m-enterprise");
    const submitBtn = document.getElementById("m-submit-btn");

    document.getElementById("m-fill-public").onclick = function () {
      entInput.value = "test@qq.com";
      entInput.focus();
    };
    document.getElementById("m-fill-ent").onclick = function () {
      entInput.value = "星云科技 / nebula.cn";
      entInput.focus();
    };

    entInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        submitBtn.click();
      }
    });

    document.getElementById("m-wecom-confirm-btn").onclick = function () {
      markStage("wecom");
      this.textContent = "已完成首窗企微建联";
      resEl.hidden = false;
      resEl.className = "modal-result is-ok";
      resEl.innerHTML = "<strong>首窗企微建联已记录</strong>：已匹配「" + escapeHtml(advisorTitle) + "」，当前首访完成 " + countStagesDone() + "/" + D.VISITOR_STAGES.length + " 阶段。";
      if (resEl.scrollIntoView) resEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    submitBtn.onclick = function () {
      const rawEnt = (entInput.value || "").trim();
      markStage("tier1");
      const check = D.validateEnterpriseLead(rawEnt, state.opsKv["lead.org_filter"]);
      resEl.hidden = false;

      if (check.valid) {
        state.visitor.enterpriseName = check.normalized;
        state.visitor.enterpriseDomain = check.domain;
        markStage("tier2");
        resEl.className = "modal-result is-ok";
        resEl.innerHTML = "<strong>二级企业全额包已解锁 · FDE CRM 外呼前情报已同步（本地演示未外发）</strong><br>"
          + "· 核验企业：<code>" + escapeHtml(check.normalized) + "</code>（核验域：<code>" + escapeHtml(check.domain) + "</code>）<br>"
          + "· 首访试跑场景：<code>" + escapeHtml(sceneLabel) + "</code>（FDE 队列：" + escapeHtml(state.opsKv["lead.org_filter"].fdeRouteTag) + "）<br>"
          + "· 开通权益：" + escapeHtml(tierCfg.tier2Label) + "<br>"
          + "· SSO 落点：<code>" + escapeHtml(targetUrl) + "</code>";
      } else {
        resEl.className = check.reason === "empty" ? "modal-result" : "modal-result is-warn";
        resEl.innerHTML = "<strong>已发放一级首单基础包（未计入有效企业线索）</strong><br>"
          + escapeHtml(check.message) + "<br>"
          + "· SSO 落点：<code>" + escapeHtml(targetUrl) + "</code>";
      }
      renderOpsPreview();
      if (resEl.scrollIntoView) resEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    backdrop.hidden = false;
    document.getElementById("modal-close-btn").focus();
  }

  function closeActionModal() {
    const backdrop = document.getElementById("action-modal-backdrop");
    if (backdrop) backdrop.hidden = true;
  }

  /* ==========================================================================
     右侧停靠式统一 AI 侧边栏（Mintlify / Stripe Docs 风格 + 底部 #3609 KV 抽屉）
     ========================================================================== */
  function renderAgentSidebar() {
    document.body.classList.toggle("agent-open", state.agentOpen);
    const bar = document.getElementById("agent-quota-bar");
    const labelEl = document.getElementById("agent-quota-label");
    if (bar && labelEl) {
      const isSb = state.agentMode === "user_sandbox";
      bar.classList.toggle("is-sandbox", isSb);
      bar.setAttribute("aria-pressed", String(isSb));
      labelEl.textContent = isSb
        ? "沙箱与任务实跑 · 消耗您的体验额度 / API Key"
        : "七牛官方智能咨询 · 免费消耗官方额度";
    }

    const bubbleEl = document.getElementById("agent-proactive-bubble");
    if (bubbleEl) {
      if (state.proactiveBubble) {
        bubbleEl.hidden = false;
        const pTitle = document.getElementById("proactive-title");
        const pText = document.getElementById("proactive-text");
        if (pTitle) pTitle.textContent = state.proactiveBubble.title;
        if (pText) pText.textContent = state.proactiveBubble.text;
      } else {
        bubbleEl.hidden = true;
      }
    }

    const feed = document.getElementById("agent-feed");
    if (!feed) return;
    feed.innerHTML = state.messages.map(function (msg, idx) {
      if (msg.role === "user") {
        return `<div class="agent-msg is-user">${escapeHtml(msg.text)}</div>`;
      }
      const isSbMsg = msg.mode === "user_sandbox";
      let extraCard = "";

      if (msg.cardType === "key_confirm") {
        const hasKey = state.visitor.stages.tier1 || state.visitor.stages.tier2;
        extraCard = `
          <div class="agent-inline-card">
            <div class="agent-inline-card-title">额度与 Key 归属确认（${hasKey ? "已就绪：您的体验包 / API Key" : "切换前确认：消耗您的个人额度"}）</div>
            <pre class="code-sheet" style="padding:8px 10px;margin-bottom:8px;white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;">${highlightCode(msg.commandPreview || "", "bash")}</pre>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="agent-inline-btn" data-agent-run-sandbox="${idx}">${hasKey ? "立即用我的额度实跑演示" : "领取首单包并授权执行"}</button>
              <button type="button" class="agent-inline-btn is-secondary" data-agent-back-free="1">切回官方免费咨询</button>
            </div>
          </div>`;
      } else if (msg.cardType === "enterprise_upgrade") {
        const done = state.visitor.stages.tier2;
        const tier2Label = state.opsKv["lead.trial_tiers"].tier2Label;
        extraCard = `
          <div class="agent-inline-card">
            <div class="agent-inline-card-title">${done ? "已解锁二级全额企业包（FDE 情报已同步）" : "二级企业升档（经 lead.org_filter 过滤公共邮箱）"}</div>
            <div>${done
              ? "已核验企业「" + escapeHtml(state.visitor.enterpriseName) + "」并同步当前试跑场景「" + escapeHtml(state.visitor.lastScenario) + "」至 CRM，供线上 FDE 外呼前备查。"
              : "填写企业邮箱或「公司名称 + 官网域名」，当场解锁「" + escapeHtml(tier2Label) + "」并同步 FDE 顾问。"}</div>
            ${done ? "" : `
              <div class="agent-inline-form">
                <input type="text" class="agent-inline-input" id="ent-inline-input-${idx}" placeholder="如 ops@company.cn 或 星云科技 / nebula.cn" />
                <div class="quick-fill-row">
                  <button type="button" class="quick-fill-chip is-warn" data-inline-fill="${idx}" data-fill-val="test@qq.com">试填 test@qq.com</button>
                  <button type="button" class="quick-fill-chip is-ok" data-inline-fill="${idx}" data-fill-val="星云科技 / nebula.cn">试填 nebula.cn</button>
                </div>
                <button type="button" class="agent-inline-btn" data-ent-submit="${idx}">提交核验并解锁二级企业包</button>
              </div>`}
          </div>`;
      } else if (msg.cardType === "wecom_qr") {
        const added = state.visitor.stages.wecom;
        const advisorTitle = msg.advisorTitle
          || (state.opsKv["lead.wecom_qr"].advisorByPage && state.opsKv["lead.wecom_qr"].advisorByPage[state.page])
          || "企微 FDE 专属顾问";
        extraCard = `
          <div class="agent-inline-card">
            <div class="agent-inline-card-title">${added ? "已完成首窗企微建联" : escapeHtml(advisorTitle) + "（高意向节点平铺）"}</div>
            <div class="agent-qr-row">
              ${renderWecomQrSvg("agent-qr-svg")}
              <div style="flex:1;min-width:0;">
                <div style="margin-bottom:6px;color:var(--ink-muted);">扫码直连顾问并同步本次算账/试跑记录；PC 扫码用户请在手机端一气呵成加微。</div>
                <button type="button" class="agent-inline-btn ${added ? "is-secondary" : ""}" data-wecom-inline="1">${added ? "已完成首窗加微" : "模拟扫码完成加微"}</button>
              </div>
            </div>
          </div>`;
      }

      return `
        <div class="agent-msg is-bot ${isSbMsg ? "is-sandbox-msg" : ""}">
          <div class="agent-route-line">${escapeHtml(msg.routeLabel || "")}</div>
          <p>${escapeHtml(msg.text)}</p>
          ${extraCard}
        </div>`;
    }).join("");

    feed.scrollTop = feed.scrollHeight;
    bindAgentCardEvents();
    renderOpsPreview();
  }

  function renderOpsPreview() {
    const stageSummary = document.getElementById("ops-stage-summary");
    if (stageSummary) stageSummary.textContent = "首窗 " + countStagesDone() + "/" + D.VISITOR_STAGES.length;

    const panel = document.getElementById("ops-debug-panel");
    const toggleBtn = document.getElementById("ops-debug-toggle");
    if (panel && toggleBtn) {
      panel.hidden = !state.opsDebugOpen;
      toggleBtn.setAttribute("aria-expanded", String(state.opsDebugOpen));
    }

    const grid = document.getElementById("ops-stages-grid");
    if (grid) {
      grid.innerHTML = D.VISITOR_STAGES.map(function (s) {
        const on = Boolean(state.visitor.stages[s.key]);
        return `<button type="button" class="ops-bit-item ${on ? "is-on" : ""}" data-toggle-stage="${s.key}" title="点击切换该转化阶段">
          <span>${escapeHtml(s.label)}</span>
          <span class="ops-bit-val">${on ? "已达成" : "未触发"}</span>
        </button>`;
      }).join("");
      grid.querySelectorAll("[data-toggle-stage]").forEach(function (btn) {
        btn.onclick = function () {
          toggleStage(btn.getAttribute("data-toggle-stage"));
        };
      });
    }

    const capEl = document.getElementById("ops-proactive-cap");
    if (capEl) {
      const maxPro = state.opsKv["lead.wecom_qr"].maxProactivePerSession || 1;
      capEl.textContent = "主动提示已用 " + state.visitor.proactiveShownCount + " / " + maxPro + " 次";
    }

    const readonlyEl = document.getElementById("kv-readonly-summary");
    if (readonlyEl) {
      const filterCfg = state.opsKv["lead.org_filter"];
      const qrCfg = state.opsKv["lead.wecom_qr"];
      readonlyEl.innerHTML =
        "<div><code>lead.org_filter</code>：拦截 " + filterCfg.blockedEmailDomains.slice(0, 4).join(" / ") + " 等公共邮箱与占位词 → " + escapeHtml(filterCfg.fdeRouteTag) + "</div>"
        + "<div><code>lead.wecom_qr</code>：当前页绑定「" + escapeHtml((qrCfg.advisorByPage && qrCfg.advisorByPage[state.page]) || "默认顾问") + "」· 主动提示 ≤" + qrCfg.maxProactivePerSession + " 次</div>";
    }
  }

  function sendAgentMessage(rawText, isSelection) {
    const text = (rawText || "").trim();
    if (!text) return;
    if (!state.agentOpen) {
      state.agentOpen = true;
      syncUrl();
    }

    state.messages.push({
      role: "user",
      text: isSelection ? "划词提问：「" + text + "」" : text
    });

    const decision = D.routeAgentQuery(text, state.page, Boolean(isSelection));
    state.agentMode = decision.mode;

    state.messages.push({
      role: "bot",
      mode: decision.mode,
      routeLabel: decision.routeLabel,
      text: decision.answer,
      commandPreview: decision.commandPreview || "",
      cardType: decision.needsKeyCard ? "key_confirm" : (decision.suggestWecom ? "wecom_qr" : "")
    });
    renderAgentSidebar();
  }

  function triggerOpsHookSim(eventName) {
    if (!state.agentOpen) {
      state.agentOpen = true;
      syncUrl();
    }
    const res = D.evaluateLeadTouchpoint(eventName, { page: state.page }, state.opsKv, state.visitor);
    if (res.stageKey) markStage(res.stageKey);
    if (res.consumeProactive) state.visitor.proactiveShownCount += 1;

    if (res.kind === "bubble") {
      state.proactiveBubble = { title: res.title, text: res.text };
      state.agentMode = "official_free";
      state.messages.push({
        role: "bot",
        mode: "official_free",
        routeLabel: "#3609 配置生效 · " + res.kvKey,
        text: res.text
      });
    } else if (res.kind === "throttled") {
      state.agentMode = "official_free";
      state.messages.push({
        role: "bot",
        mode: "official_free",
        routeLabel: "频控保护生效 · " + res.kvKey,
        text: res.text
      });
    } else if (res.kind === "card") {
      state.agentMode = "official_free";
      state.messages.push({
        role: "bot",
        mode: "official_free",
        routeLabel: "#3609 配置生效 · " + res.kvKey,
        text: res.text,
        cardType: res.cardType,
        advisorTitle: res.advisorTitle || ""
      });
    } else if (res.kind === "note") {
      state.messages.push({
        role: "bot",
        mode: "official_free",
        routeLabel: "首窗状态校验 · " + res.kvKey,
        text: res.text
      });
    }
    renderAgentSidebar();
  }

  function bindAgentCardEvents() {
    document.querySelectorAll("[data-agent-run-sandbox]").forEach(function (btn) {
      btn.onclick = function () {
        if (!state.visitor.stages.tier1 && !state.visitor.stages.tier2) {
          openActionModal(state.page === "sandbox" ? "sandbox" : "agentic");
          return;
        }
        markStage("tried");
        state.messages.push({
          role: "bot",
          mode: "user_sandbox",
          routeLabel: "沙箱实跑完成 · 消耗您的体验额度（本次约 ¥0.02）",
          text: "已使用您的体验额度在隔离沙箱完成执行并回传结果，空闲实例已自动回收。"
        });
        renderAgentSidebar();
      };
    });

    document.querySelectorAll("[data-agent-back-free]").forEach(function (btn) {
      btn.onclick = function () {
        state.agentMode = "official_free";
        state.messages.push({
          role: "bot",
          mode: "official_free",
          routeLabel: "已切回：七牛官方智能咨询 · 免费消耗官方额度",
          text: "已退出个人沙箱实跑态，继续免费为你解答选型、月费与文档问题。"
        });
        renderAgentSidebar();
      };
    });

    document.querySelectorAll("[data-inline-fill]").forEach(function (btn) {
      btn.onclick = function () {
        const idx = btn.getAttribute("data-inline-fill");
        const input = document.getElementById("ent-inline-input-" + idx);
        if (input) {
          input.value = btn.getAttribute("data-fill-val") || "";
          input.focus();
        }
      };
    });

    document.querySelectorAll("[data-ent-submit]").forEach(function (btn) {
      btn.onclick = function () {
        const idx = btn.getAttribute("data-ent-submit");
        const input = document.getElementById("ent-inline-input-" + idx);
        const val = ((input && input.value) || "").trim();
        markStage("tier1");
        const check = D.validateEnterpriseLead(val, state.opsKv["lead.org_filter"]);
        if (check.valid) {
          state.visitor.enterpriseName = check.normalized;
          state.visitor.enterpriseDomain = check.domain;
          markStage("tier2");
          state.messages.push({
            role: "bot",
            mode: "official_free",
            routeLabel: "二级企业升档成功 · 已同步 CRM 供 FDE 外呼",
            text: "已核验「" + check.normalized + "」（域：" + check.domain + "），当场解锁「" + state.opsKv["lead.trial_tiers"].tier2Label + "」，并将本次试跑场景「" + state.visitor.lastScenario + "」同步至线上 FDE 顾问。"
          });
        } else {
          state.messages.push({
            role: "bot",
            mode: "user_sandbox",
            routeLabel: "lead.org_filter 校验拦截 · 未计入有效企业线索",
            text: check.message
          });
        }
        renderAgentSidebar();
      };
    });

    document.querySelectorAll("[data-wecom-inline]").forEach(function (btn) {
      btn.onclick = function () {
        markStage("wecom");
        state.messages.push({
          role: "bot",
          mode: "official_free",
          routeLabel: "首窗企微建联完成",
          text: "已确认添加七牛企微专属 FDE 顾问，本会话不再重复弹出扫码卡片。"
        });
        renderAgentSidebar();
      };
    });
  }

  /* ==========================================================================
     全站真实划词解释浮条（选 4-80 字弹出「问七牛 Agent」）
     ========================================================================== */
  let pendingSelectionText = "";

  function hideSelectionBar() {
    const bar = document.getElementById("selection-ask-bar");
    if (bar) bar.hidden = true;
    pendingSelectionText = "";
  }

  function handleSelectionCheck() {
    const sel = window.getSelection ? window.getSelection() : null;
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      hideSelectionBar();
      return;
    }
    const text = sel.toString().replace(/\s+/g, " ").trim();
    if (text.length < 4 || text.length > 80) {
      hideSelectionBar();
      return;
    }
    const mainEl = document.getElementById("main-content");
    const anchor = sel.anchorNode;
    if (!mainEl || !anchor || !mainEl.contains(anchor)) {
      hideSelectionBar();
      return;
    }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      hideSelectionBar();
      return;
    }
    const bar = document.getElementById("selection-ask-bar");
    const snip = document.getElementById("selection-snippet");
    if (!bar || !snip) return;

    pendingSelectionText = text;
    snip.textContent = "「" + text + "」";
    bar.hidden = false;

    const barW = Math.min(340, window.innerWidth - 24);
    const top = Math.max(68, Math.min(rect.top - 48, window.innerHeight - 56));
    const left = Math.min(Math.max(12, rect.left + rect.width / 2 - barW / 2), window.innerWidth - barW - 12);
    bar.style.top = top + "px";
    bar.style.left = left + "px";
  }

  /* ==========================================================================
     6 视图交互事件绑定（配合 window.QN_VIEWS 渲染的 DOM 钩子）
     ========================================================================== */
  function bindPageEvents() {
    // 站内卡片与架构入口切换页面
    document.querySelectorAll("#main-content [data-jump-page]").forEach(function (el) {
      el.onclick = function (e) {
        e.preventDefault();
        clearSimTimers();
        state.page = el.getAttribute("data-jump-page");
        state.view = "page";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });

    // 通用扩展复制 / 弹窗 / 呼出牛小七钩子
    document.querySelectorAll("#main-content [data-copy-text]").forEach(function (btn) {
      btn.onclick = function () {
        copyText(btn.getAttribute("data-copy-text") || "", btn);
      };
    });
    document.querySelectorAll("#main-content [data-open-agent]").forEach(function (btn) {
      btn.onclick = function () {
        state.agentOpen = true;
        renderAgentSidebar();
        syncUrl();
      };
    });
    document.querySelectorAll("[data-ma-rt]").forEach(function (btn) {
      btn.onclick = function () {
        state.maRuntime = btn.getAttribute("data-ma-rt");
        render();
      };
    });
    document.querySelectorAll("[data-ma-feat]").forEach(function (btn) {
      btn.onclick = function () {
        state.maFeatureIdx = Number(btn.getAttribute("data-ma-feat") || 0);
        render();
      };
    });
    document.querySelectorAll("[data-skills-toggle]").forEach(function (btn) {
      btn.onclick = function () {
        state.skillsDrawerOpen = !state.skillsDrawerOpen;
        render();
      };
    });
    document.querySelectorAll("[data-skills-mode]").forEach(function (btn) {
      btn.onclick = function () {
        state.skillsMode = btn.getAttribute("data-skills-mode") || "agents";
        render();
      };
    });
    document.querySelectorAll("[data-maas-card-mode]").forEach(function (btn) {
      btn.onclick = function () {
        state.maasCardMode = btn.getAttribute("data-maas-card-mode") || "price";
        render();
      };
    });
    document.querySelectorAll("[data-maas-filter]").forEach(function (btn) {
      btn.onclick = function () {
        state.maasFilter = btn.getAttribute("data-maas-filter") || "all";
        render();
      };
    });
    document.querySelectorAll("[data-maas-pick-cta]").forEach(function (btn) {
      btn.onclick = function () {
        const mKey = btn.getAttribute("data-maas-pick-cta");
        if (mKey && D.MAAS_MODELS[mKey]) state.maasModel = mKey;
        openActionModal("maas");
      };
    });
    document.querySelectorAll("[data-tp-benefit]").forEach(function (btn) {
      btn.onclick = function () {
        state.tpBenefitIdx = Number(btn.getAttribute("data-tp-benefit") || 0);
        render();
      };
    });

    // 1. Agentic Cloud 首屏实跑台
    document.querySelectorAll("[data-agentic-sc]").forEach(function (btn) {
      btn.onclick = function () {
        clearSimTimers();
        state.agenticScenario = btn.getAttribute("data-agentic-sc");
        state.agenticStep = 4;
        render();
      };
    });
    document.querySelectorAll("[data-agentic-mode]").forEach(function (btn) {
      btn.onclick = function () {
        clearSimTimers();
        state.agenticMode = btn.getAttribute("data-agentic-mode");
        render();
      };
    });
    const runAgenticBtn = document.getElementById("run-agentic-sim");
    if (runAgenticBtn) {
      runAgenticBtn.onclick = function () {
        clearSimTimers();
        state.agenticStep = 1;
        state.visitor.lastScenario = D.AGENTIC_SCENARIOS[state.agenticScenario].tab;
        markStage("tried");
        render();
        state.agenticTimer = setInterval(function () {
          state.agenticStep += 1;
          render();
          if (state.agenticStep >= 4) {
            clearInterval(state.agenticTimer);
            state.agenticTimer = null;
          }
        }, 380);
      };
    }
    const copyAgenticCli = document.getElementById("copy-agentic-cli");
    if (copyAgenticCli) {
      copyAgenticCli.onclick = function () {
        copyText(D.AGENTIC_SCENARIOS[state.agenticScenario].cli, copyAgenticCli);
      };
    }
    const copyAgenticSkill = document.getElementById("copy-agentic-skill");
    if (copyAgenticSkill) {
      copyAgenticSkill.onclick = function () {
        copyText(D.AGENTIC_SCENARIOS[state.agenticScenario].skillCmd, copyAgenticSkill);
      };
    }
    const heroAgenticCta = document.getElementById("hero-agentic-cta");
    if (heroAgenticCta) heroAgenticCta.onclick = function () { openActionModal("agentic"); };
    const sideAgenticCta = document.getElementById("side-agentic-cta");
    if (sideAgenticCta) sideAgenticCta.onclick = function () { openActionModal("agentic"); };

    // 2. Agent 沙箱页
    document.querySelectorAll("[data-sb-sc]").forEach(function (btn) {
      btn.onclick = function () {
        clearSimTimers();
        state.sandboxScenario = btn.getAttribute("data-sb-sc");
        state.sandboxStep = 4;
        render();
      };
    });
    document.querySelectorAll("[data-sb-mode]").forEach(function (btn) {
      btn.onclick = function () {
        clearSimTimers();
        state.sandboxMode = btn.getAttribute("data-sb-mode");
        render();
      };
    });
    document.querySelectorAll("[data-sb-sdk]").forEach(function (btn) {
      btn.onclick = function () {
        state.sandboxSdk = btn.getAttribute("data-sb-sdk");
        render();
      };
    });
    const runSandboxBtn = document.getElementById("run-sandbox-sim");
    if (runSandboxBtn) {
      runSandboxBtn.onclick = function () {
        clearSimTimers();
        state.sandboxStep = 1;
        state.visitor.lastScenario = D.SANDBOX_SCENARIOS[state.sandboxScenario].tab;
        markStage("tried");
        render();
        state.sandboxTimer = setInterval(function () {
          state.sandboxStep += 1;
          render();
          if (state.sandboxStep >= 4) {
            clearInterval(state.sandboxTimer);
            state.sandboxTimer = null;
          }
        }, 380);
      };
    }
    const copySandboxSdk = document.getElementById("copy-sandbox-sdk");
    if (copySandboxSdk) {
      copySandboxSdk.onclick = function () {
        copyText(D.SANDBOX_SDKS[state.sandboxSdk].code, copySandboxSdk);
      };
    }
    const copySandboxSkill = document.getElementById("copy-sandbox-skill");
    if (copySandboxSkill) {
      copySandboxSkill.onclick = function () {
        copyText("npx skills add qiniu/skills --skill qiniu-sandbox", copySandboxSkill);
      };
    }
    const heroSandboxCta = document.getElementById("hero-sandbox-cta");
    if (heroSandboxCta) heroSandboxCta.onclick = function () { openActionModal("sandbox"); };
    const sideSandboxCta = document.getElementById("side-sandbox-cta");
    if (sideSandboxCta) sideSandboxCta.onclick = function () { openActionModal("sandbox"); };

    // 3. Managed Agents 页
    document.querySelectorAll("[data-agent-tpl]").forEach(function (btn) {
      btn.onclick = function () {
        clearSimTimers();
        state.agentTemplate = btn.getAttribute("data-agent-tpl");
        state.agentStep = 4;
        render();
      };
    });
    document.querySelectorAll("[data-agent-mode]").forEach(function (btn) {
      btn.onclick = function () {
        clearSimTimers();
        state.agentViewMode = btn.getAttribute("data-agent-mode");
        render();
      };
    });
    const runAgentBtn = document.getElementById("run-agent-sim");
    if (runAgentBtn) {
      runAgentBtn.onclick = function () {
        clearSimTimers();
        state.agentStep = 1;
        state.visitor.lastScenario = D.AGENT_TEMPLATES[state.agentTemplate].tab;
        markStage("tried");
        render();
        state.agentTimer = setInterval(function () {
          state.agentStep += 1;
          render();
          if (state.agentStep >= 4) {
            clearInterval(state.agentTimer);
            state.agentTimer = null;
          }
        }, 380);
      };
    }
    const copyAgentBtn = document.getElementById("copy-agent-cli");
    if (copyAgentBtn) {
      copyAgentBtn.onclick = function () {
        copyText(D.AGENT_TEMPLATES[state.agentTemplate].cli, copyAgentBtn);
      };
    }
    const copyMaSkill = document.getElementById("copy-ma-skill");
    if (copyMaSkill) {
      copyMaSkill.onclick = function () {
        copyText("npx skills add qiniu/skills --skill managed-agents", copyMaSkill);
      };
    }
    const heroAgentCta = document.getElementById("hero-agent-cta");
    if (heroAgentCta) heroAgentCta.onclick = function () { openActionModal("agent"); };
    const sideAgentCta = document.getElementById("side-agent-cta");
    if (sideAgentCta) sideAgentCta.onclick = function () { openActionModal("agent"); };

    // 4. 企业级 MaaS 页
    document.querySelectorAll("[data-maas-model]").forEach(function (btn) {
      btn.onclick = function () {
        clearSimTimers();
        state.maasModel = btn.getAttribute("data-maas-model");
        render();
      };
    });
    document.querySelectorAll("[data-maas-mode]").forEach(function (btn) {
      btn.onclick = function () {
        clearSimTimers();
        state.maasMode = btn.getAttribute("data-maas-mode");
        render();
      };
    });
    document.querySelectorAll("[data-maas-lang]").forEach(function (btn) {
      btn.onclick = function () {
        state.maasLang = btn.getAttribute("data-maas-lang");
        render();
      };
    });
    const runMaasBtn = document.getElementById("run-maas-sim");
    if (runMaasBtn) {
      runMaasBtn.onclick = function () {
        clearSimTimers();
        state.visitor.lastScenario = "企业级 MaaS · " + D.MAAS_MODELS[state.maasModel].id;
        markStage("tried");
        const box = document.getElementById("maas-reply-box");
        if (!box) return;
        const full = D.MAAS_MODELS[state.maasModel].reply;
        let idx = 12;
        box.textContent = full.slice(0, idx);
        state.maasTimer = setInterval(function () {
          idx += 18;
          box.textContent = full.slice(0, idx);
          if (idx >= full.length) {
            clearInterval(state.maasTimer);
            state.maasTimer = null;
          }
        }, 42);
      };
    }
    const copyMaasBtn = document.getElementById("copy-maas-code");
    if (copyMaasBtn) {
      copyMaasBtn.onclick = function () {
        copyText(getMaasCode(D.MAAS_MODELS[state.maasModel].id, state.maasLang), copyMaasBtn);
      };
    }
    const heroMaasCta = document.getElementById("hero-maas-cta");
    if (heroMaasCta) heroMaasCta.onclick = function () { openActionModal("maas"); };
    const sideMaasCta = document.getElementById("side-maas-cta");
    if (sideMaasCta) sideMaasCta.onclick = function () { openActionModal("maas"); };

    // 5. AI 编程与 Token Plan 页
    document.querySelectorAll("[data-coding-tool]").forEach(function (btn) {
      btn.onclick = function () {
        state.codingTool = btn.getAttribute("data-coding-tool");
        render();
      };
    });
    document.querySelectorAll("[data-coding-task]").forEach(function (btn) {
      btn.onclick = function () {
        state.codingTask = btn.getAttribute("data-coding-task");
        render();
      };
    });
    const copyCodingBtn = document.getElementById("copy-coding-cfg");
    if (copyCodingBtn) {
      copyCodingBtn.onclick = function () {
        const t = D.CODING_TOOLS[state.codingTool];
        const model = state.codingTask === "arch" ? t.archModel : t.fastModel;
        copyText(t.renderConfig(model), copyCodingBtn);
      };
    }
    document.querySelectorAll("[data-price-group]").forEach(function (btn) {
      btn.onclick = function () {
        state.pricingGroup = btn.getAttribute("data-price-group");
        render();
      };
    });
    document.querySelectorAll("[data-price-cycle]").forEach(function (btn) {
      btn.onclick = function () {
        state.pricingCycle = btn.getAttribute("data-price-cycle");
        render();
      };
    });
    document.querySelectorAll("[data-pick-plan]").forEach(function (btn) {
      btn.onclick = function () {
        openActionModal("coding", btn.getAttribute("data-pick-plan"));
      };
    });
    const heroCodingSummary = document.getElementById("hero-coding-summary");
    if (heroCodingSummary) {
      heroCodingSummary.onclick = function () {
        openActionModal("coding", "个人入门（首月 ¥79 原型口径）");
      };
    }

    // 6. 方案与灰度看板 (?view=compare) 规则一键核验跳转
    document.querySelectorAll("[data-ms3-idx]").forEach(function (btn) {
      btn.onclick = function () {
        const row = D.MS3_DIRECTIVES[Number(btn.getAttribute("data-ms3-idx"))];
        if (!row || !row.action) return;
        const act = row.action;
        if (act.type === "page") {
          clearSimTimers();
          state.page = act.page;
          state.view = "page";
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (act.type === "highlight-promo") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          const promo = document.querySelector("#siteHeader .is-promo");
          if (promo) promo.focus();
        } else if (act.type === "open-agent-sandbox") {
          state.agentOpen = true;
          sendAgentMessage("在沙箱跑 Python 清洗日志", false);
          syncUrl();
        } else if (act.type === "open-ops-debug") {
          state.agentOpen = true;
          state.opsDebugOpen = true;
          renderAgentSidebar();
          syncUrl();
        } else if (act.type === "open-modal") {
          openActionModal(act.kind || "agentic");
        }
      };
    });
  }

  /* ==========================================================================
     主视图渲染调度：完全委托给 window.QN_VIEWS 6 大模块
     ========================================================================== */
  function buildViewCtx() {
    const ui = getUI();
    return {
      D: D,
      state: state,
      ui: window.QN_UI || ui,
      escapeHtml: ui.escapeHtml,
      highlightCode: ui.highlightCode
    };
  }

  function render() {
    document.body.classList.toggle("is-embed", state.embed);
    const meta = D.PAGE_META[state.page] || D.PAGE_META["agentic-cloud"];
    document.title = (state.view === "compare" ? "方案与灰度看板 · " : "") + meta.title;

    const main = document.getElementById("main-content");
    const V = getViews();
    const ctx = buildViewCtx();

    if (main) {
      let html = "";
      if (state.view === "compare" && typeof V.renderCompareView === "function") {
        html = V.renderCompareView(ctx);
      } else if (state.page === "sandbox" && typeof V.renderSandbox === "function") {
        html = V.renderSandbox(ctx);
      } else if (state.page === "managed-agents" && typeof V.renderManagedAgents === "function") {
        html = V.renderManagedAgents(ctx);
      } else if (state.page === "maas-api" && typeof V.renderMaasApi === "function") {
        html = V.renderMaasApi(ctx);
      } else if (state.page === "ai-coding" && typeof V.renderAiCoding === "function") {
        html = V.renderAiCoding(ctx);
      } else if (typeof V.renderAgenticCloud === "function") {
        html = V.renderAgenticCloud(ctx);
      }
      main.innerHTML = html;
    }

    // 同步 44px 吸顶产品二级导航条 (#demo-dock) 激活态
    document.querySelectorAll("#demo-dock [data-page]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(state.view === "page" && btn.getAttribute("data-page") === state.page));
    });
    const cmpBtn = document.getElementById("toggle-compare-btn");
    if (cmpBtn) cmpBtn.setAttribute("aria-pressed", String(state.view === "compare"));
    const cleanBtn = document.getElementById("toggle-clean-btn");
    if (cleanBtn) cleanBtn.setAttribute("aria-pressed", String(state.embed));

    bindPageEvents();
    renderAgentSidebar();
    syncUrl();
  }

  /* ==========================================================================
     全局导航、吸顶二级条、侧栏、#3609 KV 抽屉、划词与键盘快捷键绑定
     ========================================================================== */
  function bindGlobalEvents() {
    document.querySelectorAll("#siteHeader [data-jump-page]").forEach(function (link) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        clearSimTimers();
        state.page = link.getAttribute("data-jump-page");
        state.view = "page";
        const drawer = document.getElementById("mobile-drawer");
        const menuBtn = document.getElementById("mobile-menu-btn");
        if (drawer) drawer.classList.remove("is-open");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    document.querySelectorAll("#demo-dock [data-page]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        clearSimTimers();
        state.page = btn.getAttribute("data-page");
        state.view = "page";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    const compareBtn = document.getElementById("toggle-compare-btn");
    if (compareBtn) {
      compareBtn.addEventListener("click", function () {
        clearSimTimers();
        state.view = state.view === "compare" ? "page" : "compare";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    const cleanBtn = document.getElementById("toggle-clean-btn");
    if (cleanBtn) {
      cleanBtn.addEventListener("click", function () {
        state.embed = !state.embed;
        render();
      });
    }

    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener("click", function () {
        const drawer = document.getElementById("mobile-drawer");
        if (!drawer) return;
        const open = !drawer.classList.contains("is-open");
        drawer.classList.toggle("is-open", open);
        mobileMenuBtn.setAttribute("aria-expanded", String(open));
      });
    }

    // 右侧停靠式 AI 侧边栏开关
    const collapseBtn = document.getElementById("agent-collapse-btn");
    if (collapseBtn) {
      collapseBtn.addEventListener("click", function () {
        state.agentOpen = false;
        renderAgentSidebar();
        syncUrl();
      });
    }
    const reopenBtn = document.getElementById("agent-reopen-btn");
    if (reopenBtn) {
      reopenBtn.addEventListener("click", function () {
        state.agentOpen = true;
        renderAgentSidebar();
        syncUrl();
      });
    }
    const dockWecomBtn = document.getElementById("float-dock-wecom");
    if (dockWecomBtn) {
      dockWecomBtn.addEventListener("click", function () {
        const kindMap = { "agentic-cloud": "agentic", "managed-agents": "agent", "sandbox": "sandbox", "maas-api": "maas", "ai-coding": "coding" };
        openActionModal(kindMap[state.page] || "agentic");
      });
    }

    // 顶部双态额度条点击切换模式
    const quotaBar = document.getElementById("agent-quota-bar");
    if (quotaBar) {
      quotaBar.addEventListener("click", function () {
        state.agentMode = state.agentMode === "official_free" ? "user_sandbox" : "official_free";
        state.messages.push({
          role: "bot",
          mode: state.agentMode,
          routeLabel: state.agentMode === "user_sandbox"
            ? "手动预览：Agent 沙箱实跑态（消耗您的体验额度 / API Key）"
            : "手动切换：七牛官方智能咨询（免费消耗官方额度）",
          text: state.agentMode === "user_sandbox"
            ? "当前处于用户沙箱实跑态，执行代码、网页抓取或查账号余量前会明确展示 Key 归属确认。"
            : "当前处于免费官方咨询态，选型、算账与页面划词解释均不消耗您的个人额度。"
        });
        renderAgentSidebar();
      });
    }

    // 侧栏素色极简快捷引导行
    document.querySelectorAll("[data-agent-quick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        sendAgentMessage(btn.getAttribute("data-agent-quick"), false);
      });
    });

    const composerForm = document.getElementById("agent-composer-form");
    if (composerForm) {
      composerForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const input = document.getElementById("agent-input");
        if (!input) return;
        const val = input.value.trim();
        if (!val) return;
        input.value = "";
        sendAgentMessage(val, false);
      });
    }

    const proactiveCloseBtn = document.getElementById("proactive-close-btn");
    if (proactiveCloseBtn) {
      proactiveCloseBtn.addEventListener("click", function () {
        state.proactiveBubble = null;
        renderAgentSidebar();
      });
    }

    // 底部 34px #3609 免发版运营 KV 预览抽屉
    const opsToggle = document.getElementById("ops-debug-toggle");
    if (opsToggle) {
      opsToggle.addEventListener("click", function () {
        state.opsDebugOpen = !state.opsDebugOpen;
        renderOpsPreview();
      });
    }
    const kvStaySec = document.getElementById("kv-stay-sec");
    if (kvStaySec) {
      kvStaySec.addEventListener("input", function () {
        const n = Math.max(5, Math.min(60, Number(this.value) || 15));
        state.opsKv["lead.pricing_stay"].staySec = n;
      });
    }
    const kvTier2Copy = document.getElementById("kv-tier2-copy");
    if (kvTier2Copy) {
      kvTier2Copy.addEventListener("input", function () {
        const txt = this.value.trim();
        if (txt) state.opsKv["lead.trial_tiers"].tier2Label = txt;
      });
    }
    const copyPreviewBtn = document.getElementById("copy-preview-link-btn");
    if (copyPreviewBtn) {
      copyPreviewBtn.addEventListener("click", function () {
        copyText(buildPreviewUrl(), this);
      });
    }
    const simPricing = document.getElementById("sim-hook-pricing");
    if (simPricing) {
      simPricing.addEventListener("click", function () {
        triggerOpsHookSim("pricing_dwell");
      });
    }
    const simEnterprise = document.getElementById("sim-hook-enterprise");
    if (simEnterprise) {
      simEnterprise.addEventListener("click", function () {
        triggerOpsHookSim("post_try_enterprise");
      });
    }
    const simWecom = document.getElementById("sim-hook-wecom");
    if (simWecom) {
      simWecom.addEventListener("click", function () {
        triggerOpsHookSim("post_cost_wecom");
      });
    }
    const opsResetBtn = document.getElementById("ops-reset-btn");
    if (opsResetBtn) {
      opsResetBtn.addEventListener("click", function () {
        state.opsKv = cloneOpsKv();
        state.visitor = {
          stages: { pricingStay: false, tried: false, tier1: false, tier2: false, wecom: false },
          proactiveShownCount: 0,
          enterpriseName: "",
          enterpriseDomain: "",
          lastScenario: "竞品文档 X-Fetch 抓取与比对"
        };
        state.proactiveBubble = null;
        if (kvStaySec) kvStaySec.value = String(state.opsKv["lead.pricing_stay"].staySec);
        if (kvTier2Copy) kvTier2Copy.value = state.opsKv["lead.trial_tiers"].tier2Label;
        renderAgentSidebar();
      });
    }

    // 页面划词 4-80 字监听（同步+防抖兼顾真实拖拽与程序触发）
    document.addEventListener("mouseup", function (e) {
      const bar = document.getElementById("selection-ask-bar");
      if (bar && bar.contains(e.target)) return;
      handleSelectionCheck();
      setTimeout(handleSelectionCheck, 15);
    });
    document.addEventListener("keyup", function (e) {
      if (e.key === "Shift" || e.key.indexOf("Arrow") === 0) {
        setTimeout(handleSelectionCheck, 15);
      }
    });
    const selAskBtn = document.getElementById("selection-ask-btn");
    if (selAskBtn) {
      selAskBtn.addEventListener("click", function () {
        const txt = pendingSelectionText;
        hideSelectionBar();
        if (window.getSelection) window.getSelection().removeAllRanges();
        if (txt) sendAgentMessage(txt, true);
      });
    }

    // 弹窗关闭与 Esc 快捷键（关闭弹窗 / #3609 抽屉 / 移动导航抽屉 / 划词条）
    const modalCloseBtn = document.getElementById("modal-close-btn");
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeActionModal);
    const modalBackdrop = document.getElementById("action-modal-backdrop");
    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", function (e) {
        if (e.target.id === "action-modal-backdrop") closeActionModal();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        const modalWasOpen = Boolean(modalBackdrop && !modalBackdrop.hidden);
        const opsWasOpen = state.opsDebugOpen;
        const drawer = document.getElementById("mobile-drawer");
        const drawerWasOpen = Boolean(drawer && drawer.classList.contains("is-open"));
        const selBar = document.getElementById("selection-ask-bar");
        const selWasOpen = Boolean(selBar && !selBar.hidden);

        closeActionModal();
        hideSelectionBar();
        if (opsWasOpen) {
          state.opsDebugOpen = false;
          renderOpsPreview();
        }
        if (drawerWasOpen && drawer) {
          drawer.classList.remove("is-open");
          if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "false");
        }
        if (!modalWasOpen && !opsWasOpen && !drawerWasOpen && !selWasOpen && state.embed) {
          state.embed = false;
          render();
        }
      }
    });

    window.addEventListener("scroll", function () {
      const hdr = document.getElementById("siteHeader");
      if (hdr) hdr.classList.toggle("is-scrolled", window.scrollY > 8);
      hideSelectionBar();
    }, { passive: true });
  }

  readUrlParams();
  bindGlobalEvents();
  render();
})();
