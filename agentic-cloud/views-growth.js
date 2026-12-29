/* ==========================================================================
   七牛云 Agentic Cloud · 模型 API、Token Plan 与灰度看板视图 (views-growth.js)
   BaseModelCard 3 列筛选 + 看介绍/看价格 + CodeCompletions + Token Plan 灰蓝双区
   ========================================================================== */
(function () {
  function getUI() { return window.QN_UI || {}; }
  function escapeHtml(s) {
    return typeof getUI().escapeHtml === "function"
      ? getUI().escapeHtml(s)
      : String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function highlightCode(raw) {
    return typeof getUI().highlightCode === "function" ? getUI().highlightCode(raw) : escapeHtml(raw);
  }

  function getMaasCode(modelId, lang) {
    if (lang === "node") {
      return `import OpenAI from "openai";\n\nconst client = new OpenAI({\n  baseURL: "https://api.qnaigc.com/v1",\n  apiKey: process.env.QINIU_API_KEY\n});\n\nconst res = await client.chat.completions.create({\n  model: "${modelId}",\n  messages: [{ role: "user", content: "总结过去 10 分钟 502 日志根因" }]\n});\nconsole.log(res.choices[0].message.content);`;
    }
    if (lang === "curl") {
      return `curl https://api.qnaigc.com/v1/chat/completions \\\n  -H "Authorization: Bearer $QINIU_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "model": "${modelId}",\n    "messages": [{"role": "user", "content": "总结过去 10 分钟 502 日志根因"}]\n  }'`;
    }
    return `from openai import OpenAI\n\nclient = OpenAI(\n    base_url="https://api.qnaigc.com/v1",\n    api_key="sk-qn-你的API-Key"\n)\n\nresp = client.chat.completions.create(\n    model="${modelId}",\n    messages=[{"role": "user", "content": "总结过去 10 分钟 502 日志根因"}]\n)\nprint(resp.choices[0].message.content)`;
  }

  window.QN_VIEWS = window.QN_VIEWS || {};
  window.QN_VIEWS.getMaasCode = getMaasCode;

  /* ==========================================================================
     页面 4：?page=maas-api（大语言模型 API / 企业级 MaaS）
     ========================================================================== */
  const MODEL_META_EXT = {
    deepseek: { badge: "HOT", badgeCls: "is-hot", avatar: "DS", cat: ["all", "coding", "fast"], tags: ["满血版", "工具调用"] },
    glm:      { badge: "NEW", badgeCls: "is-new", avatar: "GL", cat: ["all", "coding"],         tags: ["256K", "长程编排"] },
    kimi:     { badge: "HOT", badgeCls: "is-hot", avatar: "KM", cat: ["all", "coding"],         tags: ["跨文件重构", "深度思考"] },
    minimax:  { badge: "NEW", badgeCls: "is-new", avatar: "MM", cat: ["all", "fast"],           tags: ["1M 上下文", "原生多模态"] },
    qwen:     { badge: "HOT", badgeCls: "is-hot", avatar: "QW", cat: ["all", "coding", "fast"], tags: ["代码专精", "JSON 强类型"] },
    doubao:   { badge: "NEW", badgeCls: "is-new", avatar: "DB", cat: ["all", "fast"],           tags: ["高吞吐", "知识检索"] },
    step:     { badge: "NEW", badgeCls: "is-new", avatar: "ST", cat: ["all"],                   tags: ["1M 上下文", "视频理解"] }
  };

  window.QN_VIEWS.renderMaasApi = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const m = D.MAAS_MODELS[state.maasModel];
    const cardMode = state.maasCardMode || "price";
    const filter = state.maasFilter || "all";

    const ttftMs = Number(m.ttftMs || 420);
    const tpsNum = Number(m.tpsNum || 88);
    const ttftPct = Math.max(20, Math.min(92, Math.round((ttftMs / 900) * 100)));
    const tpsPct = Math.max(24, Math.min(96, Math.round((tpsNum / 115) * 100)));

    const filteredKeys = Object.keys(D.MAAS_MODELS).filter(function (k) {
      const ext = MODEL_META_EXT[k] || { cat: ["all"] };
      return filter === "all" || ext.cat.indexOf(filter) !== -1;
    });

    const cardsHtml = filteredKeys.map(function (k) {
      const row = D.MAAS_MODELS[k];
      const ext = MODEL_META_EXT[k] || { badge: "NEW", badgeCls: "is-new", avatar: "AI", tags: ["满血版"] };
      const selected = state.maasModel === k;
      const middleBody = cardMode === "price"
        ? `
          <div class="qc-mc-metrics">
            <div>
              <div class="qc-mc-m-val">${escapeHtml(row.context)}</div>
              <div class="qc-mc-m-lbl">上下文</div>
            </div>
            <div>
              <div class="qc-mc-m-val is-blue">¥${row.priceIn}</div>
              <div class="qc-mc-m-lbl">输入/百万</div>
            </div>
            <div>
              <div class="qc-mc-m-val">¥${row.priceOut}</div>
              <div class="qc-mc-m-lbl">输出/百万</div>
            </div>
          </div>`
        : `<p class="qc-mc-desc">${escapeHtml(row.useCase)}</p>`;

      return `
        <article class="qc-model-card ${selected ? "is-selected" : ""}">
          <div class="qc-mc-top">
            <div class="qc-mc-brand">
              <span class="qc-mc-avatar">${ext.avatar}</span>
              <span class="qc-mc-name">${escapeHtml(row.tab)}</span>
            </div>
            <span class="qc-mc-badge ${ext.badgeCls}">${ext.badge}</span>
          </div>
          <div class="qc-mc-id">${escapeHtml(row.id)} · TTFT ${escapeHtml(row.ttft)} · ${escapeHtml(row.tps)}</div>
          <div class="qc-mc-dash"></div>
          ${middleBody}
          <div class="qc-mc-foot">
            <div class="qc-mc-tags">
              ${ext.tags.map(function (t) { return `<span class="qc-mc-tag">${escapeHtml(t)}</span>`; }).join("")}
            </div>
            <div class="qc-mc-actions">
              <button type="button" class="qc-mc-link" data-maas-model="${k}">在线实测</button>
              <button type="button" class="qc-mc-link" data-maas-pick-cta="${k}">领 Key</button>
            </div>
          </div>
        </article>`;
    }).join("");

    return `
      <section class="qc-hero">
        <div class="wrap qc-hero-inner">
          <div class="qc-hero-copy">
            <h1 class="hero-h1">
              <span>大语言模型 API</span><br>
              <span class="hl-blue">一个接口，调通七大国产旗舰</span>
            </h1>
            <p class="qc-hero-desc">聚合 DeepSeek、GLM、Kimi、MiniMax、Qwen、Doubao、Step 主流旗舰模型，完全兼容 OpenAI 协议，<strong>99.9%</strong> 企业级可用性。先免登录实测，注册领 <strong>300 万</strong>、企业领 <strong>1,200 万</strong>免费 Token。</p>
            <div class="qc-hero-actions">
              <button type="button" class="qc-btn-primary" id="hero-maas-cta">领 300 万免费 Token</button>
              <a class="qc-btn-outline" href="#quickstart">浏览模型与定价</a>
            </div>
          </div>

          <div class="qc-hero-visual" aria-label="企业级 MaaS 网关实时遥测">
            <div class="qc-hv-bar">
              <span class="qc-hv-dots"><i></i><i></i><i></i></span>
              <span>https://api.qnaigc.com/v1</span>
              <span style="color:var(--ok);font-weight:600;">OpenAI 兼容</span>
            </div>
            <div class="qc-hv-body">
              <div class="qc-hv-node is-active">
                <div class="qc-hv-node-main">
                  <span class="qc-hv-ico">DS</span>
                  <div><strong>${escapeHtml(m.id)}</strong><span>当前已选实测模型 · ${escapeHtml(m.context)} 上下文</span></div>
                </div>
                <span class="qc-hv-metric">${ttftMs} ms</span>
              </div>
              <div style="padding:12px 14px;border-radius:8px;background:var(--white);border:1px solid var(--border-3);">
                <div class="tele-stack">
                  <div>
                    <div class="tele-head"><span class="tele-label">首字延迟 TTFT</span><span class="tele-num">${ttftMs} ms</span></div>
                    <div class="tele-track"><div class="tele-fill is-ok" style="width:${ttftPct}%;"></div></div>
                  </div>
                  <div>
                    <div class="tele-head"><span class="tele-label">输出吞吐速度</span><span class="tele-num">${tpsNum} tok/s</span></div>
                    <div class="tele-track"><div class="tele-fill" style="width:${tpsPct}%;"></div></div>
                  </div>
                </div>
              </div>
              <div class="qc-hv-footer">
                <div class="qc-hv-kpi"><strong class="is-blue">300万</strong><span>首单免费包</span></div>
                <div class="qc-hv-kpi"><strong>1,200万</strong><span>企业全额包</span></div>
                <div class="qc-hv-kpi"><strong class="is-ok">3 行</strong><span>代码平滑迁移</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="quickstart" class="qc-sec is-compact">
        <div class="wrap">
          <div class="qc-sec-head" style="margin-bottom:24px;">
            <h2 class="qc-sec-h2">模型列表</h2>
            <p class="qc-sec-sub">精选国产主力满血模型，先免登录测延迟与效果，再携带模型一键建 Key</p>
          </div>

          <div class="qc-model-toolbar">
            <div class="qc-tab-group" role="tablist" aria-label="模型分类筛选">
              <button type="button" role="tab" class="qc-tab-btn" data-maas-filter="all" aria-selected="${filter === "all"}">全部旗舰 (7)</button>
              <button type="button" role="tab" class="qc-tab-btn" data-maas-filter="coding" aria-selected="${filter === "coding"}">编程与 Agent</button>
              <button type="button" role="tab" class="qc-tab-btn" data-maas-filter="fast" aria-selected="${filter === "fast"}">高速低成本</button>
            </div>
            <div class="qc-view-switch" role="tablist" aria-label="卡片视图切换">
              <button type="button" role="tab" class="qc-view-btn" data-maas-card-mode="intro" aria-selected="${cardMode === "intro"}">看介绍</button>
              <button type="button" role="tab" class="qc-view-btn" data-maas-card-mode="price" aria-selected="${cardMode === "price"}">看价格</button>
            </div>
          </div>

          <div class="qc-model-grid">${cardsHtml}</div>
        </div>
      </section>

      <section class="qc-sec is-gray">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">简单易用，只需三行代码即可迁移至七牛 MaaS</h2>
            <p class="qc-sec-sub">上方任意点击模型即可联动实测效果与调用代码，彻底告别未登录撞登录墙</p>
          </div>

          <div class="qc-wb-split">
            <div class="qc-workbench">
              <div class="qc-wb-bar">
                <strong style="font-size:14px;color:var(--dark-1);">${escapeHtml(m.tab)} · ${escapeHtml(m.id)} 实测输出</strong>
                <span style="font-size:12.5px;color:var(--brand-0);font-weight:600;">¥${m.priceIn} / ¥${m.priceOut} 百万 Token</span>
              </div>
              <div class="qc-wb-body">
                <p class="qc-wb-p" id="maas-reply-box" style="min-height:92px;">${escapeHtml(m.reply)}</p>
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                  <button type="button" class="qc-btn-primary qc-btn-sm" id="side-maas-cta">携带 ${escapeHtml(m.tab)} 领 Key</button>
                  <button type="button" class="qc-btn-ghost qc-btn-sm" id="run-maas-sim">重新模拟输出</button>
                </div>
              </div>
            </div>

            <div class="qc-code-box">
              <div class="qc-code-head">
                <div class="qc-code-tabs" role="tablist">
                  <button type="button" role="tab" class="qc-code-tab" data-maas-lang="python" aria-selected="${state.maasLang === "python"}">Python</button>
                  <button type="button" role="tab" class="qc-code-tab" data-maas-lang="node" aria-selected="${state.maasLang === "node"}">Node.js</button>
                  <button type="button" role="tab" class="qc-code-tab" data-maas-lang="curl" aria-selected="${state.maasLang === "curl"}">cURL</button>
                </div>
                <button type="button" class="qc-code-copy" id="copy-maas-code">复制代码</button>
              </div>
              <pre class="qc-code-pre">${highlightCode(getMaasCode(m.id, state.maasLang))}</pre>
            </div>
          </div>
        </div>
      </section>

      <section class="qc-sec">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">企业级稳定与合规保障</h2>
            <p class="qc-sec-sub">面向规模化生产调用设计，兼顾高可用、低延迟与企业财务合规</p>
          </div>
          <div class="qc-grid-4" style="margin-bottom:40px;">
            <div class="qc-scene-card">
              <h3>99.9% 高可用 SLA</h3>
              <p>多推理节点动态负载均衡，单厂商接口波动时自动毫秒级容灾切换。</p>
            </div>
            <div class="qc-scene-card">
              <h3>免重构平滑迁移</h3>
              <p>仅替换 base_url 为 https://api.qnaigc.com/v1 与 API Key，现有业务零改造。</p>
            </div>
            <div class="qc-scene-card">
              <h3>零数据留存承诺</h3>
              <p>企业调用内容绝不用于模型训练，支持子账号额度隔离与调用明细审计。</p>
            </div>
            <div class="qc-scene-card">
              <h3>对公专票与 FDE 支持</h3>
              <p>企业核验即享 1,200 万免费体验包，支持对公打款、增值税专票与专属企微架构师。</p>
            </div>
          </div>

          <div class="qc-cta-banner">
            <h2>开始调用七牛企业级 MaaS，释放全模态模型生产力</h2>
            <p>先领 300 万首单包跑通接口，填真实企业域名立即升档 1,200 万免费企业体验包。</p>
            <div class="qc-cta-banner-btns">
              <button type="button" class="qc-btn-white" data-maas-pick-cta="${escapeHtml(state.maasModel)}">立即领取免费 API Key</button>
              <a class="qc-btn-trans" href="https://www.qiniu.com/ai/models" target="_blank" rel="noopener">前往模型广场</a>
            </div>
          </div>
        </div>
      </section>`;
  };

  /* ==========================================================================
     页面 5：?page=ai-coding（AI 编程 Token Plan 子页）
     ========================================================================== */
  const TP_BENEFITS = [
    {
      title: "夜间 18:00-08:00 享 ×0.3 闲时倍率",
      desc: "北京时间 18:00 至次日 08:00 调用指定主力模型仅按 0.3 倍扣除积分，包年叠加闲时最低约合刊例价 1.2 折。"
    },
    {
      title: "6 款合规编程工具即插即用",
      desc: "一把独立 Token Plan 专用 Key 官方适配 Roo Code、Cline、Kilo、OpenCode、Aider 与 Goose，随时切模型不换密钥。"
    },
    {
      title: "订阅额度与按量余额严格隔离",
      desc: "使用专属 Token Plan Key 核算套餐周/月积分，用尽后绝不误扣账户按量余额，控制台账单一屏清晰对账。"
    },
    {
      title: "团队席位、预算上限与专票合规",
      desc: "企业版支持多成员子 Key 分配与预算阈值管控，提供对公付款、增值税专票与 FDE 迁移协助。"
    }
  ];

  const TP_GATEWAY_CARDS = [
    { badge: "核心推荐", title: "智能模型路由", desc: "按高频补全与复杂架构重构动态匹配最优国产编程模型，兼顾响应速度与代码质量。" },
    { badge: "", title: "独立专用 Key 隔离", desc: "订阅额度独立结算，支持配置 IP 白名单、模型调用范围与单 Key 预算上限。" },
    { badge: "", title: "长会话提示缓存", desc: "自动开启上下文缓存命中优化，大型代码仓多轮重构与排查大幅降低重复积分消耗。" },
    { badge: "", title: "六大工具标准配置", desc: "内置 JSON / 环境变量 / YAML 配置模板，复制即接入主流开源与插件编程工具。" },
    { badge: "", title: "全量调用审计日志", desc: "按时间、成员、模型与状态码实时排查调用耗时，用量趋势与成本排行一屏可查。" },
    { badge: "省 70%", title: "夜间闲时自动三折", desc: "夜间自动触发 ×0.3 倍率，把批量代码巡检、单测生成与重构任务放到晚间最划算。" }
  ];

  const TP_FAQS = [
    { q: "个人首月 ¥79 档位和企业订阅有什么区别？", a: "个人与 OPC 档面向独立开发者与小团队日常编码，低门槛起步；企业档 ¥1,999/月起，提供更高并发配额、多成员子 Key 管理、对公专票与 FDE 架构师辅导。" },
    { q: "Token Plan 专用 Key 会不会误扣我的按量余额？", a: "不会。Token Plan 使用独立专用 API Key 单独扣减周/月套餐积分，与主账号按量余额严格隔离，避免意外超额扣费。" },
    { q: "夜间 ×0.3 闲时倍率怎么生效？需要手动切开关吗？", a: "无需手动操作。北京时间每日 18:00 至次日 08:00 调用套餐内指定主力模型时系统自动按 0.3 倍扣减积分。" },
    { q: "官方支持哪些 AI 编程工具？", a: "全面支持 Roo Code、Cline、Kilo、OpenCode、Aider 与 Goose 等兼容 OpenAI 协议的主流编程工具，一套 Key 通用。" },
    { q: "套餐支持哪些国产旗舰模型？后续上新能用吗？", a: "覆盖 DeepSeek、GLM、Kimi、MiniMax、Qwen 等主流编程与推理旗舰模型，后续符合标准的迭代新模型将持续纳入套餐。" },
    { q: "个人入门档（首月 ¥79）的最终价格以哪里为准？", a: "个人入门首月 ¥79 为当前原型建议口径，正式定价、可用模型清单与续费规则待业务最终核定并以正式购买页为准。" }
  ];

  window.QN_VIEWS.renderAiCoding = function (ctx) {
    const D = ctx.D;
    const state = ctx.state;
    const tool = D.CODING_TOOLS[state.codingTool];
    const model = state.codingTask === "arch" ? tool.archModel : tool.fastModel;
    const cfgText = tool.renderConfig(model);
    const group = D.PRICING_DATA[state.pricingGroup];
    const bIdx = Number(state.tpBenefitIdx || 0);

    const toolTabs = Object.keys(D.CODING_TOOLS).map(function (k) {
      return `<button type="button" role="tab" class="qc-tab-btn" data-coding-tool="${k}" aria-selected="${state.codingTool === k}">${escapeHtml(D.CODING_TOOLS[k].tab)}</button>`;
    }).join("");

    const plansHtml = group.plans.map(function (p) {
      return `
        <article class="qc-price-card ${p.featured ? "is-featured" : ""}">
          <h3 class="qc-price-name">${escapeHtml(p.name)}</h3>
          <p class="qc-price-fit">${escapeHtml(p.fit)}</p>
          <div>
            <span class="qc-price-num">${escapeHtml(p.prices[state.pricingCycle])}</span>
            <span class="qc-price-unit">${escapeHtml(p.unit[state.pricingCycle])}</span>
          </div>
          <p class="qc-price-renew">${escapeHtml(p.renew[state.pricingCycle])}</p>
          <button type="button" class="${p.featured ? "qc-btn-primary" : "qc-btn-outline"} qc-btn-sm" style="width:100%;" data-pick-plan="${escapeHtml(p.name)}">选择此方案</button>
          <ul class="qc-price-specs">
            ${p.specs.map(function (s) { return `<li>· ${escapeHtml(s)}</li>`; }).join("")}
          </ul>
        </article>`;
    }).join("");

    const accHtml = TP_BENEFITS.map(function (b, idx) {
      const open = idx === bIdx;
      return `
        <button type="button" class="qc-acc-row" data-tp-benefit="${idx}" aria-expanded="${open}">
          <div class="qc-acc-head">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${open ? "#0e58ea" : "#86909c"}" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>
            <span class="qc-acc-title">${escapeHtml(b.title)}</span>
            <span class="qc-acc-bar"></span>
          </div>
          ${open ? `<p class="qc-acc-desc">${escapeHtml(b.desc)}</p>` : ""}
        </button>`;
    }).join("");

    const gwHtml = TP_GATEWAY_CARDS.map(function (c) {
      return `
        <div class="qc-gw-card">
          <svg class="qc-gw-wm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>
          ${c.badge ? `<span class="qc-gw-badge">${escapeHtml(c.badge)}</span>` : ""}
          <span class="qc-gw-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg></span>
          <h3>${escapeHtml(c.title)}</h3>
          <p>${escapeHtml(c.desc)}</p>
        </div>`;
    }).join("");

    const faqHtml = TP_FAQS.map(function (f) {
      return `
        <div class="qc-faq-card">
          <h3>${escapeHtml(f.q)}</h3>
          <p>${escapeHtml(f.a)}</p>
        </div>`;
    }).join("");

    return `
      <section class="qc-hero is-centered">
        <div class="wrap qc-hero-inner">
          <div class="qc-hero-copy">
            <h1 class="hero-h1">七牛云 <span class="hl-blue">AI 编程 Token Plan</span></h1>
            <p class="qc-hero-desc">一把独立密钥适配 <span class="hl-num">6 款主流合规编程工具</span>，个人起步 <span class="hl-num">首月 ¥79</span>，夜间 18:00-08:00 享 <span class="hl-num">×0.3 闲时倍率</span></p>
            <div class="qc-hero-actions">
              <a class="qc-btn-primary" href="#coding-pricing">查看套餐方案</a>
              <button type="button" class="qc-btn-outline" id="hero-coding-summary">核对独立 Key 与企业定制</button>
            </div>
          </div>
        </div>
      </section>

      <section id="coding-pricing" class="qc-sec is-compact">
        <div class="wrap">
          <div class="qc-sec-head" style="margin-bottom:24px;">
            <h2 class="qc-sec-h2">个人与企业分档订阅</h2>
            <p class="qc-sec-sub">首屏即分清个人起步与企业高并发档位，不再一进页就撞 ¥1,999 价格墙</p>
          </div>

          <div class="qc-price-switches">
            <div class="qc-tab-group" role="tablist">
              <button type="button" role="tab" class="qc-tab-btn" data-price-group="personal" aria-selected="${state.pricingGroup === "personal"}">个人 / OPC 起步档</button>
              <button type="button" role="tab" class="qc-tab-btn" data-price-group="enterprise" aria-selected="${state.pricingGroup === "enterprise"}">企业高并发订阅</button>
            </div>
            <div class="qc-tab-group" role="tablist">
              <button type="button" role="tab" class="qc-tab-btn" data-price-cycle="month" aria-selected="${state.pricingCycle === "month"}">包月</button>
              <button type="button" role="tab" class="qc-tab-btn" data-price-cycle="quarter" aria-selected="${state.pricingCycle === "quarter"}">包季</button>
              <button type="button" role="tab" class="qc-tab-btn" data-price-cycle="year" aria-selected="${state.pricingCycle === "year"}">包年</button>
            </div>
          </div>

          <div class="qc-price-grid">${plansHtml}</div>
          <p style="margin:16px 0 0;text-align:center;font-size:12.5px;color:var(--dark-3);">${escapeHtml(group.note)}</p>
        </div>
      </section>

      <section class="qc-sec is-compact">
        <div class="wrap">
          <div class="qc-gray-stage">
            <div class="qc-sec-head" style="margin-bottom:28px;">
              <h2 class="qc-sec-h2">核心权益与六大编程工具一键接入</h2>
              <p class="qc-sec-sub">左侧切换核心权益，右侧直接复制 6 款合规编程工具配置</p>
            </div>
            <div class="qc-acc-split">
              <div class="qc-acc-list">${accHtml}</div>
              <div class="qc-grid-stage">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <div class="qc-tab-group" role="tablist">${toolTabs}</div>
                  <div class="qc-tab-group" role="tablist">
                    <button type="button" role="tab" class="qc-tab-btn" data-coding-task="fast" aria-selected="${state.codingTask === "fast"}">高频补全</button>
                    <button type="button" role="tab" class="qc-tab-btn" data-coding-task="arch" aria-selected="${state.codingTask === "arch"}">架构重构</button>
                  </div>
                </div>

                <div class="qc-code-box">
                  <div class="qc-code-head" style="height:48px;">
                    <span style="font-size:13px;font-weight:600;color:var(--dark-1);">${escapeHtml(tool.tab)} · 推荐 ${escapeHtml(model)}</span>
                    <button type="button" class="qc-code-copy" id="copy-coding-cfg">复制配置</button>
                  </div>
                  <pre class="qc-code-pre" style="padding:14px 16px;">${highlightCode(cfgText)}</pre>
                </div>

                <div>
                  <div style="font-size:12.5px;color:var(--dark-2);margin-bottom:8px;font-weight:500;">北京时间闲时计费时段（包年叠加最低约合 1.2 折）</div>
                  <div class="qc-spectrum-bar">
                    <div class="qc-spec-seg is-night">00-08 时 ×0.3</div>
                    <div class="qc-spec-seg is-day">08-18 时 ×1.0</div>
                    <div class="qc-spec-seg is-night">18-24 时 ×0.3</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="qc-sec is-compact">
        <div class="wrap">
          <div class="qc-blue-stage">
            <div class="qc-sec-head" style="margin-bottom:28px;">
              <h2 class="qc-sec-h2">企业级编程网关能力</h2>
              <p class="qc-sec-sub">统一接入国产旗舰编程模型，兼顾开发效率、成本治理与企业审计</p>
            </div>
            <div class="qc-gw-grid">${gwHtml}</div>
          </div>
        </div>
      </section>

      <section class="qc-sec">
        <div class="wrap">
          <div class="qc-sec-head">
            <h2 class="qc-sec-h2">常见问题</h2>
            <p class="qc-sec-sub">关于计费隔离、闲时折扣、工具兼容与企业发票的常见说明</p>
          </div>
          <div class="qc-faq-grid" style="margin-bottom:44px;">${faqHtml}</div>

          <div class="qc-cta-banner">
            <h2>开始使用七牛 Token Plan，让团队 AI 编程更省钱</h2>
            <p>个人首月 ¥79 起步尝鲜，企业研发团队支持对公专票与专属 FDE 迁移辅导。</p>
            <div class="qc-cta-banner-btns">
              <button type="button" class="qc-btn-white" data-pick-plan="个人入门（原型口径待业务核定）">立即选档体验</button>
              <button type="button" class="qc-btn-trans" data-open-agent="1">咨询团队月费</button>
            </div>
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
        <td><strong>${escapeHtml(row.directive)}</strong></td>
        <td>${escapeHtml(row.evidence)}</td>
        <td>${escapeHtml(row.demoEntry)}</td>
        <td><button type="button" class="table-jump-btn" data-ms3-idx="${idx}">${escapeHtml(row.btnText)}</button></td>
      </tr>`;
    }).join("");

    return `
      <section class="qc-hero is-centered">
        <div class="wrap qc-hero-inner" style="min-height:220px;padding:36px 0 32px;">
          <div class="qc-hero-copy">
            <h1 class="hero-h1">四项正交规则与<span class="hl-blue">单页灰度止损看板</span></h1>
            <p class="qc-hero-desc">UED-Design 13 行重运营方案：首访单会话按 <span class="hl-num">有效企业率 &gt; 企微建联率 &gt; 首单激活率</span> 收口，先校准口径分母，再在单页跑够样本。</p>
          </div>
        </div>
      </section>

      <section class="qc-sec is-compact is-gray">
        <div class="wrap">
          <div class="qc-adv-grid-3" style="margin-bottom:28px;">
            <div class="qc-adv-card" style="--adv-bg:#ffffff;--adv-line:#1161FE;">
              <div class="qc-hub-metric">01 · #3594</div>
              <h3>先校准归因口径</h3>
              <p>修复二级页 $referrer 自指（86/461）与跨域匿名 ID，补齐 Web/API/CLI 首单激活与有效企业事件。</p>
            </div>
            <div class="qc-adv-card" style="--adv-bg:#ffffff;--adv-line:#F59E0B;">
              <div class="qc-hub-metric" style="color:#d25f00;">≥65%</div>
              <h3>3 天注册摩擦门禁</h3>
              <p>手机号输入率低于 65% 先修注册摩擦并停主动提示；达到 65% 再放行进入单页灰度实验。</p>
            </div>
            <div class="qc-adv-card" style="--adv-bg:#ffffff;--adv-line:#10B981;">
              <div class="qc-hub-metric" style="color:#009a29;">≥8%</div>
              <h3>单页 7 天止损线</h3>
              <p>仅在 managed-agents 跑满 300 点击，有效企业率 ≥8% 且加微 +≥3pct 方扩量，否则停提示调门槛。</p>
            </div>
          </div>

          <div class="qc-table-wrap" style="margin-bottom:40px;">
            <table class="clean-table">
              <thead>
                <tr>
                  <th>正交规则</th>
                  <th>Proposal 决策</th>
                  <th>#3637 漏斗依据</th>
                  <th>Live Demo 体现</th>
                  <th>一键核验</th>
                </tr>
              </thead>
              <tbody>${ms3Rows}</tbody>
            </table>
          </div>

          <div class="qc-sec-head" style="margin-bottom:24px;">
            <h2 class="qc-sec-h2">${escapeHtml(cur.title)}</h2>
            <p class="qc-sec-sub">当前对照：${escapeHtml(meta.shortName)}（在顶部子页导航切换 5 页查看前后断点差异）</p>
          </div>

          <div class="qc-grid-2">
            <div class="qc-scene-card" style="padding:24px;">
              <h3 style="font-size:18px;margin-bottom:8px;">改版前 · 现网断点</h3>
              ${cur.before.map(function (i) { return `<p style="margin-top:10px;"><strong style="color:var(--dark-1);">${escapeHtml(i.h)}</strong>：${escapeHtml(i.p)}</p>`; }).join("")}
            </div>
            <div class="qc-scene-card" style="padding:24px;border-color:var(--brand-3);background:var(--brand-5);">
              <h3 style="font-size:18px;margin-bottom:8px;color:var(--brand-0);">改版后 · 新一代云子页架构与分层留资</h3>
              ${cur.after.map(function (i) { return `<p style="margin-top:10px;"><strong style="color:var(--dark-1);">${escapeHtml(i.h)}</strong>：${escapeHtml(i.p)}</p>`; }).join("")}
            </div>
          </div>
        </div>
      </section>`;
  };
})();
