/* ==========================================================================
   七牛云 Agentic Cloud · 模型 API、Token Plan 与灰度看板 (views-growth.js)
   Mengjia V4 + tokenplan-v4 (#3621) · 6 款合规编程工具（零受限海外工具名）
   ========================================================================== */
(function () {
  function getUI() { return window.QN_UI || {}; }
  function escapeHtml(s) {
    return typeof getUI().escapeHtml === "function"
      ? getUI().escapeHtml(s)
      : String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getMaasCode(modelId, lang) {
    if (lang === "node") {
      return `import OpenAI from "openai";\n\nconst client = new OpenAI({\n  baseURL: "https://api.qnaigc.com/v1",\n  apiKey: process.env.QINIU_API_KEY\n});\n\nconst res = await client.chat.completions.create({\n  model: "${modelId}",\n  messages: [{ role: "user", content: "定位过去 10 分钟 502 根因" }]\n});\nconsole.log(res.choices[0].message.content);`;
    }
    if (lang === "curl") {
      return `curl https://api.qnaigc.com/v1/chat/completions \\\n  -H "Authorization: Bearer $QINIU_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "model": "${modelId}",\n    "messages": [{"role": "user", "content": "定位过去 10 分钟 502 根因"}]\n  }'`;
    }
    return `from openai import OpenAI\n\nclient = OpenAI(\n    base_url="https://api.qnaigc.com/v1",\n    api_key="sk-qn-你的API-Key"\n)\n\nresp = client.chat.completions.create(\n    model="${modelId}",\n    messages=[{"role": "user", "content": "定位过去 10 分钟 502 根因"}]\n)\nprint(resp.choices[0].message.content)`;
  }

  function renderCodeLines(raw, matchStr) {
    const lines = String(raw || "").split("\n");
    const hi = lines.findIndex(function (l) { return matchStr && l.indexOf(matchStr) !== -1; });
    return lines.map(function (line, i) {
      return `<span class="src-line${i === hi ? " selected" : ""}">${escapeHtml(line)}</span>`;
    }).join("");
  }

  function svgIcon(pathD, w) {
    const size = w || 24;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${pathD}</svg>`;
  }

  window.QN_VIEWS = window.QN_VIEWS || {};
  window.QN_VIEWS.getMaasCode = getMaasCode;

  /* ==========================================================================
     页面 4：?page=maas-api（企业级 MaaS 大模型统一网关）
     ========================================================================== */
  const MODEL_META = {
    deepseek: { avatar: "DS", cat: ["all", "coding", "fast"], tag: "高性价比", shortUse: "代码生成、日志排查与高频推理。" },
    glm:      { avatar: "GL", cat: ["all", "coding"],         tag: "256K 编排", shortUse: "中文长文档审阅与多步工具调用。" },
    kimi:     { avatar: "KM", cat: ["all", "coding"],         tag: "深度重构", shortUse: "跨文件代码重构与长上下文问答。" },
    minimax:  { avatar: "MM", cat: ["all", "fast"],           tag: "1M 多模态", shortUse: "百万上下文理解与长周期智能体。" },
    qwen:     { avatar: "QW", cat: ["all", "coding", "fast"], tag: "工程编码", shortUse: "强类型代码生成与结构化输出。" },
    doubao:   { avatar: "DB", cat: ["all", "fast"],           tag: "高吞吐",   shortUse: "高频客服问答与企业知识库检索。" },
    step:     { avatar: "ST", cat: ["all"],                   tag: "视频理解", shortUse: "图文视频多模态分析与故障定位。" }
  };

  window.QN_VIEWS.renderMaasApi = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const m = D.MAAS_MODELS[state.maasModel];
    const cardMode = state.maasCardMode || "price";
    const filter = state.maasFilter || "all";

    const filteredKeys = Object.keys(D.MAAS_MODELS).filter(function (k) {
      const ext = MODEL_META[k] || { cat: ["all"] };
      return filter === "all" || ext.cat.indexOf(filter) !== -1;
    });

    const cardsHtml = filteredKeys.map(function (k) {
      const row = D.MAAS_MODELS[k];
      const ext = MODEL_META[k] || { avatar: "AI", tag: "满血版", shortUse: row.useCase };
      const selected = state.maasModel === k;
      const midHtml = cardMode === "price"
        ? `
          <div class="maas-metrics">
            <div><div class="maas-m-val">${escapeHtml(row.context)}</div><div class="maas-m-lbl">上下文</div></div>
            <div><div class="maas-m-val is-blue">¥${row.priceIn}</div><div class="maas-m-lbl">输入/百万</div></div>
            <div><div class="maas-m-val">¥${row.priceOut}</div><div class="maas-m-lbl">输出/百万</div></div>
          </div>`
        : `<p class="maas-desc">${escapeHtml(ext.shortUse)}</p>`;

      return `
        <article class="maas-card ${selected ? "is-selected" : ""}">
          <div class="maas-card-head">
            <div class="maas-card-title">
              <span class="maas-avatar">${ext.avatar}</span>
              <h3>${escapeHtml(row.tab)}</h3>
            </div>
            <span class="maas-pill-tag">${escapeHtml(ext.tag)}</span>
          </div>
          <div class="maas-model-id">${escapeHtml(row.id)} · ${escapeHtml(row.ttft)} · ${escapeHtml(row.tps)}</div>
          ${midHtml}
          <div class="maas-card-foot">
            <button type="button" class="ma-link" data-maas-model="${k}">在线实测</button>
            <button type="button" class="ma-link" data-maas-pick-cta="${k}">领 Key →</button>
          </div>
        </article>`;
    }).join("");

    return `
      <section class="ma-hero">
        <div class="ma-w ma-intro">
          <div class="ma-hero-copy">
            <div class="ma-kicker">${svgIcon('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/>')}企业级 MaaS</div>
            <h1 class="hero-h1">一个接口调通<br><em>七大国产旗舰模型</em></h1>
            <p>完全兼容 OpenAI 协议，先测延迟，再领 300 万或 1,200 万包。</p>
            <div class="ma-actions">
              <button type="button" class="ma-btn" id="hero-maas-cta">领免费 API Key →</button>
              <a class="ma-btn alt" href="#quickstart">浏览模型与定价</a>
            </div>
            <div class="ma-note">统一入口 https://api.qnaigc.com/v1，三行代码平滑迁移。</div>
          </div>

          <div class="ma-screen cr" aria-label="模型实时输出试测">
            <div class="ma-head">
              <div class="ma-tool">
                ${svgIcon('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', 20)}
                <strong>${escapeHtml(m.tab)} · ${escapeHtml(m.id)}</strong>
              </div>
              <button type="button" class="ma-link" id="run-maas-sim">▷ 重新生成</button>
            </div>
            <div class="cr-scene-pills" role="tablist" aria-label="快速切换模型">
              ${Object.keys(D.MAAS_MODELS).slice(0, 5).map(function (k) {
                return `<button type="button" role="tab" class="cr-scene-pill" data-maas-model="${k}" aria-selected="${state.maasModel === k}">${escapeHtml(D.MAAS_MODELS[k].tab)}</button>`;
              }).join("")}
            </div>
            <div class="cr-body" style="min-height:218px;">
              <dl class="cr-dl">
                <dt>首字延迟</dt><dd>${escapeHtml(m.ttft)} · ${escapeHtml(m.tps)}</dd>
                <dt>公开单价</dt><dd>输入 ¥${m.priceIn} / 输出 ¥${m.priceOut}（每百万）</dd>
              </dl>
              <div class="cr-paper">
                <b>实测回复预览</b>
                <span id="maas-reply-box">${escapeHtml(m.reply)}</span>
              </div>
            </div>
            <div class="cr-foot">
              <span class="ma-note cr-jump">企业域核验领 1,200 万包</span>
              <button type="button" class="cr-next" id="side-maas-cta">携带此模型建 Key →</button>
            </div>
          </div>
        </div>
      </section>

      <nav class="ma-local" aria-label="模型网关导航">
        <div class="ma-w">
          <strong>企业级 MaaS</strong>
          <div class="ma-local-links">
            <a href="#quickstart" class="current">模型列表</a>
            <a href="#migrate">三行迁移</a>
            <a href="#benefits">企业保障</a>
            <a href="#faq">常见问题</a>
          </div>
          <a class="ma-link" href="https://portal.qiniu.com/ai-inference/api-key" target="_blank" rel="noopener">创建 Key →</a>
        </div>
      </nav>

      <section class="ma-sec ma-w" id="quickstart">
        <h2>国产主力模型列表</h2>
        <p class="ma-sec-lead">先免登录测延迟与效果，选中后一步带入控制台建 Key。</p>
        <div class="maas-toolbar">
          <div class="maas-seg" role="tablist" aria-label="模型分类">
            <button type="button" role="tab" data-maas-filter="all" aria-selected="${filter === "all"}">全部 (7)</button>
            <button type="button" role="tab" data-maas-filter="coding" aria-selected="${filter === "coding"}">编程与 Agent</button>
            <button type="button" role="tab" data-maas-filter="fast" aria-selected="${filter === "fast"}">高速低成本</button>
          </div>
          <div class="maas-seg" role="tablist" aria-label="卡片视图">
            <button type="button" role="tab" data-maas-card-mode="price" aria-selected="${cardMode === "price"}">看价格</button>
            <button type="button" role="tab" data-maas-card-mode="intro" aria-selected="${cardMode === "intro"}">看场景</button>
          </div>
        </div>
        <div class="maas-grid">${cardsHtml}</div>
      </section>

      <section class="ma-sec ma-bg" id="migrate">
        <div class="ma-w engine">
          <div>
            <h2>三行代码平滑迁移</h2>
            <p>保留现有 OpenAI SDK，仅替换 base_url 与 API Key 即可切流。</p>
            <div class="ma-tabs" role="tablist" aria-label="切换语言">
              <button type="button" role="tab" data-maas-lang="python" aria-selected="${state.maasLang === "python"}">Python</button>
              <button type="button" role="tab" data-maas-lang="node" aria-selected="${state.maasLang === "node"}">Node.js</button>
              <button type="button" role="tab" data-maas-lang="curl" aria-selected="${state.maasLang === "curl"}">cURL</button>
            </div>
            <div class="engine-info"><p>当前示例已同步绑定 ${escapeHtml(m.id)}，切换上方模型实时更新。</p></div>
            <button type="button" class="ma-link" data-maas-pick-cta="${escapeHtml(state.maasModel)}">领免费额度跑通调用 →</button>
          </div>
          <div class="src">
            <div class="ma-between">
              <span><b>POST</b> /v1/chat/completions</span>
              <button type="button" id="copy-maas-code">复制代码</button>
            </div>
            <pre>${renderCodeLines(getMaasCode(m.id, state.maasLang), "api.qnaigc.com")}</pre>
            <div class="srcnote">
              <span>兼容标准 OpenAI 协议与流式 SSE</span>
              <a href="https://www.qiniu.com/ai/models" target="_blank" rel="noopener">模型广场 ↗</a>
            </div>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-w" id="benefits">
        <h2>企业级保障</h2>
        <div class="ma-cols">
          <article>
            ${svgIcon('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', 36)}
            <h3>99.9% 高可用</h3>
            <p>多节点动态负载均衡，单厂商波动时毫秒切流。</p>
          </article>
          <article>
            ${svgIcon('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', 36)}
            <h3>零数据留存</h3>
            <p>企业调用内容绝不用于训练，支持子账号审计。</p>
          </article>
          <article>
            ${svgIcon('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', 36)}
            <h3>零重构迁移</h3>
            <p>仅改入口地址与密钥，现有业务代码无需重写。</p>
          </article>
          <article>
            ${svgIcon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>', 36)}
            <h3>对公专票支持</h3>
            <p>企业核验领 1,200 万包，享专票与 FDE 顾问。</p>
          </article>
        </div>
      </section>

      <section class="ma-sec ma-w questions" id="faq">
        <div>
          <h2>常见问题</h2>
          <button type="button" class="ma-link" data-open-agent="1">问智能助手 →</button>
        </div>
        <div>
          <details open><summary>先领 Key 还是先买套餐？</summary><p>先免登录试跑，注册即领 300 万首单包建 Key 跑通，按需再升级企业包或资源包。</p></details>
          <details><summary>企业 1,200 万免费体验包怎么领？</summary><p>点击领 Key 后填写公司企业邮箱或官网域名，系统核验后当场解锁并同步 FDE 顾问。</p></details>
          <details><summary>是否支持多模型按月统一开票？</summary><p>支持。全部模型消耗汇总到七牛统一账单中心，支持对公付款与增值税专票。</p></details>
        </div>
      </section>

      <section class="ma-end">
        <div class="ma-w">
          <h2>开始调用七牛企业级 MaaS</h2>
          <p>注册领 300 万首单包，企业域解锁 1,200 万免费体验包。</p>
          <div class="ma-actions">
            <button type="button" class="ma-btn" data-maas-pick-cta="${escapeHtml(state.maasModel)}">立即领取 API Key →</button>
            <a class="ma-btn alt" href="https://www.qiniu.com/ai/models" target="_blank" rel="noopener">查看模型广场</a>
          </div>
        </div>
      </section>`;
  };

  /* ==========================================================================
     页面 5：?page=ai-coding（Token Plan · 复刻 Mengjia tokenplan-v4 + 6 合规工具）
     ========================================================================== */
  const TP_SCENES = [
    {
      key: "roocline",
      title: "AI 编程插件（Roo Code / Cline / Kilo）",
      desc: "VS Code 填入官方网关与专用 Key，随时切换国产旗舰模型。",
      toolKey: "roocline"
    },
    {
      key: "opencode",
      title: "终端开发助手（OpenCode / Aider）",
      desc: "终端导出两行环境变量，长会话自动命中提示缓存更省额度。",
      toolKey: "opencode"
    },
    {
      key: "goose",
      title: "自动化研发代理（Goose）",
      desc: "配置 OpenAI 兼容协议，18:00 至次日 08:00 自动享 ×0.3 倍率。",
      toolKey: "goose"
    }
  ];

  const COMPLIANT_TOOL_PILLS = [
    { name: "Roo Code", toolKey: "roocline" },
    { name: "Cline", toolKey: "roocline" },
    { name: "Kilo", toolKey: "roocline" },
    { name: "OpenCode CLI", toolKey: "opencode" },
    { name: "Aider CLI", toolKey: "opencode" },
    { name: "Goose", toolKey: "goose" }
  ];

  const PLAN_TONES = ["tone-slate", "tone-blue", "tone-indigo"];

  window.QN_VIEWS.renderAiCoding = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const tool = D.CODING_TOOLS[state.codingTool] || D.CODING_TOOLS.roocline;
    const model = state.codingTask === "arch" ? tool.archModel : tool.fastModel;
    const cfgText = tool.renderConfig(model);
    const group = D.PRICING_DATA[state.pricingGroup];

    const plansHtml = group.plans.map(function (p, idx) {
      const tone = PLAN_TONES[idx % PLAN_TONES.length];
      return `
        <article class="tp-plan-card ${p.featured ? "is-featured" : ""}">
          <div class="tp-texture ${tone}" aria-hidden="true">
            <svg viewBox="0 0 360 82" preserveAspectRatio="none"><circle cx="315" cy="14" r="68" fill="none" stroke="rgba(24,85,244,0.14)" stroke-width="18"/></svg>
          </div>
          <div class="tp-plan-body">
            <div class="tp-plan-head">
              <h3>${escapeHtml(p.name.replace("（原型口径待业务核定）", ""))}</h3>
              ${p.featured ? '<span class="tp-plan-badge">推荐</span>' : ""}
            </div>
            <p class="tp-plan-fit">${escapeHtml(p.fit)}</p>
            <div class="tp-price-row">
              <span class="tp-price-val">${escapeHtml(p.prices[state.pricingCycle])}</span>
              <span class="tp-price-unit">${escapeHtml(p.unit[state.pricingCycle])}</span>
            </div>
            <p class="tp-plan-renew">${escapeHtml(p.renew[state.pricingCycle])}</p>
            <button type="button" class="tp-plan-cta" data-pick-plan="${escapeHtml(p.name)}">选择此方案 →</button>
            <ul class="tp-perks">
              ${p.specs.slice(0, 3).map(function (s) { return `<li>${escapeHtml(s)}</li>`; }).join("")}
            </ul>
          </div>
        </article>`;
    }).join("");

    return `
      <section class="tp-hero">
        <svg class="tp-wave" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 290 Q 320 180 620 265 T 1200 180 L1200 420 L0 420 Z" fill="rgba(21,112,239,0.06)"/>
          <path d="M0 340 Q 420 245 780 310 T 1200 240 L1200 420 L0 420 Z" fill="rgba(24,85,244,0.05)"/>
        </svg>
        <div class="tp-hero-inner">
          <a class="tp-offer" href="#night">☾ 指定模型包年叠加闲时，低至 1.2 折 →</a>
          <h1 class="hero-h1">Token <span>Plan</span></h1>
          <div class="tp-hero-sub">一个套餐，接入多款国产编程大模型</div>
          <p>个人起步首月 ¥79，一套专用 Key 适配 6 款合规编程工具。</p>
          <div class="ma-actions">
            <a class="ma-btn" href="#pricing">查看套餐 ↓</a>
            <button type="button" class="ma-btn alt" id="hero-coding-summary">核对企业定制</button>
          </div>
          <div class="tp-logos" aria-label="支持的主力模型">
            <span><i class="tp-logo-mark">DS</i>DeepSeek</span>
            <span><i class="tp-logo-mark">KM</i>Kimi</span>
            <span><i class="tp-logo-mark">GL</i>GLM</span>
            <span><i class="tp-logo-mark">MM</i>MiniMax</span>
            <span><i class="tp-logo-mark">QW</i>Qwen</span>
          </div>
        </div>
      </section>

      <nav class="ma-local" aria-label="Token Plan 导航">
        <div class="ma-w">
          <strong>Token Plan</strong>
          <div class="ma-local-links">
            <a href="#pricing" class="current">套餐定价</a>
            <a href="#night">夜间闲时</a>
            <a href="#start">快速接入</a>
            <a href="#faq">常见问题</a>
          </div>
          <button type="button" class="ma-link" data-open-agent="1">估算团队月费 →</button>
        </div>
      </nav>

      <section class="ma-sec ma-w" id="pricing">
        <h2 style="text-align:center;">选择适合您的 Token Plan</h2>
        <p class="ma-sec-lead" style="text-align:center;">默认展示个人起步档，一键切换企业高并发订阅。</p>

        <div class="tp-switches">
          <div class="tp-group-pill" role="tablist" aria-label="客户分档">
            <button type="button" role="tab" data-price-group="personal" aria-selected="${state.pricingGroup === "personal"}">个人 / OPC 起步档</button>
            <button type="button" role="tab" data-price-group="enterprise" aria-selected="${state.pricingGroup === "enterprise"}">企业高并发订阅</button>
          </div>
          <div class="tp-cycle-pill" role="tablist" aria-label="计费周期">
            <button type="button" role="tab" data-price-cycle="month" aria-selected="${state.pricingCycle === "month"}">包月</button>
            <button type="button" role="tab" data-price-cycle="quarter" aria-selected="${state.pricingCycle === "quarter"}">包季<small>省 5%</small></button>
            <button type="button" role="tab" data-price-cycle="year" aria-selected="${state.pricingCycle === "year"}">包年<small>低至 4 折起</small></button>
          </div>
        </div>

        <div class="tp-plans">${plansHtml}</div>
        <p class="ma-note" style="text-align:center;margin-top:16px;">${escapeHtml(group.note)}</p>

        <div class="tp-share-strip">
          <h3>一份积分，多个模型共享</h3>
          <div class="tp-trio">
            <div>
              <strong>自由切换模型</strong>
              <small>共用一份周/月积分，无需提前拆分额度。</small>
            </div>
            <div>
              <strong>专用 Key 严格隔离</strong>
              <small>订阅额度用尽绝不误扣主账号按量余额。</small>
            </div>
            <div>
              <strong>夜间闲时更省</strong>
              <small>18:00 至次日 08:00 指定模型自动按 ×0.3 扣分。</small>
            </div>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-w" id="night" style="padding-top:0;">
        <div class="tp-night-card">
          <div class="tp-moon" aria-hidden="true"></div>
          <div class="tp-night-tag">☾ 18:00 — 次日 08:00</div>
          <h2>把批量编码放到夜间，少用 70% 积分</h2>
          <p>北京时间每晚 18:00 至次日 08:00 自动触发 ×0.3 闲时倍率，包年叠加最低约合刊例价 1.2 折。</p>
          <div class="tp-track">
            <span>00-08 时 ×0.3</span>
            <span>08-18 时 ×1.0</span>
            <span>18-24 时 ×0.3</span>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-bg" id="start">
        <div class="ma-w">
          <div class="tp-onboard-card" style="margin-bottom:44px;">
            <h2>三步快速接入</h2>
            <div class="tp-trio">
              <div><strong><em>01</em>选择订阅套餐</strong><small>按个人或研发团队规模选定周/月额度。</small></div>
              <div><strong><em>02</em>获取 Plan Key</strong><small>在控制台创建独立 Token Plan 专用密钥。</small></div>
              <div><strong><em>03</em>填入开发工具</strong><small>粘贴官方网关地址，直接选用国产旗舰模型。</small></div>
            </div>
            <div class="tp-tools-row" role="group" aria-label="6 款合规编程工具">
              ${COMPLIANT_TOOL_PILLS.map(function (tp) {
                return `<button type="button" class="tp-tool-pill" data-coding-tool="${tp.toolKey}" aria-pressed="${state.codingTool === tp.toolKey}">${escapeHtml(tp.name)} ↗</button>`;
              }).join("")}
            </div>
          </div>

          <h2 style="text-align:center;">复制工具配置，30 秒开跑</h2>
          <div class="tp-split">
            <div class="tp-scenes" role="tablist" aria-label="切换编程工具">
              ${TP_SCENES.map(function (sc) {
                return `<button type="button" role="tab" data-coding-tool="${sc.toolKey}" aria-selected="${state.codingTool === sc.toolKey}">
                  ${escapeHtml(sc.title)}
                  <small>${escapeHtml(sc.desc)}</small>
                </button>`;
              }).join("")}
            </div>
            <div class="tp-demo">
              <div class="tp-window">
                <div class="tp-window-head">
                  <span>${escapeHtml(tool.tab)} · 推荐 ${escapeHtml(model)}</span>
                  <div style="display:flex;gap:8px;align-items:center;">
                    <button type="button" class="ma-skill-btn" data-coding-task="${state.codingTask === "fast" ? "arch" : "fast"}">${state.codingTask === "fast" ? "切架构重构模型" : "切高频补全模型"}</button>
                    <button type="button" class="ma-skill-btn" id="copy-coding-cfg">复制配置</button>
                  </div>
                </div>
                <div class="tp-window-body">
                  <pre>${escapeHtml(cfgText)}</pre>
                </div>
              </div>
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
          <details open><summary>专用 Key 会误扣我的按量余额吗？</summary><p>不会。Token Plan 专用 Key 仅扣减订阅积分，与主账号按量余额严格隔离。</p></details>
          <details><summary>官方支持哪些 AI 编程工具？</summary><p>支持 Roo Code、Cline、Kilo、OpenCode CLI、Aider CLI 与 Goose，一套 Key 通用。</p></details>
          <details><summary>夜间 ×0.3 闲时需要手动开启吗？</summary><p>无需手动开关，北京时间 18:00 至次日 08:00 调用指定主力模型自动生效。</p></details>
          <details><summary>个人首月 ¥79 档位以哪里为准？</summary><p>当前为原型建议口径，正式定价与续费规则待业务核定并以购买页为准。</p></details>
        </div>
      </section>

      <section class="ma-end">
        <div class="ma-w">
          <h2>用一套 Key 提效研发团队</h2>
          <p>个人低门槛起步，企业版享对公专票与专属 FDE 辅导。</p>
          <div class="ma-actions">
            <button type="button" class="ma-btn" data-pick-plan="个人入门（原型口径待业务核定）">立即选档体验 →</button>
            <button type="button" class="ma-btn alt" data-open-agent="1">估算团队月费</button>
          </div>
        </div>
      </section>`;
  };

  /* ==========================================================================
     对照视图：?view=compare（13 行重运营 Proposal 与单页灰度止损看板）
     ========================================================================== */
  window.QN_VIEWS.renderCompareView = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const cur = D.COMPARE_DATA[state.page] || D.COMPARE_DATA["agentic-cloud"];
    const meta = D.PAGE_META[state.page] || D.PAGE_META["agentic-cloud"];

    const ms3Rows = D.MS3_DIRECTIVES.map(function (row, idx) {
      return `<tr>
        <td><strong>${escapeHtml(row.ref)}</strong></td>
        <td>${escapeHtml(row.directive)}</td>
        <td>${escapeHtml(row.evidence)}</td>
        <td><button type="button" class="ma-link" data-ms3-idx="${idx}">${escapeHtml(row.btnText)} →</button></td>
      </tr>`;
    }).join("");

    return `
      <section class="ma-hero">
        <div class="ma-w" style="padding:52px 0 44px;position:relative;">
          <div class="ma-kicker">UED-Design · 重运营评审看板</div>
          <h1 class="hero-h1" style="max-width:780px;">四项正交规则与<em>单页灰度止损</em></h1>
          <p style="max-width:600px;">首访按有效企业率 &gt; 加微率 &gt; 首单激活收口，先修分母，再单页灰度验证。</p>
        </div>
      </section>

      <section class="ma-sec ma-w">
        <h2>上线前三道硬门禁</h2>
        <div class="tpl-grid cols-3">
          <div class="tpl-card">
            <div class="tpl-card-foot" style="margin-bottom:10px;"><span class="tpl-metric">01 · #3594</span></div>
            <h3>先校准归因分母</h3>
            <p>修二级页 $referrer 自指并补齐 API/CLI 激活事件。</p>
          </div>
          <div class="tpl-card">
            <div class="tpl-card-foot" style="margin-bottom:10px;"><span class="tpl-metric">≥65% 门禁</span></div>
            <h3>3 天测注册摩擦</h3>
            <p>手机号输入率低于 65% 先停主动提示、先修注册墙。</p>
          </div>
          <div class="tpl-card">
            <div class="tpl-card-foot" style="margin-bottom:10px;"><span class="tpl-metric">≥8% 止损</span></div>
            <h3>单页 7 天 ≥300 样本</h3>
            <p>仅在托管页跑满样本，达标后再扩量其余四页。</p>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-bg">
        <div class="ma-w">
          <h2>规则与原型一键核验</h2>
          <div class="ma-table-wrap">
            <table class="ma-table">
              <thead>
                <tr><th>正交规则</th><th>方案决策</th><th>#3637 漏斗依据</th><th>一键核验</th></tr>
              </thead>
              <tbody>${ms3Rows}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="ma-sec ma-w">
        <h2>${escapeHtml(cur.title)}</h2>
        <p class="ma-sec-lead">当前对照页面：${escapeHtml(meta.shortName)}</p>
        <div class="ma-table-wrap">
          <table class="ma-table">
            <thead>
              <tr><th>改版前 · 现网断点</th><th>改版后 · Mengjia V4 与两级分层承接</th></tr>
            </thead>
            <tbody>
              ${cur.before.map(function (b, i) {
                const a = cur.after[i] || { h: "", p: "" };
                return `<tr><td><strong>${escapeHtml(b.h)}</strong><br>${escapeHtml(b.p)}</td><td><strong>${escapeHtml(a.h)}</strong><br>${escapeHtml(a.p)}</td></tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </section>`;
  };
})();
