/* ==========================================================================
   七牛云 Agentic Cloud LiveDemo 数据与纯函数模型
   全站严格统一术语：Agentic Cloud / Managed Agents / Agent 沙箱 / X-Fetch / 企业级 MaaS / AI 编程 / Token Plan
   参数与命令全部核对自官方 docs-internal 文档与 2026-12-28 MS3 评审纪要
   ========================================================================== */
window.QINIU_DEMO_DATA = (function () {
  const PAGE_META = {
    "agentic-cloud": {
      title: "Agentic Cloud 新一代智能体云基础设施 - 七牛云",
      shortName: "Agentic Cloud",
      liveUrl: "https://www.qiniu.com/agentic-cloud"
    },
    "managed-agents": {
      title: "Managed Agents 云端异步运行托管 - 七牛云",
      shortName: "Managed Agents",
      liveUrl: "https://www.qiniu.com/products/managed-agents"
    },
    "sandbox": {
      title: "Agent 沙箱 毫秒级安全隔离执行环境 - 七牛云",
      shortName: "Agent 沙箱",
      liveUrl: "https://www.qiniu.com/products/sandbox"
    },
    "maas-api": {
      title: "企业级 MaaS 大模型统一网关 - 七牛云",
      shortName: "企业级 MaaS",
      liveUrl: "https://www.qiniu.com/ai"
    },
    "ai-coding": {
      title: "AI 编程解决方案与 Token Plan - 七牛云",
      shortName: "AI 编程",
      liveUrl: "https://www.qiniu.com/ai/tokenplan"
    }
  };

  /* 首屏默认页 ?page=agentic-cloud 全栈协同实跑台 3 套真实场景 */
  const AGENTIC_SCENARIOS = {
    competitorXfetch: {
      id: "competitor-xfetch",
      tab: "竞品文档 X-Fetch 抓取与比对",
      title: "抓取 12 份公开定价页，推理提取差异并在隔离沙箱生成对比表",
      desc: "从网页抽取、多模型归因到沙箱制表与异步归档，一条链路跑通七牛 Agentic Cloud 四层能力。",
      estCost: "本次约 ¥0.04",
      freeNote: "公测 10 小时免费时长内服务费 ¥0",
      skillCmd: "npx skills add qiniu/skills",
      steps: [
        {
          stage: "01 X-Fetch 抽取",
          t: "00:01",
          title: "X-Fetch 清洗目标页面",
          detail: "调用 https://xfetch.qiniuapi.com 并发抓取 12 份公开文档，输出干净 Markdown 与结构化 JSON，剔除导航噪声。"
        },
        {
          stage: "02 MaaS 推理",
          t: "00:05",
          title: "企业级 MaaS 指标比对",
          detail: "经 https://api.qnaigc.com/v1 路由至 DeepSeek 与 GLM 旗舰模型，抽取单价、并发配额与闲时折扣形成差异矩阵。"
        },
        {
          stage: "03 Agent 沙箱执行",
          t: "00:10",
          title: "Agent 沙箱生成校验报表",
          detail: "在 cn-yangzhou-1-sandbox.qiniuapi.com 启动毫秒级 Python 隔离环境，校验数值一致性并导出 CSV 与汇总报告。"
        },
        {
          stage: "04 异步持久化交付",
          t: "00:14",
          title: "Managed Agents 异步持久化交付",
          detail: "经 https://agent.qiniuapi.com 归档产物至会话输出目录并触发 Webhook 通知，按活跃秒数计量，空闲 0 元。"
        }
      ],
      terminalCmds: [
        "$ xfetch extract --batch pricing-urls.txt --format markdown  # 12/12 pages 200 OK (1.1s)",
        "$ maas infer --endpoint https://api.qnaigc.com/v1 --model deepseek-v4.1-flash  # 3 diffs extracted (4.2s)",
        "$ qshell sandbox exec sb-yz01 -- python3 verify_matrix.py  # 48/48 checks PASS (5.0s)",
        "$ agentctl archive --session ses_9a4f --out /outputs/pricing-diff.csv  # idle 0.00 RMB"
      ],
      artifactPreview: {
        title: "/mnt/session/outputs/pricing-diff.csv",
        format: "CSV · 12 份定价页归因报告",
        rows: [
          { k: "X-Fetch 成功率", v: "12 / 12 页 (Markdown)", ok: true },
          { k: "MaaS 归因模型", v: "deepseek-v4.1-flash + glm-5.4", ok: false },
          { k: "沙箱一致性校验", v: "48 / 48 项断言通过", ok: true },
          { k: "活跃秒结算", v: "活跃 14s · 公测 10h 内 ¥0.00", ok: true }
        ],
        raw: "product,region,unit_price_rmb,billing_rule\nmanaged_agents,cn-east,0.008333/min,active_seconds_only\nmaas_gateway,deepseek-v4.1-flash,1.00/M_in,offpeak_0.3x\n# webhook delivered -> /mnt/session/outputs/pricing-diff.csv"
      },
      cli: `# 1. 一键安装七牛 Agentic Cloud 官方全套技能\nnpx skills add qiniu/skills\n# 或按需安装单项技能：xfetch-web / qiniu-sandbox\nnpx skills add qiniu/skills --skill xfetch-web\n\n# 2. X-Fetch 结构化抽取 + Managed Agents 托管交付\ncurl -X POST "https://xfetch.qiniuapi.com/v1/extract" \\\n  -H "Authorization: Bearer $QINIU_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "url": "https://developer.qiniu.com/products",\n    "format": "markdown"\n  }'`
    },
    repoSandboxAudit: {
      id: "repo-sandbox-audit",
      tab: "仓库代码沙箱巡检与报告",
      title: "拉取公开代码仓进 Agent 沙箱跑全量单测，异步输出修复补丁",
      desc: "敏感操作隔离在独立沙箱内完成，凭据由 Vault 按会话注入，绝不污染本地环境或泄露密钥。",
      estCost: "本次约 ¥0.05",
      freeNote: "公测 10 小时免费时长内服务费 ¥0",
      skillCmd: "npx skills add qiniu/skills --skill qiniu-sandbox",
      steps: [
        {
          stage: "01 X-Fetch 抽取",
          t: "00:01",
          title: "X-Fetch 拉取依赖变更通告",
          detail: "经 https://xfetch.qiniuapi.com 读取上游安全公告与发行说明，生成待核查的版本规则清单。"
        },
        {
          stage: "02 MaaS 推理",
          t: "00:05",
          title: "企业级 MaaS 定位高风险改动",
          detail: "经 https://api.qnaigc.com/v1 调用 Kimi 与 Qwen 扫描 18 个核心文件，锁定 2 处边界空指针与过期重定向。"
        },
        {
          stage: "03 Agent 沙箱执行",
          t: "00:11",
          title: "Agent 沙箱隔离编译与单测",
          detail: "通过 qshell sandbox create 拉起只读挂载仓库的隔离容器，补写 3 条单测并跑通全部 48 项断言。"
        },
        {
          stage: "04 异步持久化交付",
          t: "00:16",
          title: "Managed Agents 交付可审阅补丁",
          detail: "在 https://agent.qiniuapi.com 产出可下载 Diff 文件与巡检报告，关掉浏览器任务照常跑完。"
        }
      ],
      terminalCmds: [
        "$ xfetch extract https://github.com/qiniu/go-sdk/releases --format json  # 6 advisories parsed (1.2s)",
        "$ maas infer --model kimi-k3.1-pro --files 18  # 2 null-guard risks flagged (4.4s)",
        "$ qshell sandbox create base --mount /workspace/repo && go test ./...  # 48/48 PASS (6.1s)",
        "$ agentctl artifact push /outputs/fix-null-guard.patch  # session_idle · 0.00 RMB idle"
      ],
      artifactPreview: {
        title: "/mnt/session/outputs/fix-null-guard.patch",
        format: "Unified Diff · 仓库巡检补丁",
        rows: [
          { k: "隔离沙箱实例", v: "sb-yz-repo81 (cn-yangzhou-1)", ok: false },
          { k: "扫描核心文件", v: "18 个模块 · 锁定 2 处风险", ok: false },
          { k: "单测回归结果", v: "新增 3 条 · 48/48 PASS", ok: true },
          { k: "密钥安全边界", v: "Vault 按会话注入 · 零落盘", ok: true }
        ],
        raw: "--- a/middleware/auth.go\n+++ b/middleware/auth.go\n@@ -41,2 +41,5 @@\n+if req == nil || req.Header == nil {\n+    return ErrInvalidRequest\n+}\n# test suite: ok 48 passed, 0 failed (16s active)"
      },
      cli: `# 安装 Agent 沙箱与 Managed Agents 技能\nnpx skills add qiniu/skills --skill qiniu-sandbox\nnpx skills add qiniu/skills --skill managed-agents\n\n# 沙箱启动时直接挂载公开代码仓\nexport QINIU_SANDBOX_API_KEY="sk-qn-你的API-Key"\nREPO="https://github.com/qiniu/deployment-test.git"\nqshell sandbox create base \\\n  --timeout 300 --detach \\\n  --resource "type=github_repository,url=$REPO,\\\nmount-path=/workspace/repo"`
    },
    multimodalOncall: {
      id: "multimodal-oncall",
      tab: "多模态工单归因与长任务值班",
      title: "读取报错截图与线上日志，人工确认放行后自动写入值班复盘",
      desc: "适合跨小时值守与多源排查场景，等待人工审批确认期间不计入活跃运行秒数。",
      estCost: "本次约 ¥0.03",
      freeNote: "等待确认 0 元 · 公测 10 小时免费内 ¥0",
      skillCmd: "npx skills add qiniu/skills --skill managed-agents",
      steps: [
        {
          stage: "01 X-Fetch 抽取",
          t: "00:01",
          title: "X-Fetch 读取故障工单与状态页",
          detail: "通过 https://xfetch.qiniuapi.com 提取工单描述与外部节点状态页 HTML，转为结构化事件上下文。"
        },
        {
          stage: "02 MaaS 推理",
          t: "00:04",
          title: "企业级 MaaS 多模态根因归因",
          detail: "调用 https://api.qnaigc.com/v1 下的 Step 与 MiniMax 多模态模型解析截图错误码，定位边缘回源超时。"
        },
        {
          stage: "03 Agent 沙箱执行",
          t: "00:09",
          title: "Agent 沙箱复现并验证修复脚本",
          detail: "在隔离沙箱执行只读拨测脚本与浏览器自动化核验，确认回源状态恢复 200 后整理复现证据。"
        },
        {
          stage: "04 异步持久化交付",
          t: "00:13",
          title: "Managed Agents 审批门禁与定时回访",
          detail: "经 https://agent.qiniuapi.com 挂起等待人工放行缓存刷新（等待期 0 元），完成后写入长周期复盘报告。"
        }
      ],
      terminalCmds: [
        "$ xfetch extract https://status.qiniu.com/incidents/482 --format json  # event context ready (0.9s)",
        "$ maas infer --model step-5 --image err-502.png  # root cause: origin keep-alive timeout (3.1s)",
        "$ qshell sandbox exec sb-yz09 -- python3 probe_origin.py  # HTTP 200 verified (4.6s)",
        "$ agentctl gate await --tool cache_purge  # paused waiting human approval (0.00 RMB)"
      ],
      artifactPreview: {
        title: "/mnt/session/outputs/incident-482-postmortem.md",
        format: "Markdown · 值班归因与审批回执",
        rows: [
          { k: "多模态定位", v: "step-5 + minimax-m4 识别 502", ok: false },
          { k: "沙箱拨测复现", v: "备源切流后 200 OK (42ms)", ok: true },
          { k: "人工审批门禁", v: "等待确认期间 0 元不计费", ok: true },
          { k: "本次活跃结算", v: "活跃 13s · 预估约 ¥0.03", ok: true }
        ],
        raw: "## Incident #482 Root Cause\n- Edge status: 502 Bad Gateway (84% east origin)\n- Action: standby pool verified 200 OK in sandbox\n- Approval gate: waiting_human_confirm (billing paused = 0.00 RMB)"
      },
      cli: `# 1. 安装 Managed Agents 官方技能\nnpx skills add qiniu/skills --skill managed-agents\n\n# 2. 创建华东区长任务会话（按活跃秒计费）\nexport AGENTAPI_BASE_URL="https://agent.qiniuapi.com"\ncurl -X POST "$AGENTAPI_BASE_URL/v1/sessions" \\\n  -H "x-api-key: $AGENTAPI_API_KEY" \\\n  -H "content-type: application/json" \\\n  -d '{\n    "agent": {"type": "agent", "id": "$AGENT_ID"},\n    "environment_id": "$ENV_ID",\n    "title": "多模态工单值班"\n  }'`
    }
  };

  /* ?page=sandbox 独立承接页演示场景与四语言快速开始 */
  const SANDBOX_SCENARIOS = {
    codeInterpreter: {
      id: "sandbox-python-clean",
      tab: "代码解释器清洗日志",
      title: "在毫秒级隔离沙箱执行 Python 脚本，输出清洗指标与异常明细",
      desc: "适合智能体生成并运行不可信代码，文件与进程严格隔离，任务结束自动回收环境。",
      region: "cn-yangzhou-1",
      bootMs: "180 ms",
      steps: [
        { t: "00:00.1", title: "拉起安全隔离实例", detail: "向 https://cn-yangzhou-1-sandbox.qiniuapi.com 申请 base 模板，180ms 进入 running 状态。" },
        { t: "00:00.6", title: "挂载对象存储日志", detail: "以只读模式将 Kodo 存储桶前缀 logs/2026-12/ 挂载至 /mnt/kodo，零明文凭证落地。" },
        { t: "00:01.8", title: "运行 Python 统计脚本", detail: "执行 pandas 聚合 42,800 条访问日志，识别 3 个高频 502 异常回源节点。" },
        { t: "00:02.4", title: "回传结构化产物并释放", detail: "导出 /workspace/report.json 并支持 --auto-pause 保留现场或立即销毁实例。" }
      ],
      terminalCmds: [
        "$ qshell sandbox create base --region cn-yangzhou-1 --auto-pause  # sb-yz42 running in 180ms",
        "$ qshell sandbox mount sb-yz42 kodo://ops-logs/2026-12 /mnt/kodo --ro  # mounted 42,800 rows",
        "$ qshell sandbox exec sb-yz42 -- python3 /workspace/clean_logs.py  # 3 hot 502 origins found",
        "$ qshell sandbox files pull sb-yz42 /workspace/report.json  # OK · sandbox auto-paused"
      ],
      artifactPreview: {
        title: "/workspace/report.json",
        format: "JSON · 42,800 条日志清洗产物",
        rows: [
          { k: "冷启动耗时", v: "180 ms (cn-yangzhou-1)", ok: true },
          { k: "Kodo 只读挂载", v: "/mnt/kodo · 零明文凭证", ok: true },
          { k: "异常节点定位", v: "3 个高频 502 回源池", ok: false },
          { k: "实例生命周期", v: "--auto-pause 空闲冻结", ok: true }
        ],
        raw: "{\n  \"total_lines\": 42800,\n  \"status_502_ratio\": \"0.84%\",\n  \"top_origins\": [\"east-02\", \"east-07\", \"east-11\"],\n  \"sandbox_status\": \"auto_paused\"\n}"
      }
    },
    terminalBrowser: {
      id: "sandbox-browser-check",
      tab: "终端与浏览器自动化巡检",
      title: "在沙箱内运行 PTY 终端与无头浏览器，自动核验页面渲染与接口",
      desc: "免在业务服务器装浏览器依赖，直接通过 envd 运行时执行命令、截屏与文件读写。",
      region: "cn-yangzhou-1",
      bootMs: "210 ms",
      steps: [
        { t: "00:00.2", title: "创建浏览器预置模板", detail: "从自定义 Snapshot 快照拉起预装运行时的 Agent 沙箱，支持出站域名白名单。" },
        { t: "00:01.1", title: "PTY 终端启动本地检查", detail: "通过 envd 进程管理接口运行巡检脚本，实时返回 stdout/stderr 流式日志。" },
        { t: "00:02.5", title: "无头页面渲染与断言", detail: "分别按 1440x900 与 390x844 验证页面无 404 资源、无横向溢出、核心 CTA 可见。" },
        { t: "00:03.2", title: "产物快照留档", detail: "保存截图与诊断 JSON 至沙箱文件系统供 Managed Agents 统一打包交付。" }
      ],
      terminalCmds: [
        "$ qshell sandbox create browser-snap --egress-allow qiniu.com  # sb-yz88 running in 210ms",
        "$ qshell sandbox pty sb-yz88 -- node /workspace/check_routes.mjs  # streaming stdout...",
        "$ envd exec --viewport 1440x900,390x844 --assert-no-overflow  # 0 404s · 0 overflow PASS",
        "$ qshell sandbox snapshot save sb-yz88 --out /workspace/audit.json  # archived OK"
      ],
      artifactPreview: {
        title: "/workspace/audit.json",
        format: "JSON · 桌面与移动端渲染巡检",
        rows: [
          { k: "快照冷启动", v: "210 ms (browser-snap)", ok: true },
          { k: "网络白名单", v: "出站 CIDR 策略生效", ok: true },
          { k: "双视口断言", v: "1440x900 & 390x844 PASS", ok: true },
          { k: "破图 / 溢出", v: "0 broken · 0px overflow", ok: true }
        ],
        raw: "{\n  \"viewports\": [\"1440x900\", \"390x844\"],\n  \"console_errors\": 0,\n  \"broken_images\": 0,\n  \"cta_visible\": true\n}"
      }
    },
    githubDeploy: {
      id: "sandbox-github-deploy",
      tab: "公开 GitHub 仓库一键部署",
      title: "读取 .qiniu/deploy.yaml 自动构建并暴露可访问 HTTPS 服务地址",
      desc: "直接对接官方示例仓 qiniu/deployment-test，锁定完整 Commit SHA，支持健康检查与启停管理。",
      region: "cn-yangzhou-1",
      bootMs: "异步 Revision",
      steps: [
        { t: "00:01.0", title: "解析仓库配置与锁定 SHA", detail: "读取公开仓库 .qiniu/deploy.yaml（installCommand、startCommand、port、healthcheck）。" },
        { t: "00:06.5", title: "隔离环境安装与构建", detail: "在沙箱中执行 npm ci && npm run build，实时流式输出 Revision 构建日志。" },
        { t: "00:11.2", title: "端口监听与健康检查", detail: "监听 0.0.0.0:4173 并完成 healthcheck 探测，Revision 状态切换为 ready。" },
        { t: "00:12.0", title: "生成公网预览地址", detail: "返回可访问测试 URL，可随时在 LAS Portal 一键停止或删除以控制资源费用。" }
      ],
      terminalCmds: [
        "$ qshell sandbox deploy https://github.com/qiniu/deployment-test.git  # locked commit a84c2f9",
        "$ envd build --cmd \"npm ci && npm run build\"  # dist/ built in 5.4s",
        "$ envd probe http://0.0.0.0:4173/healthz  # 200 OK · revision ready",
        "$ qshell sandbox url rev-4173  # https://rev-4173.cn-yangzhou-1-sandbox.qiniuapi.com"
      ],
      artifactPreview: {
        title: ".qiniu/deploy.yaml → Revision Ready",
        format: "HTTPS Preview · LAS 一键启停",
        rows: [
          { k: "代码仓锁定", v: "qiniu/deployment-test@a84c2f9", ok: false },
          { k: "构建耗时", v: "5.4s (npm ci + build)", ok: true },
          { k: "健康检查", v: "0.0.0.0:4173/healthz 200 OK", ok: true },
          { k: "资源控制", v: "LAS Portal 支持随时停机", ok: true }
        ],
        raw: "revision: rev-4173\nstatus: ready\nport: 4173\npreview_url: https://rev-4173.cn-yangzhou-1-sandbox.qiniuapi.com"
      }
    }
  };

  const SANDBOX_SDKS = {
    qshell: {
      tab: "qshell CLI",
      note: "使用官方 qshell 命令行创建、连接、执行命令、自动暂停及挂载 GitHub 仓库或 Kodo 存储桶。",
      code: `# 1. 安装官方 Agent 沙箱技能\nnpx skills add qiniu/skills --skill qiniu-sandbox\n\n# 2. 配置密钥与华东扬州区域端点\nexport QINIU_SANDBOX_API_KEY="sk-qn-你的API-Key"\nexport QINIU_SANDBOX_API_URL=\\\n"https://cn-yangzhou-1-sandbox.qiniuapi.com"\n\n# 3. 后台创建带自动暂停的隔离沙箱并执行命令\nqshell sandbox create base \\\n  --timeout 300 --auto-pause --detach\nqshell sandbox exec sb-xxxxxxxxxxxx \\\n  -- python3 -c "print('Agent 沙箱就绪')"`
    },
    go: {
      tab: "Go SDK",
      note: "官方 github.com/qiniu/go-sdk/v7/sandbox（需 Go 1.22+），原生支持沙箱创建、命令、文件、PTY 与密钥注入。",
      code: `package main\n\nimport (\n\t"context"\n\t"fmt"\n\t"os"\n\t"time"\n\t"github.com/qiniu/go-sdk/v7/sandbox"\n)\n\nfunc main() {\n\tc, _ := sandbox.NewClient(&sandbox.Config{\n\t\tAPIKey: os.Getenv("QINIU_SANDBOX_API_KEY"),\n\t\tEndpoint: "https://cn-yangzhou-1-sandbox" +\n\t\t\t".qiniuapi.com",\n\t})\n\ttimeout := int32(120)\n\tsb, _, _ := c.CreateAndWait(\n\t\tcontext.Background(),\n\t\tsandbox.CreateParams{\n\t\t\tTemplateID: "base", Timeout: &timeout,\n\t\t},\n\t\tsandbox.WithPollInterval(2*time.Second),\n\t)\n\tdefer sb.Kill(context.Background())\n\tres, _ := sb.Commands().Run(\n\t\tcontext.Background(), "uname -a",\n\t)\n\tfmt.Println(res.Stdout)\n}`
    },
    ts: {
      tab: "Node.js / TypeScript",
      note: "完全兼容标准沙箱代码解释器协议，只需将 API URL 指向七牛扬州或美西接入点即可直接复用。",
      code: `// QINIU_SANDBOX_API_KEY（兼配 E2B_API_KEY）\nimport { Sandbox } from "@e2b/code-interpreter";\n\nconst apiUrl =\n  "https://cn-yangzhou-1-sandbox.qiniuapi.com";\nconst sbx = await Sandbox.create({\n  apiKey: process.env.QINIU_SANDBOX_API_KEY,\n  apiUrl,\n});\nconst res = await sbx.runCode(\n  'print("hello from qiniu sandbox")'\n);\nconsole.log(res.logs.stdout);\nawait sbx.kill();`
    },
    python: {
      tab: "Python SDK",
      note: "适合数据分析、自动化测试与智能体代码执行，支持持久化快照与目录读写。",
      code: `import os\nfrom e2b_code_interpreter import Sandbox\n\n# 指向七牛 Agent 沙箱中国（扬州1）接入点\nsbx = Sandbox(\n    api_key=os.environ["QINIU_SANDBOX_API_KEY"],\n    api_url=(\n        "https://cn-yangzhou-1-sandbox"\n        ".qiniuapi.com"\n    ),\n)\ncode = "import sys; print('Py', sys.version[:6])"\nprint(sbx.run_code(code).logs)\nprint(sbx.files.list("/"))\nsbx.kill()`
    }
  };

  /* ?page=managed-agents 任务模板 */
  const AGENT_TEMPLATES = {
    codeReview: {
      id: "code-review",
      tab: "代码仓缺陷巡检与补测",
      title: "拉取最新提交，在 Agent 沙箱自动跑单测并输出修复补丁",
      desc: "任务提交后由 Managed Agents 异步托管执行，即便关闭浏览器也会跑完并推送结果到群或工单。",
      steps: [
        { t: "00:01", title: "创建智能体与云端环境", detail: "调用 POST /v1/agents 与 /v1/environments，Vault 按会话注入代码仓只读令牌。" },
        { t: "00:04", title: "创建会话并投递任务", detail: "POST /v1/sessions 与 /events 检出 14 个变更文件，定位 2 处空指针与 1 条失效链。" },
        { t: "00:11", title: "Agent 沙箱内执行测试", detail: "自动补写 3 条单元测试，全量 48 项断言通过，按活跃秒 usage.active_seconds 计费。" },
        { t: "00:15", title: "产出持久化回执", detail: "SSE 事件流返回 session.status_idle，输出可下载 Diff 文件与 Webhook 通知。" }
      ],
      terminalCmds: [
        "$ curl -X POST https://agent.qiniuapi.com/v1/sessions  # ses_cr01 created (vault injected)",
        "$ sse.recv event=agent.tool_use tool=repo_scan  # 14 files scanned · 3 defects located",
        "$ sse.recv event=sandbox.exec cmd=\"go test ./...\"  # +3 tests · 48/48 PASS (active 11s)",
        "$ sse.recv event=session.status_idle  # usage.active_seconds=15 · idle_cost=0.00 RMB"
      ],
      artifactPreview: {
        title: "/mnt/session/outputs/pr-review.diff",
        format: "SSE 持久化交付 · 断点续跑",
        rows: [
          { k: "托管端点", v: "https://agent.qiniuapi.com", ok: false },
          { k: "缺陷定位", v: "2 处空指针 + 1 条失效链", ok: false },
          { k: "沙箱回归断言", v: "48 / 48 PASS (+3 单测)", ok: true },
          { k: "计费口径", v: "active_seconds=15 · 公测 ¥0", ok: true }
        ],
        raw: "event: session.status_idle\nusage.active_seconds: 15\nartifact: /mnt/session/outputs/pr-review.diff\nwebhook_status: 200 OK"
      },
      cli: `# 1. 一键安装官方 Managed Agents 技能\nnpx skills add qiniu/skills --skill managed-agents\n\n# 2. 华东网关直调创建会话\nexport AGENTAPI_BASE_URL="https://agent.qiniuapi.com"\ncurl -X POST "$AGENTAPI_BASE_URL/v1/sessions" \\\n  -H "x-api-key: $AGENTAPI_API_KEY" \\\n  -H "content-type: application/json" \\\n  -d '{\n    "agent": {"type": "agent", "id": "$AGENT_ID"},\n    "environment_id": "$ENV_ID",\n    "title": "代码仓巡检"\n  }'`,
      duration: "10 小时免费",
      cost: "¥0.008333 / 分钟"
    },
    ticketOps: {
      id: "ops-triage",
      tab: "值班工单排查与回执生成",
      title: "自动关联日志与知识库，定位根因并起草确认回执",
      desc: "敏感变更工具默认开启人工确认放行，等待人工确认期间不计入活跃运行时长。",
      steps: [
        { t: "00:01", title: "接入只读工单源", detail: "读取新进工单上下文，联动 X-Fetch 与知识库检索历史同类故障。" },
        { t: "00:05", title: "交叉核查运行指标", detail: "比对边缘状态码与回源耗时，定位 302 兜底导致缓存失真。" },
        { t: "00:09", title: "触发人工确认门禁", detail: "涉及刷新缓存操作，暂停等待确认（等待时段 0 元不计费）。" },
        { t: "00:12", title: "写入处理纪要", detail: "沉淀排查结论到跨会话 Memory，导出 Raw JSONL 供审计复核。" }
      ],
      terminalCmds: [
        "$ curl -X POST https://agent.qiniuapi.com/v1/sessions  # ses_ops09 ticket #8841 attached",
        "$ sse.recv event=agent.tool_use tool=edge_metrics  # 302 fallback cache drift confirmed",
        "$ sse.recv event=approval.required tool=purge_cdn  # waiting human · billing paused 0.00 RMB",
        "$ sse.recv event=session.memory_saved  # exported /outputs/triage-8841.jsonl"
      ],
      artifactPreview: {
        title: "/mnt/session/outputs/triage-8841.jsonl",
        format: "JSONL · 审批门禁与审计回执",
        rows: [
          { k: "故障根因", v: "302 兜底导致边缘缓存失真", ok: false },
          { k: "敏感操作门禁", v: "purge_cdn 需人工确认放行", ok: true },
          { k: "等待审批计费", v: "¥0.00 (仅计活跃执行秒)", ok: true },
          { k: "跨会话沉淀", v: "Memory + Raw JSONL 已归档", ok: true }
        ],
        raw: "{\"ticket\":\"#8841\",\"root_cause\":\"302_fallback_drift\",\"approval\":\"required\",\"wait_billing_rmb\":0.00}"
      },
      cli: `# 订阅会话 SSE 事件流（华东接口）\nBASE="https://agent.qiniuapi.com/v1/sessions"\ncurl --no-buffer \\\n  "$BASE/$SESSION_ID/events/stream" \\\n  -H "x-api-key: $AGENTAPI_API_KEY"\n\n# 控制台直接配置 Webhook 验签通知\n# portal.qiniu.com/agentapi?template=ops-triage`,
      duration: "等待确认 0 元",
      cost: "30 分钟约 ¥0.25"
    },
    dailyBrief: {
      id: "daily-brief",
      tab: "多源动态 X-Fetch 抓取与晨报",
      title: "按 Cron 定时异步执行，跨源核对事实并交付结构化日报",
      desc: "结合 X-Fetch 网页抽取与 Deployments 定时调度，无人值守稳定产出可下载报告文件。",
      steps: [
        { t: "00:01", title: "定时任务唤醒", detail: "08:00 自动拉起独立隔离环境，加载上次执行增量游标。" },
        { t: "00:06", title: "X-Fetch 并发抓取与去重", detail: "经 https://xfetch.qiniuapi.com 抓取 18 个官方更新源，去重归并出 6 条高价值变动。" },
        { t: "00:13", title: "事实核对与提炼", detail: "附带原始发布链接与影响面评估，过滤无效营销水文。" },
        { t: "00:16", title: "文件归档并推送", detail: "保存 Markdown 至 /mnt/session/outputs/ 并触发 Webhook 群推送。" }
      ],
      terminalCmds: [
        "$ cron.trigger schedule=\"0 8 * * *\" session=ses_brief  # resumed incremental cursor",
        "$ xfetch extract --sources 18 --dedupe  # 18 sources -> 6 verified updates (5.2s)",
        "$ maas verify --citations strict  # 6/6 source URLs checked OK",
        "$ agentctl webhook push --file /mnt/session/outputs/brief.md  # delivered · active 16s"
      ],
      artifactPreview: {
        title: "/mnt/session/outputs/brief.md",
        format: "Markdown · Cron 定时晨报交付",
        rows: [
          { k: "调度触发", v: "每日 08:00 无人值守唤醒", ok: true },
          { k: "X-Fetch 去重", v: "18 官方源 → 6 条有效变动", ok: true },
          { k: "引用核验", v: "100% 附带原始官方链接", ok: true },
          { k: "活跃秒计量", v: "active_seconds=16 · 公测 ¥0", ok: true }
        ],
        raw: "# Daily Cloud Brief (08:00)\n- Sources fetched: 18 | Verified deltas: 6\n- Output: /mnt/session/outputs/brief.md\n- Webhook push: 200 OK"
      },
      cli: `# 向定时会话发送 X-Fetch 晨报指令\nBASE="https://agent.qiniuapi.com/v1/sessions"\ncurl -X POST "$BASE/$SESSION_ID/events" \\\n  -H "x-api-key: $AGENTAPI_API_KEY" \\\n  -H "content-type: application/json" \\\n  -d '{\n    "events": [{\n      "type": "user.message",\n      "content": [{\n        "type": "text",\n        "text": "X-Fetch 汇总今日更新 -> brief.md"\n      }]\n    }]\n  }'`,
      duration: "10 小时免费",
      cost: "按活跃秒数计量"
    }
  };

  /* ?page=maas-api 国内七大旗舰模型家族（含数值遥测与百万 Token 单价字段） */
  const MAAS_MODELS = {
    deepseek: {
      tab: "DeepSeek",
      id: "deepseek-v4.1-flash",
      context: "128K",
      ttft: "0.42s",
      ttftMs: 420,
      tps: "88 tok/s",
      tpsNum: 88,
      priceIn: 1.0,
      priceOut: 2.0,
      estCost: "¥0.0014",
      reply: "已完成日志异常聚类：过去 10 分钟 502 错误集中于华东回源节点，占比 84%。建议先切备用源站池，再排查上游 Keep-Alive 超时配置。附带 3 条可直接执行的校验命令。",
      useCase: "高频推理、代码生成、日志排查与高性价比批量任务"
    },
    glm: {
      tab: "GLM",
      id: "glm-5.4",
      context: "256K",
      ttft: "0.51s",
      ttftMs: 510,
      tps: "76 tok/s",
      tpsNum: 76,
      priceIn: 2.5,
      priceOut: 10.0,
      estCost: "¥0.0021",
      reply: "已提取合同条款中的 3 处关键交付风险：第 4.2 条未限定回源缓存刷新时效、第 7.1 条验收口径缺少错误率阈值、附件二报价表未区分闲时与高峰计费倍率。",
      useCase: "中文长文档审阅、工具调用与复杂业务流程编排"
    },
    kimi: {
      tab: "Kimi",
      id: "kimi-k3.1-pro",
      context: "256K",
      ttft: "0.58s",
      ttftMs: 580,
      tps: "72 tok/s",
      tpsNum: 72,
      priceIn: 4.0,
      priceOut: 16.0,
      estCost: "¥0.0026",
      reply: "跨 6 个源码模块核对完成：鉴权中间件在路径含 URL 编码字符时跳过了黑名单匹配。建议在匹配前统一执行一次安全解码与小写归一化，并补充对应回归测试。",
      useCase: "超长上下文跨文件分析、深度代码重构与长文档问答"
    },
    minimax: {
      tab: "MiniMax",
      id: "minimax-m4",
      context: "1M",
      ttft: "0.49s",
      ttftMs: 490,
      tps: "82 tok/s",
      tpsNum: 82,
      priceIn: 2.0,
      priceOut: 8.0,
      estCost: "¥0.0019",
      reply: "已结合整库 320 份接口说明与图像截图生成多模态排查报告：移动端结算按钮在 390px 宽度下被悬浮层遮挡，根因为底部安全区高度未预留足够内边距。",
      useCase: "1M 超长上下文多模态理解、长周期智能体与交互文案"
    },
    qwen: {
      tab: "Qwen",
      id: "qwen3-coder-plus",
      context: "256K",
      ttft: "0.45s",
      ttftMs: 450,
      tps: "84 tok/s",
      tpsNum: 84,
      priceIn: 1.8,
      priceOut: 6.0,
      estCost: "¥0.0017",
      reply: "已将 12 份接口 JSON Schema 转为强类型 Go 结构体与单元测试，并补齐字段缺失时的安全默认值与错误码映射。",
      useCase: "工程代码生成、结构化 JSON 输出与多语言业务研发"
    },
    doubao: {
      tab: "Doubao",
      id: "doubao-seed-1.6-pro",
      context: "256K",
      ttft: "0.47s",
      ttftMs: 470,
      tps: "80 tok/s",
      tpsNum: 80,
      priceIn: 1.5,
      priceOut: 5.0,
      estCost: "¥0.0018",
      reply: "已把 3,600 条客服会话按退款、发票、权限配置三类意图聚类，并自动生成可直接导入知识库的 18 组标准问答对。",
      useCase: "高频客服问答、内容理解与企业知识库检索增强"
    },
    step: {
      tab: "Step",
      id: "step-5",
      context: "1M",
      ttft: "0.54s",
      ttftMs: 540,
      tps: "74 tok/s",
      tpsNum: 74,
      priceIn: 3.0,
      priceOut: 12.0,
      estCost: "¥0.0022",
      reply: "已解析输入视频关键帧与语音轨：00:42 至 01:18 画面出现接口报错弹窗，建议将该时段切分为复现片段并同步提取错误码写入缺陷单。",
      useCase: "文本、图像与视频多模态理解、专业办公与长文档总结"
    }
  };

  /* ?page=ai-coding 官方支持的 6 款 AI 编程工具 */
  const CODING_TOOLS = {
    roocline: {
      tab: "Roo Code / Cline / Kilo",
      hint: "VS Code 插件选择 OpenAI Compatible，填入官方网关 https://api.qnaigc.com/v1 与 Token Plan 专用 Key 即可秒切国产编程旗舰模型。",
      archModel: "kimi-k3.1-pro",
      fastModel: "deepseek-v4.1-flash",
      renderConfig: function (model) {
        return `{\n  "apiProvider": "openai",\n  "openAiBaseUrl": "https://api.qnaigc.com/v1",\n  "openAiApiKey": "sk-qn-你的TokenPlan专用Key",\n  "openAiModelId": "${model}",\n  "promptCaching": true\n}`;
      }
    },
    opencode: {
      tab: "OpenCode / Aider",
      hint: "终端环境变量指向 https://api.qnaigc.com/v1，一套 Key 支持在 OpenCode 与 Aider 间自由切换模型与长会话缓存。",
      archModel: "glm-5.4",
      fastModel: "deepseek-v4.1-flash",
      renderConfig: function (model) {
        return `# OpenCode / Aider 终端接入\nexport OPENAI_API_BASE="https://api.qnaigc.com/v1"\nexport OPENAI_API_KEY="sk-qn-你的TokenPlan专用Key"\n\n# 按任务复杂度随时切模型，无需更换密钥\nopencode --model ${model}\n# 或使用 Aider：\naider --model openai/${model}`;
      }
    },
    goose: {
      tab: "Goose",
      hint: "Goose 配置 OpenAI 兼容协议指向 https://api.qnaigc.com/v1，自动享受 18:00 至次日 08:00 闲时 ×0.3 倍率优惠。",
      archModel: "qwen3-coder-plus",
      fastModel: "deepseek-v4.1-flash",
      renderConfig: function (model) {
        return `# ~/.config/goose/config.yaml\nGOOSE_PROVIDER: openai\nOPENAI_HOST: https://api.qnaigc.com/v1\nOPENAI_API_KEY: sk-qn-你的TokenPlan专用Key\nGOOSE_MODEL: ${model}\n# 18:00 至次日 08:00 指定型号自动触发 ×0.3 闲时积分倍率`;
      }
    }
  };

  const PRICING_DATA = {
    personal: {
      note: "个人起步档（首月 ¥79）为原型口径，最终定价、可用模型范围与续费规则待业务核定并以正式购买页为准。",
      plans: [
        {
          name: "个人入门（原型口径待业务核定）",
          fit: "个人开发者日常 AI 编程尝鲜与脚本提效",
          prices: { month: "¥79", quarter: "¥285", year: "¥1,069" },
          unit: { month: "/ 首月", quarter: "/ 季", year: "/ 年" },
          renew: { month: "次月续费 ¥99 / 月，可随时取消", quarter: "约 ¥95 / 月，按季结算", year: "约 ¥89 / 月，按年结算" },
          specs: [
            "月额度 4,950 万积分，周额度 1,650 万积分",
            "1 个 Token Plan 专用 Key 聚合多款国产编程模型",
            "18:00 至次日 08:00 指定型号闲时 ×0.3 倍率",
            "订阅额度独立核算，用尽不误扣按量余额"
          ]
        },
        {
          name: "OPC 菁英 Lite",
          fit: "高频编码、全栈独立开发者与小型技术团队",
          featured: true,
          prices: { month: "¥999", quarter: "¥2,810", year: "¥10,490" },
          unit: { month: "/ 月", quarter: "/ 季", year: "/ 年" },
          renew: { month: "按月自动续费，可随时取消", quarter: "约 ¥937 / 月，按季结算", year: "约 ¥874 / 月，按年结算" },
          specs: [
            "月额度 3.12 亿积分，周额度 7,204 万积分",
            "长会话提示缓存优化，高频重构更省额度",
            "聚合 DeepSeek、GLM、Kimi、MiniMax、Qwen 随时切换",
            "支持标准发票与控制台明细账单核对"
          ]
        },
        {
          name: "OPC 菁英 Pro",
          fit: "高强度多项目并行开发与自动化批处理",
          prices: { month: "¥1,999", quarter: "¥5,597", year: "¥20,790" },
          unit: { month: "/ 月", quarter: "/ 季", year: "/ 年" },
          renew: { month: "按月自动续费，可随时取消", quarter: "约 ¥1,866 / 月，按季结算", year: "约 ¥1,733 / 月，按年结算" },
          specs: [
            "月额度 6.66 亿积分，周额度 15,377 万积分",
            "更高并发配额保障，适配多智能体协同编码",
            "包年叠加闲时 ×0.3 倍率最高可省 70% 对应积分",
            "提供专属企微顾问与迁移协助"
          ]
        }
      ]
    },
    enterprise: {
      note: "企业高并发订阅 ¥1,999/月起，支持对公付款、专票开具与多成员配额管理；首月专享价资格以业务最终确认为准。",
      plans: [
        {
          name: "Enterprise S",
          fit: "企业研发集成与内部提效工具（10 至 30 人）",
          prices: { month: "¥1,999", quarter: "¥8,097", year: "¥28,790" },
          unit: { month: "/ 首月", quarter: "/ 季", year: "/ 年" },
          renew: { month: "企业认证专享首月价（原价 ¥2,999 / 月）", quarter: "约 ¥2,699 / 月，支持对公付款", year: "约 ¥2,399 / 月，支持包年折扣" },
          specs: [
            "月额度约 10.7 亿积分，周额度约 24,717 万积分",
            "统一接入国产旗舰编程与推理模型，防单厂商限流",
            "支持团队级 API Key 隔离与用量审计",
            "包年叠加 18:00 至次日 08:00 闲时低至 1.2 折"
          ]
        },
        {
          name: "Enterprise M",
          fit: "中高频研发团队与 SaaS 辅助功能（30 至 100 人）",
          featured: true,
          prices: { month: "¥4,999", quarter: "¥13,497", year: "¥47,990" },
          unit: { month: "/ 月", quarter: "/ 季", year: "/ 年" },
          renew: { month: "6 折企业订阅价，支持对公专票", quarter: "约 ¥4,499 / 月，按季结算", year: "约 ¥3,999 / 月，按年结算" },
          specs: [
            "月额度约 20.8 亿积分，周额度约 48,067 万积分",
            "高并发稳定响应，支持 Roo Code / Cline / Kilo / OpenCode / Aider / Goose",
            "多模型容灾切换，避免单一模型限流卡死研发",
            "配备企业 SLA 保障与 FDE 架构师接入辅导"
          ]
        },
        {
          name: "企业专属定制",
          fit: "大型研发组织、专属通道与混合云 VPC 需求",
          prices: { month: "按需报价", quarter: "按需报价", year: "按需报价" },
          unit: { month: "", quarter: "", year: "" },
          renew: { month: "1 对 1 评估并发峰值、模型清单与合规要求", quarter: "支持季度对公结算", year: "支持年度框架协议" },
          specs: [
            "支持独享推理实例与更高吞吐配额",
            "支持自有 VPC 专线接入与数据留存隔离",
            "可按组织部门拆分成本中心与子账号额度",
            "专属 FDE 顾问与 7x24 小时响应"
          ]
        }
      ]
    }
  };

  /* Proposal 四项正交规则与 LiveDemo 1:1 映射表（?view=compare） */
  const MS3_DIRECTIVES = [
    {
      ref: "规则 1 · 免登录承接",
      directive: "顶栏优惠活动改 #c2410c，Slide 1 落 /ai/agentic-cloud 免登录试跑 3 类业务样板并明示时长/金额，分流 4 张单品页",
      evidence: "#3637：461 点体验 → 425 进控台仅 15.3% 看引导、0.5% 进创建；Slide 2 未登录撞 SSO；Slide 3 落 ¥1,999 企业区",
      demoEntry: "?page=agentic-cloud 业务样板免登录实跑 + 4 张核心单品页 + 顶栏 #c2410c 促销色 + SSO redirect_url 意图透传",
      action: { type: "page", page: "agentic-cloud" },
      btnText: "看首屏免登录承接"
    },
    {
      ref: "规则 2 · 两级留资",
      directive: "一级手机号领首单基础包；二级填企业邮箱或企业名+域名（滤公共邮箱与占位词）解锁全额包并同步 CRM 供 FDE 外呼",
      evidence: "#3637 注册页 47.3%（89/188）未输手机号流失；未分层敞开送大包易被散户耗尽且 FDE 外呼前缺企业情报",
      demoEntry: "转化抽屉与侧栏均实现一级/二级分层 + lead.org_filter 拦截公共邮箱（试填 test@qq.com vs nebula.cn）+ 算账/试跑/建 Key 平铺企微码",
      action: { type: "open-modal", kind: "agentic" },
      btnText: "试两级分层与过滤"
    },
    {
      ref: "规则 3 · 单栏与 #3609 KV",
      directive: "全站仅设右侧单一可收起侧栏，显式区分官方免费咨询与沙箱实跑（耗用户额度）；4 个 lead.* 键走 #3609 预览发布免发版",
      evidence: "避免双悬浮框混淆扣费归属；运营调停留秒数、两级文案、邮箱过滤与企微活码不依赖前端排期发版",
      demoEntry: "右侧单栏双态胶囊 + 划词 4-80 字免费解释 + 底部 #3609 KV 预览台（含单会话最多主动提示 1 次防骚扰锁）",
      action: { type: "open-ops-debug" },
      btnText: "试 #3609 KV 预览台"
    },
    {
      ref: "规则 4 · 口径与单页止损",
      directive: "先修 $referrer 自指并补 API/CLI 激活；测 3 天注册输入率（<65% 停主动提示）；单页灰度 7 天 ≥300 样本按有效企业率 ≥8% 止损",
      evidence: "#3637 产品页 $referrer 全指自身（86/461）；拒绝五页一锅端盲上，确保单页数据闭合后再扩量",
      demoEntry: "本页顶部单页灰度与硬数字止损看板 + 5 路由 SSO 意图透传与单会话漏斗事件对照表",
      action: { type: "page", page: "managed-agents" },
      btnText: "看首轮灰度单页"
    }
  ];

  const COMPARE_DATA = {
    "agentic-cloud": {
      title: "Agentic Cloud 全栈总览页（Slide 1 免登录业务承接）",
      before: [
        { h: "首页第一屏号称 Agentic Cloud，点进去只落单点 Managed Agents 静态页", p: "新访客看不到业务结果与 X-Fetch、企业级 MaaS、Agent 沙箱、Managed Agents 如何省事协同，看完即离开。" },
        { h: "顶栏「优惠活动」与常规导航同色，缺少视觉层次", p: "促销入口和普通产品导航同为 #172640，重点活动识别效率低。" },
        { h: "首访没有免费算账/划词咨询入口，也无两级企业留资承接", p: "高意向企业访客关闭页面后直接失联，FDE 外呼前对客户一无所知。" }
      ],
      after: [
        { h: "首屏 3 类业务样板免登录试跑 + 时长/人民币透明账单", p: "1 分钟点出竞品比对、代码巡检、工单值班真实流程，直接标明公测 10 小时免费、华东标准型 ¥0.008333/分钟（30 分钟约 ¥0.25，空闲 0 元）。" },
        { h: "顶栏「优惠活动」独立暖橙红 #c2410c + 全站术语统一", p: "按需分流 Managed Agents、Agent 沙箱、企业级 MaaS 与 AI 编程四张核心单品页。" },
        { h: "两级分层留资 + 右侧单栏助手 + #3609 4 个免发版 KV 键", p: "手机号领首单基础包、填真实企业域名解锁全额企业包并推 FDE 情报，算账/试跑/建 Key 三节点直出企微码。" }
      ]
    },
    "managed-agents": {
      title: "Managed Agents 承接页（首轮单页灰度 7 天 ≥300 样本目标页）",
      before: [
        { h: "进控制台后 84.7% 未看 Quick Start（#3637 实测）", p: "12-23 至 12-27 共 461 人点「立即体验」，425 人进控制台（92.2%），仅 65 人浏览 Quick Start（15.3%），仅 2 人访问创建页（0.5%）。" },
        { h: "注册页 47.3% 在输手机号前直接流失", p: "188 人到达注册页，89 人未触发手机号输入。未先看到结果与免费额度就撞注册墙，心理负担重。" },
        { h: "二级页 $referrer 自指，归因底数失真", p: "461 点击仅 86 人关联前序 PV，且缺 API/CLI 激活与有效企业留资事件。" }
      ],
      after: [
        { h: "首屏前置 3 套免登录任务样板 + 人民币/时长透明计费", p: "明示公测至 2027-02-28 最高 10 小时免费时长、华东标准型 ¥0.008333/分钟（30 分钟约 ¥0.25）、按 usage.active_seconds 计费、空闲 0 元。" },
        { h: "一级首单基础包降注册流失，二级企业域名解锁全额包供 FDE 外呼", p: "过滤公共免费邮箱与占位词，登录经 sso.qiniu.com redirect_url 直落控制台对应模板。" },
        { h: "先校准分母并单页跑 7 天 ≥300 样本", p: "有效企业率 ≥8% 且首窗加微率 +≥3pct 方扩量，否则停主动提示重调分层门槛。" }
      ]
    },
    "sandbox": {
      title: "Agent 沙箱核心承接页（补齐安全隔离执行承接）",
      before: [
        { h: "缺乏独立免登录体验承接页，散落在文档站栏目深处", p: "访客找不到交互式演示、四语言 SDK 速查与公开仓库一键部署体验。" },
        { h: "外部资源挂载与密钥安全注入等核心差异点未透出", p: "Kodo 挂载、GitHub 快照与自动暂停等企业刚需藏在长文档内。" }
      ],
      after: [
        { h: "首屏内置 3 场景沙箱演示 + 四语言 SDK 一键切换", p: "提供 qshell / Go / TypeScript / Python 真实代码与 npx skills add qiniu/skills --skill qiniu-sandbox。" },
        { h: "CTA 经 SSO 透传模板参数直达控制台 + 两级留资", p: "清晰标注 QINIU_SANDBOX_API_KEY 与扬州/美西双区接入，企业留资直连 FDE。" }
      ]
    },
    "maas-api": {
      title: "企业级 MaaS 承接页（解除冷登录墙与流程倒挂）",
      before: [
        { h: "首页点「获取 API KEY」未登录直撞 SSO 登录墙", p: "冷访客未见模型效果与延迟就被强拦登录，跳出严重。" },
        { h: "流程倒挂：先让买套餐，再让建 API Key，且含 10.24-12.31 过期活动块", p: "一次测试都没跑通就被催买资源包，页面残留到期活动影响可信度。" }
      ],
      after: [
        { h: "未登录先落 /ai#quickstart 试跑七大国产旗舰模型与 3 行迁移代码", p: "覆盖 DeepSeek、GLM、Kimi、MiniMax、Qwen、Doubao、Step，统一入口 https://api.qnaigc.com/v1。" },
        { h: "已登录直跳 api-key；未登录一级领首单包，填企业域名解锁企业大包", p: "撤掉过期活动块，建 Key 完成后平铺企微顾问二维码承接并发扩容。" }
      ]
    },
    "ai-coding": {
      title: "AI 编程与 Token Plan 承接页（消除 ¥1,999 门槛墙）",
      before: [
        { h: "直接落到企业订阅半腰，满屏 ¥1,999 与难懂积分墙", p: "个人与小团队开发者一进门就被千元企业月费劝退。" },
        { h: "未突出 1 把 Key 聚合多款国产编程模型与 6 款合规工具配置", p: "访客不清楚如何配置 Roo Code、Cline、Kilo、OpenCode、Aider、Goose，也不清楚闲时 0.3 倍规则。" }
      ],
      after: [
        { h: "首屏 30 秒工具配置生成器（覆盖 6 款官方文档支持工具）", p: "一键复制接入片段，1 把 Key 随时切换多款国产旗舰编程模型。" },
        { h: "默认亮个人起步档（首月 ¥79 草案待拍板）一键切企业 ¥1,999/月起", p: "24 小时闲时时间轴讲清 18:00–08:00 ×0.3 倍率与独立 Key 隔离，选档后平铺企微报价码。" }
      ]
    }
  };

  /* 首访单会话 5 个业务转化阶段（面向运营与客户，无二进制位暴露） */
  const VISITOR_STAGES = [
    { key: "pricingStay", label: "价格区停留" },
    { key: "tried", label: "完成页内试跑" },
    { key: "tier1", label: "一级首单包" },
    { key: "tier2", label: "二级有效企业" },
    { key: "wecom", label: "首窗加企微" }
  ];

  /* #3609 页面声明的 4 个免发版运营配置键默认值 */
  const OPS_KV_DEFAULTS = {
    "lead.pricing_stay": {
      staySec: 15,
      greeting: "看到你正在对比价格。把日调用量或并发人数发给我，10 秒帮你算清按量、闲时 ×0.3 与分钟计费哪档更省。"
    },
    "lead.trial_tiers": {
      tier1Label: "一级首单基础包（手机号秒领：30 分钟首单试跑 / 300 万体验 Token）",
      tier2Label: "公测 10h 全额免费时长 + 1,200 万企业体验包"
    },
    "lead.org_filter": {
      blockedEmailDomains: ["qq.com", "163.com", "126.com", "gmail.com", "outlook.com", "hotmail.com", "foxmail.com", "icloud.com", "sina.com", "sohu.com"],
      blockedPlaceholders: ["个人", "测试", "test", "demo", "无", "没有", "随便", "123", "aaa", "none", "null"],
      fdeRouteTag: "FDE-Agentic-首窗高优"
    },
    "lead.wecom_qr": {
      maxProactivePerSession: 1,
      advisorByPage: {
        "agentic-cloud": "企微 FDE 架构师 · Agentic Cloud 专线",
        "managed-agents": "企微 FDE 架构师 · Managed Agents 专线",
        "sandbox": "企微 FDE 架构师 · Agent 沙箱专线",
        "maas-api": "企微 FDE 架构师 · 企业级 MaaS 专线",
        "ai-coding": "企微 FDE 架构师 · AI 编程团队订阅专线"
      }
    }
  };

  /* 依据 #3609 lead.org_filter 规则校验有效企业留资，防公共邮箱与占位词污染 FDE 线索 */
  function validateEnterpriseLead(rawInput, filterCfg) {
    const val = (rawInput || "").trim();
    if (!val) {
      return { valid: false, reason: "empty", message: "未填写企业信息：已先发放一级首单基础包，随时可补企业邮箱或公司官网域名解锁全额企业包。" };
    }
    const lower = val.toLowerCase();
    const placeholders = (filterCfg && filterCfg.blockedPlaceholders) || OPS_KV_DEFAULTS["lead.org_filter"].blockedPlaceholders;
    for (let i = 0; i < placeholders.length; i += 1) {
      if (lower === placeholders[i] || (val.length <= 4 && lower.indexOf(placeholders[i]) !== -1)) {
        return {
          valid: false,
          reason: "placeholder",
          message: "命中 lead.org_filter 占位词拦截（「" + val + "」）：不计入有效企业线索，已发放一级首单基础包；填写真实企业邮箱或「企业全称 + 官网域名」即可解锁二级全额包。"
        };
      }
    }
    const blockedDomains = (filterCfg && filterCfg.blockedEmailDomains) || OPS_KV_DEFAULTS["lead.org_filter"].blockedEmailDomains;
    const emailMatch = lower.match(/^[^\s@]+@([a-z0-9.-]+\.[a-z]{2,})$/i);
    if (emailMatch) {
      const domain = emailMatch[1];
      for (let j = 0; j < blockedDomains.length; j += 1) {
        if (domain === blockedDomains[j] || domain.endsWith("." + blockedDomains[j])) {
          return {
            valid: false,
            reason: "public_email",
            message: "命中 lead.org_filter 公共邮箱过滤（@" + domain + "）：已先发放一级首单基础包（不计入 FDE 企业线索）；改用公司企业邮箱或补充公司官网域名即可当场解锁二级全额企业包。"
          };
        }
      }
      return { valid: true, normalized: val, domain: domain };
    }
    const domainMatch = lower.match(/([a-z0-9-]+\.(?:com|cn|io|ai|net|org|co|tech|cloud|top|dev|app))/i);
    if (domainMatch) {
      const d = domainMatch[1];
      for (let k = 0; k < blockedDomains.length; k += 1) {
        if (d === blockedDomains[k]) {
          return {
            valid: false,
            reason: "public_domain",
            message: "命中 lead.org_filter 公共域名过滤（" + d + "）：已发放一级首单基础包；请填写贵司自有官网域名或企业邮箱解锁二级全额包。"
          };
        }
      }
      return { valid: true, normalized: val, domain: d };
    }
    if (val.length >= 4 && /[\u4e00-\u9fa5]{2,}/.test(val) && /(科技|网络|信息|数据|智能|云|软件|技术|有限|集团|股份|电商|传媒|互动|实验室)/.test(val)) {
      return { valid: true, normalized: val, domain: "待补充官网域名" };
    }
    return {
      valid: false,
      reason: "incomplete",
      message: "请填写完整企业邮箱（如 ops@company.cn）或「公司名称 + 官网域名」（如 星云科技 / nebula.cn），核验通过后当场解锁二级全额企业包并同步 FDE 顾问。"
    };
  }

  /* 根据 #3609 4 个配置键与首访阶段计算运营触达动作（严格执行单会话主动提示 ≤1 次） */
  function evaluateLeadTouchpoint(eventName, ctx, kvCfg, visitor) {
    const stayCfg = kvCfg["lead.pricing_stay"];
    const tierCfg = kvCfg["lead.trial_tiers"];
    const qrCfg = kvCfg["lead.wecom_qr"];
    const maxPro = qrCfg.maxProactivePerSession || 1;
    const advisorTitle = (qrCfg.advisorByPage && qrCfg.advisorByPage[ctx.page]) || "企微 FDE 架构师 · 专属通道";

    if (eventName === "pricing_dwell") {
      if (visitor.proactiveShownCount >= maxPro) {
        return {
          kind: "throttled",
          kvKey: "lead.wecom_qr",
          title: "已命中单会话防骚扰上限（最多主动提示 " + maxPro + " 次）",
          text: "当前首访会话已主动提示过 " + visitor.proactiveShownCount + " 次，按 lead.wecom_qr 频控规则拦截重复气泡，避免打扰访客（点底部「重置首访会话」可重新演示）。"
        };
      }
      return {
        kind: "bubble",
        kvKey: "lead.pricing_stay",
        stageKey: "pricingStay",
        consumeProactive: true,
        title: "命中 #3609 配置键 lead.pricing_stay（停留 " + stayCfg.staySec + " 秒）",
        text: stayCfg.greeting
      };
    }

    if (eventName === "post_try_enterprise") {
      if (visitor.stages.tier2) {
        return {
          kind: "note",
          kvKey: "lead.trial_tiers",
          stageKey: "tried",
          title: "已完成二级有效企业留资",
          text: "当前会话已验证企业「" + visitor.enterpriseName + "」并同步至 FDE 队列，不再重复弹出升档卡片。"
        };
      }
      return {
        kind: "card",
        cardType: "enterprise_upgrade",
        kvKey: "lead.trial_tiers + lead.org_filter",
        stageKey: "tried",
        title: "试跑完成 → 触发二级企业升档（优先拉升首窗有效企业率）",
        text: "首单试跑已跑通。补齐真实企业邮箱或「企业名 + 官网域名」（过滤公共邮箱与占位词），即可当场解锁「" + tierCfg.tier2Label + "」，并把本次试跑场景同步给线上 FDE 架构师。"
      };
    }

    if (eventName === "post_cost_wecom") {
      if (visitor.stages.wecom) {
        return {
          kind: "note",
          kvKey: "lead.wecom_qr",
          title: "已完成首窗企微建联",
          text: "当前会话已添加 " + advisorTitle + "，保持安静不重复弹码。"
        };
      }
      return {
        kind: "card",
        cardType: "wecom_qr",
        kvKey: "lead.wecom_qr",
        advisorTitle: advisorTitle,
        title: "高意向完成节点 → 平铺分业务线企微活码（优先拉升首窗加微率）",
        text: "已为你生成当前选型与月费测算。微信直扫下方 " + advisorTitle + " 二维码（PC 扫码登录用户请在手机端一气呵成加微，防切回电脑熄屏流失）。"
      };
    }

    return { kind: "noop" };
  }

  /* 官网统一 Agent 边界库路由规则（#098-#100, #133-#146） */
  function routeAgentQuery(rawText, pageKey, isSelection) {
    const q = (rawText || "").trim();
    const sandboxTriggers = /沙箱|跑\s*python|清洗日志|执行代码|运行脚本|x-?fetch\s*抓|抓竞品|抓网页|查我账号|资源包余量|余额|查账单|建\s*key|创建\s*agent|部署仓库/i;

    if (!isSelection && sandboxTriggers.test(q)) {
      let taskSummary = "在 Agent 沙箱启动安全隔离任务";
      let commandPreview = [
        "qshell sandbox create base \\",
        "  --timeout 300 \\",
        "  --detach"
      ].join("\n");
      if (/x-?fetch|抓竞品|抓网页/i.test(q)) {
        taskSummary = "调用 X-Fetch（https://xfetch.qiniuapi.com）抓取目标页面并抽取结构化 Markdown/JSON";
        commandPreview = [
          'HOST="https://xfetch.qiniuapi.com"',
          'curl -X POST "$HOST/v1/extract" \\',
          '  -H "Authorization: Bearer $API_KEY"'
        ].join("\n");
      } else if (/资源包|账号|余额|账单/i.test(q)) {
        taskSummary = "读取当前七牛账号名下的资源包余量与活跃秒数账单明细";
        commandPreview = [
          "# 需登录凭证与个人 Key 授权",
          "GET /api/account/quota",
          "Host: portal.qiniu.com",
          "Authorization: Bearer $QINIU_API_KEY"
        ].join("\n");
      } else if (/python|清洗日志|代码|脚本/i.test(q)) {
        taskSummary = "在华东隔离 Python 沙箱执行日志清洗脚本";
        commandPreview = [
          "sbx = Sandbox(",
          "  api_key=os.getenv(",
          '    "QINIU_SANDBOX_API_KEY"',
          "  ),",
          "  api_url=(",
          '    "https://cn-yangzhou-1"',
          '    "-sandbox.qiniuapi.com"',
          "  ),",
          ")"
        ].join("\n");
      }
      return {
        mode: "user_sandbox",
        routeLabel: "边界判定：超出免费咨询 → 切换至沙箱实跑态（消耗您的额度）",
        quotaLabel: "消耗您的体验额度 / API Key（切换前先确认）",
        answer: "这项任务需要调用云端执行环境或读取您的账号资源，超出官方免费咨询范围。为避免暗中扣费，将切入您的体验额度或个人 API Key 执行：" + taskSummary + "。",
        commandPreview: commandPreview,
        needsKeyCard: true
      };
    }

    if (isSelection) {
      let explain = "这是七牛 Agentic Cloud 体系中的核心能力说明。";
      if (/x-?fetch/i.test(q)) {
        explain = "X-Fetch（https://xfetch.qiniuapi.com）是七牛面向智能体的网页抓取与结构化抽取服务，直接输出干净的 Markdown、JSON 或 HTML，配官方技能 npx skills add qiniu/skills --skill xfetch-web。";
      } else if (/沙箱|sandbox|qshell|deploy\.yaml/i.test(q)) {
        explain = "Agent 沙箱提供毫秒级安全隔离执行环境，支持代码解释器、终端、浏览器自动化、快照模板及公开 GitHub 仓库一键部署，通过 QINIU_SANDBOX_API_KEY 接入华东扬州或美西达拉斯节点。";
      } else if (/managed agents|活跃秒|active_seconds|0\.008333|10\s*小时/i.test(q)) {
        explain = "Managed Agents（https://agent.qiniuapi.com）是云端异步托管运行时。公测至 2027-02-28 最高赠 10 小时免费时长，华东标准型 ¥0.008333/分钟（跑 30 分钟约 ¥0.25），按活跃秒 usage.active_seconds 计量，空闲与等待确认 0 元。";
      } else if (/token plan|闲时|0\.3|79|1,?999|roo code|cline|kilo|opencode|aider|goose/i.test(q)) {
        explain = "Token Plan 让开发者用 1 个 Key 聚合多款国产编程模型，兼容 Roo Code、Cline、Kilo、OpenCode、Aider 与 Goose。每日 18:00 至次日 08:00 指定型号享 ×0.3 闲时倍率，个人起步档（首月 ¥79 草案待拍板）可平滑切企业版 ¥1,999/月起。";
      } else if (/maas|qnaigc|deepseek|glm|kimi|minimax|qwen|doubao|step/i.test(q)) {
        explain = "企业级 MaaS 提供统一 OpenAI 协议接口 https://api.qnaigc.com/v1，1 个 Key 调通 DeepSeek、GLM、Kimi、MiniMax、Qwen、Doubao、Step 等国产旗舰模型，一级领首单基础包、补真实企业信息解锁全额企业体验包。";
      } else if (/企业率|加微率|3609|配置键|lead\.|灰度|止损/i.test(q)) {
        explain = "这是重运营版 UED-Design 方案的核心规则：聚焦首访单会话（有效企业率 > 加微率 > 首单激活），用两级分层额度筛出真实企业客户供 FDE 外呼，并用 #3609 的 4 个 lead.* 键实现运营免发版调优。";
      }
      return {
        mode: "official_free",
        routeLabel: "页面划词解释 · 官方免费额度秒答",
        quotaLabel: "七牛官方智能咨询 · 免费消耗官方额度",
        answer: "针对你划选的「" + q + "」：" + explain,
        needsKeyCard: false,
        suggestWecom: false
      };
    }

    if (/月费|估算|预算|价格|多少钱|划算|闲时|费用|计费/i.test(q)) {
      return {
        mode: "official_free",
        routeLabel: "选型与算账咨询 · 官方免费额度秒答",
        quotaLabel: "七牛官方智能咨询 · 免费消耗官方额度",
        answer: "快速月费参考：1）Managed Agents 公测（至 2027-02-28）补企业信息可解锁 10 小时全额免费时长，之后华东标准型 ¥0.008333/分钟，每天跑 1 小时月费约 ¥15（空闲与等审批 0 元）；2）AI 编程个人起步首月 ¥79（草案待核定），10-30 人团队选 Enterprise S ¥1,999/首月起，18:00–08:00 闲时仅按 ×0.3 扣积分。",
        needsKeyCard: false,
        suggestWecom: true
      };
    }

    if (/选型|区别|怎么选|对比|managed|沙箱|maas|x-?fetch/i.test(q)) {
      return {
        mode: "official_free",
        routeLabel: "产品选型咨询 · 官方免费额度秒答",
        quotaLabel: "七牛官方智能咨询 · 免费消耗官方额度",
        answer: "按业务需求按需组合最省钱：抓公开网页转干净数据用 X-Fetch；统一调 7 大国产旗舰模型用企业级 MaaS；要毫秒级安全容器跑代码或部署仓用 Agent 沙箱；要长周期异步值班与审批门禁用 Managed Agents。",
        needsKeyCard: false,
        suggestWecom: false
      };
    }

    return {
      mode: "official_free",
      routeLabel: "官方智能咨询 · 免费消耗官方额度",
      quotaLabel: "七牛官方智能咨询 · 免费消耗官方额度",
      answer: "已收到你的问题（当前浏览页：" + (PAGE_META[pageKey] ? PAGE_META[pageKey].shortName : "Agentic Cloud") + "）。产品选型、月费估算与划词解释均由官方免费额度即时答复；如需实跑沙箱脚本、抓取网页或查账号余量，可直接点上方橙色任务体验额度确认切换。",
      needsKeyCard: false,
      suggestWecom: false
    };
  }

  return {
    PAGE_META: PAGE_META,
    AGENTIC_SCENARIOS: AGENTIC_SCENARIOS,
    SANDBOX_SCENARIOS: SANDBOX_SCENARIOS,
    SANDBOX_SDKS: SANDBOX_SDKS,
    AGENT_TEMPLATES: AGENT_TEMPLATES,
    MAAS_MODELS: MAAS_MODELS,
    CODING_TOOLS: CODING_TOOLS,
    PRICING_DATA: PRICING_DATA,
    MS3_DIRECTIVES: MS3_DIRECTIVES,
    COMPARE_DATA: COMPARE_DATA,
    VISITOR_STAGES: VISITOR_STAGES,
    OPS_KV_DEFAULTS: OPS_KV_DEFAULTS,
    validateEnterpriseLead: validateEnterpriseLead,
    evaluateLeadTouchpoint: evaluateLeadTouchpoint,
    routeAgentQuery: routeAgentQuery
  };
})();
