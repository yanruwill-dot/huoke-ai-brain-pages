const state = {
  year: 2026,
  month: 6,
  selectedDay: 27,
  activeView: "media",
  overview: null,
  topics: [],
  media: null,
  mediaSource: "metrics",
  mediaTab: "employees",
  activeEmployee: "scout",
  mediaEvaluation: null,
  viralModel: null,
  visibleMediaWorks: [],
  industryGroup: "insurance",
  marketMode: "cross-border",
};

const industryProfileIds = {
  education: {
    domestic: "education-training",
    "cross-border": "education-cross-border",
  },
  insurance: {
    domestic: "insurance-cn",
    "cross-border": "insurance-cn-hk",
  },
  manufacturing: {
    domestic: "manufacturing-cn",
    "cross-border": "manufacturing-cross-border",
  },
  "new-retail": {
    domestic: "new-retail-cn",
    "cross-border": "new-retail-cross-border",
  },
  "ai-training": {
    offline: "ai-training-offline",
    enterprise: "ai-training-enterprise",
  },
};

const defaultIndustryModes = [
  { value: "domestic", label: "境内" },
  { value: "cross-border", label: "跨境" },
];

const industryModeOptions = {
  education: defaultIndustryModes,
  insurance: defaultIndustryModes,
  manufacturing: defaultIndustryModes,
  "new-retail": defaultIndustryModes,
  "ai-training": [
    { value: "offline", label: "线下AI实操课" },
    { value: "enterprise", label: "企业AI内训" },
  ],
};

const industryTopicPlaceholders = {
  "education-training": "例如：职业技能课值不值得报？先看课程任务、练习反馈与退费边界",
  "education-cross-border": "例如：海外课程怎么选？先核对项目资质、申请条件、真实费用与学习支持",
  "insurance-cn": "例如：家庭医疗险怎么选？先看责任范围、健康告知、续保条件与服务边界",
  "insurance-cn-hk": "例如：境内保险和港险怎么比？先看保障责任、缴费续期与长期服务",
  "manufacturing-cn": "例如：采购第一次询盘，工厂先把参数、工艺、交期和质检说清楚",
  "manufacturing-cross-border": "例如：海外客户第一次询价，工厂先说清规格、MOQ、质检与贸易条款",
  "new-retail-cn": "例如：同一款商品线上线下转化不同，先查人群、货盘、价格与履约",
  "new-retail-cross-border": "例如：产品出海前别急着投流，先核对市场、合规、定价、履约与退货",
  "ai-training-offline": "例如：线下AI实操课怎么让学员当场做出成果？先明确任务、演练、反馈与交付标准",
  "ai-training-enterprise": "例如：企业AI内训怎么落到业务？先确认岗位场景、实操任务、数据边界与验收指标",
};

function selectedIndustryId() {
  const profiles = industryProfileIds[state.industryGroup] || industryProfileIds.insurance;
  return profiles[state.marketMode] || Object.values(profiles)[0];
}

function syncIndustryControls() {
  const modes = industryModeOptions[state.industryGroup] || defaultIndustryModes;
  if (!modes.some((mode) => mode.value === state.marketMode)) {
    state.marketMode = modes[0].value;
  }
  for (const id of ["topicIndustryGroup", "generationIndustryGroup"]) {
    const control = document.querySelector(`#${id}`);
    if (control) control.value = state.industryGroup;
  }
  for (const id of ["topicMarketMode", "generationMarketMode"]) {
    const control = document.querySelector(`#${id}`);
    if (!control) continue;
    const options = modes.map((mode) => {
      const option = document.createElement("option");
      option.value = mode.value;
      option.textContent = mode.label;
      return option;
    });
    control.replaceChildren(...options);
    control.value = state.marketMode;
  }
  const topic = document.querySelector("#generationTopic");
  if (topic) topic.placeholder = industryTopicPlaceholders[selectedIndustryId()];
}

const viewNames = {
  overview: "获客总览",
  media: "内容经营数据中台",
  planning: "流量规划",
  topics: "选题中心",
  content: "内容生产",
  publish: "矩阵发布",
  leads: "线索回收",
};

const endpointNames = {
  overview: ["总览聚合", "/api/operation/overview"],
  topics: ["真实选题库", "/api/topics"],
  contentGeneration: ["内容生成", "/api/content/generate"],
  accountStatus: ["平台账号状态", "/api/system/status"],
  publishQueue: ["发布任务队列", "/api/content/publish"],
  leads: ["线索统计", "D1 / leads"],
};

const employeeDefinitions = [
  {
    id: "scout",
    number: "01",
    department: "流量情报部",
    name: "热点侦察员",
    mission: "持续扫描行业需求，把零散信号整理成可验证选题。",
    input: "行业需求、平台信号与真实询单",
    output: "已核验选题清单",
    boundary: "不把热度直接等同于客户需求",
    actionLabel: "进入选题工作台",
    targetView: "topics",
  },
  {
    id: "planner",
    number: "02",
    department: "内容增长部",
    name: "内容策划师",
    mission: "把一个真实客户问题，转成可直接生产的内容任务。",
    input: "已核验选题与行业边界",
    output: "标题、结构与多平台文案",
    boundary: "不虚构案例，不承诺流量结果",
    actionLabel: "进入内容工作台",
    targetView: "content",
  },
  {
    id: "designer",
    number: "03",
    department: "视觉生产部",
    name: "视觉设计师",
    mission: "为内容生成候选主图、封面和多图表达，保持岗位交接清楚。",
    input: "已确认文案与视觉模板",
    output: "Image2 候选图与轮播素材",
    boundary: "未生成的视觉任务不计入产出",
    actionLabel: "进入视觉工作台",
    targetView: "content",
  },
  {
    id: "publisher",
    number: "04",
    department: "渠道运营部",
    name: "矩阵发布员",
    mission: "把已确认内容送进平台队列，并回查真实平台状态。",
    input: "已确认内容、账号与素材",
    output: "发布任务与平台结果",
    boundary: "本页只读，不直接执行正式发布",
    actionLabel: "查看发布队列",
    targetView: "publish",
  },
  {
    id: "analyst",
    number: "05",
    department: "增长策略部",
    name: "数据分析师",
    mission: "只比较同平台真实表现，找出值得复制与应该停止的结构。",
    input: "发布记录与真实传播指标",
    output: "继续做、先停掉与结构提醒",
    boundary: "不把相关性写成因果，不预测爆款",
    actionLabel: "查看数据判断",
    targetTab: "decision",
  },
  {
    id: "lead",
    number: "06",
    department: "客户运营部",
    name: "线索运营员",
    mission: "把内容带来的咨询按来源整理，交给人工完成判断与跟进。",
    input: "可归因咨询与内容来源",
    output: "线索清单与本周新增",
    boundary: "不自动承诺、不替代人工成交",
    actionLabel: "进入线索工作台",
    targetView: "leads",
  },
];

const calendarGrid = document.querySelector("#calendarGrid");
const calendarMonth = document.querySelector("#calendarMonth");
const selectedDate = document.querySelector("#selectedDate");
const projectMenu = document.querySelector("#projectMenu");
const toast = document.querySelector("#toast");
const modalBackdrop = document.querySelector("#modalBackdrop");
const modalTitle = document.querySelector("#modalTitle");
const apiDrawer = document.querySelector("#apiDrawer");
const drawerBackdrop = document.querySelector("#drawerBackdrop");

const eventDays = new Set([2, 5, 8, 12, 15, 18, 22, 24, 27, 29]);
const eventPresets = {
  27: [
    ["blue-event", "发布：产品出海前先核对市场、合规与履约", "10:30 · 小红书图文", "待发"],
    ["violet-event", "复用：改写公众号深度版", "14:00 · 微信公众号", "生成中"],
    ["green-event", "回查：昨日内容咨询数据", "18:30 · 线索归因", "自动"],
  ],
  29: [
    ["blue-event", "发布：海外采购询价先说清规格与交期", "11:00 · 抖音短视频", "待发"],
    ["green-event", "更新：多行业需求样本库", "16:00 · 选题中心", "自动"],
  ],
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderCalendar() {
  const firstDay = new Date(state.year, state.month, 1);
  const monthDays = new Date(state.year, state.month + 1, 0).getDate();
  const previousDays = new Date(state.year, state.month, 0).getDate();
  const offset = (firstDay.getDay() + 6) % 7;
  calendarMonth.textContent = `${state.year} 年 ${state.month + 1} 月`;
  calendarGrid.innerHTML = "";

  for (let index = 0; index < 42; index += 1) {
    const button = document.createElement("button");
    button.className = "day";
    let day;
    let current = true;
    if (index < offset) {
      day = previousDays - offset + index + 1;
      current = false;
      button.classList.add("muted");
    } else if (index >= offset + monthDays) {
      day = index - offset - monthDays + 1;
      current = false;
      button.classList.add("muted");
    } else {
      day = index - offset + 1;
    }
    button.textContent = day;
    if (current && eventDays.has(day)) button.classList.add("has-event");
    if (current && state.year === 2026 && state.month === 6 && day === 27) button.classList.add("today");
    if (current && day === state.selectedDay) button.classList.add("selected");
    button.addEventListener("click", () => {
      if (!current) return;
      state.selectedDay = day;
      renderCalendar();
      renderEvents(day);
    });
    calendarGrid.appendChild(button);
  }
}

function renderEvents(day) {
  selectedDate.textContent = `${String(state.month + 1).padStart(2, "0")} 月 ${String(day).padStart(2, "0")} 日`;
  const events = eventPresets[day] || [
    ["blue-event", "生成今日行业主选题内容", "10:00 · 内容生产", "待执行"],
  ];
  document.querySelector("#eventCount").textContent = `${events.length} 项`;
  document.querySelector("#eventsList").innerHTML = events.map(([color, title, meta, status]) => `
    <button class="event-item ${color}"><i></i><div><b>${escapeHtml(title)}</b><small>${escapeHtml(meta)}</small></div><span>${escapeHtml(status)}</span></button>
  `).join("");
}

function showToast(message) {
  toast.querySelector("p").textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function openModal(title) {
  modalTitle.textContent = title;
  modalBackdrop.classList.add("open");
  window.setTimeout(() => document.querySelector("#modalName").focus(), 80);
}

function closeModal() {
  modalBackdrop.classList.remove("open");
}

function openApiDrawer() {
  apiDrawer.classList.add("open");
  drawerBackdrop.classList.add("open");
  if (!state.overview) loadOverview();
}

function closeApiDrawer() {
  apiDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("open");
}

function switchView(view) {
  if (!viewNames[view]) return;
  state.activeView = view;
  document.querySelectorAll("[data-view-panel]").forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.viewPanel === view);
  });
  document.querySelectorAll(".side-nav button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  document.querySelector("#breadcrumbCurrent").textContent = viewNames[view];
  document.body.classList.toggle("media-mode", view === "media");
  document.querySelector("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (view === "topics" && !state.topics.length) loadTopics();
  if (view === "publish") renderPublish();
  if (view === "overview") renderOverview();
  if (view === "media" && !state.media) loadMedia();
}

function formatMetric(value) {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  if (number >= 10000) return `${(number / 10000).toFixed(number >= 100000 ? 0 : 1)}万`;
  return number.toLocaleString("zh-CN");
}

function metricValue(work, key) {
  const value = work?.[key];
  return value === null || value === undefined || value === "" ? null : Number(value);
}

function mediaSourceRows() {
  if (!state.media) return [];
  return state.mediaSource === "metrics" ? state.media.metricWorks || [] : state.media.works || [];
}

function percentile(values, ratio) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) * ratio)];
}

const mediaPatterns = [
  { id: "counter", label: "反常识判断", description: "先否定旧做法，再给一个明确的新判断。", test: (work) => /别|不是|千万|为什么|不会|没有|不说|才发现/.test(work.title || "") },
  { id: "person", label: "具体对象", description: "标题直接点出老板、企业、工厂、老师或创作者。", test: (work) => /老板|企业|工厂|校长|老师|创作者|创业|商家/.test(work.title || "") },
  { id: "proof", label: "实测与证据", description: "用“我做了、我看了、实测、教程”降低空泛感。", test: (work) => /我|实测|教程|内训|参加|亲测|案例/.test(work.title || "") },
  { id: "method", label: "方法与步骤", description: "标题承诺一个可以照着做的方法、步骤或工具。", test: (work) => /方法|步骤|怎么|如何|工具|提示词|原理|打法/.test(work.title || "") },
  { id: "number", label: "数字结构", description: "用明确数字压缩信息，让读者先知道会得到多少。", test: (work) => /[0-9一二三四五六七八九十两]/.test(work.title || "") },
  { id: "short", label: "短而明确", description: "标题控制在 24 个字以内，只讲一个判断。", test: (work) => (work.title || "").replace(/\s/g, "").length <= 24 },
  { id: "video", label: "视频表达", description: "高表现内容更多采用视频承载演示与判断。", test: (work) => work.contentType === "video" },
];

function mediaWorkKey(work) {
  return `${work.platform || ""}:${work.id || ""}`;
}

function matchedMediaPatterns(work) {
  return mediaPatterns.filter((pattern) => pattern.test(work));
}

function evaluateMediaWorks() {
  const generatedAt = Date.parse(state.media?.generatedAt || "") || Date.now();
  const rows = (state.media?.metricWorks || []).filter((work) => {
    const views = metricValue(work, "views");
    const age = generatedAt - chronologicalTime(work);
    return views !== null && views >= 0 && age >= 48 * 60 * 60 * 1000;
  });
  const groups = new Map();
  for (const work of rows) {
    if (!groups.has(work.platform)) groups.set(work.platform, []);
    groups.get(work.platform).push(work);
  }
  const benchmarks = {};
  const eligible = [];
  for (const [platform, works] of groups.entries()) {
    const values = works.map((work) => metricValue(work, "views"));
    const medianValue = percentile(values, .5);
    const benchmark = {
      count: values.length,
      median: medianValue,
      topCut: percentile(values, .8),
      lowCut: medianValue * .35,
    };
    benchmarks[platform] = benchmark;
    if (benchmark.count >= 8 && benchmark.median >= 50) eligible.push(...works);
  }
  const good = eligible
    .filter((work) => metricValue(work, "views") >= Math.max(100, benchmarks[work.platform].topCut))
    .sort((a, b) => metricValue(b, "views") / benchmarks[b.platform].median - metricValue(a, "views") / benchmarks[a.platform].median);
  const stop = eligible
    .filter((work) => metricValue(work, "views") <= benchmarks[work.platform].lowCut)
    .sort((a, b) => metricValue(a, "views") / benchmarks[a.platform].median - metricValue(b, "views") / benchmarks[b.platform].median);
  const patterns = mediaPatterns.map((pattern) => {
    const goodCount = good.filter(pattern.test).length;
    const allCount = eligible.filter(pattern.test).length;
    const rate = good.length ? goodCount / good.length : 0;
    const baseRate = eligible.length ? allCount / eligible.length : 0;
    return { ...pattern, count: goodCount, rate, lift: rate - baseRate };
  }).filter((pattern) => pattern.count >= 2 && pattern.rate >= .2)
    .sort((a, b) => (b.rate + Math.max(0, b.lift) * 2) - (a.rate + Math.max(0, a.lift) * 2))
    .slice(0, 4);
  return { rows, eligible, good, stop, patterns, benchmarks };
}

function chronologicalTime(work) {
  const value = String(work.publishedAt || "").replace(" ", "T");
  return Date.parse(value) || 0;
}

function rawViralScore(work, factorStats) {
  return factorStats.reduce((score, factor) => score + (factor.test(work) ? factor.weight : 0), 0);
}

function labelViralRows(rows, exactTop = false) {
  const groups = new Map();
  for (const work of rows) {
    if (!groups.has(work.platform)) groups.set(work.platform, []);
    groups.get(work.platform).push(work);
  }
  const labeled = [];
  for (const works of groups.values()) {
    if (exactTop) {
      const topCount = Math.max(1, Math.ceil(works.length * .2));
      const ranked = [...works].sort((a, b) =>
        metricValue(b, "views") - metricValue(a, "views") || chronologicalTime(b) - chronologicalTime(a));
      labeled.push(...ranked.map((work, index) => ({ work, actual: index < topCount })));
      continue;
    }
    const topCut = percentile(works.map((work) => metricValue(work, "views")), .8);
    labeled.push(...works.map((work) => ({ work, actual: metricValue(work, "views") >= topCut })));
  }
  return labeled;
}

function fitViralModel(rows) {
  const train = labelViralRows(rows);
  const positive = train.filter((item) => item.actual);
  const factors = mediaPatterns.map((pattern) => {
    const positiveMatches = positive.filter((item) => pattern.test(item.work)).length;
    const allMatches = train.filter((item) => pattern.test(item.work)).length;
    const positiveRate = (positiveMatches + 1) / (positive.length + 2);
    const baseRate = (allMatches + 1) / (train.length + 2);
    const lift = positiveRate - baseRate;
    return {
      ...pattern,
      positiveMatches,
      positiveRate,
      baseRate,
      lift,
      weight: Math.max(-.25, Math.min(.25, lift)),
    };
  }).sort((a, b) => b.lift - a.lift);
  const trainingScores = train.map((item) => rawViralScore(item.work, factors));
  return {
    train,
    factors,
    trainingScores,
    threshold: percentile(trainingScores, .8),
  };
}

function scoreViralRows(model, rows, exactTop = false) {
  const scored = labelViralRows(rows, exactTop).map((item) => ({
    ...item,
    predicted: rawViralScore(item.work, model.factors) >= model.threshold,
  }));
  const truePositive = scored.filter((item) => item.predicted && item.actual).length;
  const predicted = scored.filter((item) => item.predicted).length;
  const actual = scored.filter((item) => item.actual).length;
  return {
    samples: scored.length,
    predicted,
    actual,
    truePositive,
    precision: predicted ? truePositive / predicted : null,
    recall: actual ? truePositive / actual : null,
    baseline: scored.length ? actual / scored.length : null,
  };
}

function backtestViralModel(model) {
  const scored = model.test.map((item) => ({
    ...item,
    score: rawViralScore(item.work, model.factors),
  }));
  const predicted = scored.filter((item) => item.score >= model.threshold);
  const actual = scored.filter((item) => item.actual);
  const truePositive = predicted.filter((item) => item.actual).length;
  return {
    samples: scored.length,
    predicted: predicted.length,
    actual: actual.length,
    precision: predicted.length ? truePositive / predicted.length : null,
    recall: actual.length ? truePositive / actual.length : null,
    baseline: scored.length ? actual.length / scored.length : null,
  };
}

function rollingViralBacktest(rows) {
  const groups = new Map();
  for (const work of rows) {
    if (!groups.has(work.platform)) groups.set(work.platform, []);
    groups.get(work.platform).push(work);
  }
  const orderedGroups = [...groups.values()]
    .map((works) => [...works].sort((a, b) => chronologicalTime(a) - chronologicalTime(b)));
  const boundaries = [.5, .625, .75, .875, 1];
  const folds = [];
  for (let foldIndex = 0; foldIndex < 4; foldIndex += 1) {
    const trainRows = [];
    const testRows = [];
    for (const ordered of orderedGroups) {
      const start = Math.max(5, Math.floor(ordered.length * boundaries[foldIndex]));
      const end = foldIndex === 3
        ? ordered.length
        : Math.max(start + 1, Math.floor(ordered.length * boundaries[foldIndex + 1]));
      const test = ordered.slice(start, end);
      if (test.length < 2) continue;
      trainRows.push(...ordered.slice(0, start));
      testRows.push(...test);
    }
    if (!trainRows.length || !testRows.length) continue;
    const model = fitViralModel(trainRows);
    folds.push({
      fold: foldIndex + 1,
      ...scoreViralRows(model, testRows, true),
      factorLifts: Object.fromEntries(model.factors.map((factor) => [factor.id, factor.lift])),
    });
  }
  const totals = folds.reduce((sum, fold) => ({
    samples: sum.samples + fold.samples,
    predicted: sum.predicted + fold.predicted,
    actual: sum.actual + fold.actual,
    truePositive: sum.truePositive + fold.truePositive,
  }), { samples: 0, predicted: 0, actual: 0, truePositive: 0 });
  const factorStability = mediaPatterns.map((pattern) => {
    const lifts = folds.map((fold) => fold.factorLifts[pattern.id] || 0);
    return {
      ...pattern,
      positiveFolds: lifts.filter((lift) => lift > 0).length,
      averageLift: lifts.length ? lifts.reduce((sum, lift) => sum + lift, 0) / lifts.length : 0,
    };
  }).sort((a, b) => b.averageLift - a.averageLift);
  return {
    ...totals,
    folds,
    factorStability,
    precision: totals.predicted ? totals.truePositive / totals.predicted : null,
    recall: totals.actual ? totals.truePositive / totals.actual : null,
    baseline: totals.samples ? totals.actual / totals.samples : null,
  };
}

function trainViralModel(rows) {
  const generatedAt = Date.parse(state.media?.generatedAt || "") || Date.now();
  const matureRows = rows.filter((work) => generatedAt - chronologicalTime(work) >= 48 * 60 * 60 * 1000);
  const groups = new Map();
  for (const work of matureRows) {
    if (!groups.has(work.platform)) groups.set(work.platform, []);
    groups.get(work.platform).push(work);
  }
  const trainRows = [];
  const testRows = [];
  for (const works of groups.values()) {
    const ordered = [...works].sort((a, b) => chronologicalTime(a) - chronologicalTime(b));
    if (ordered.length < 8) continue;
    const splitAt = Math.min(ordered.length - 3, Math.max(5, Math.floor(ordered.length * .7)));
    trainRows.push(...ordered.slice(0, splitAt));
    testRows.push(...ordered.slice(splitAt));
  }
  const model = fitViralModel(trainRows);
  model.test = labelViralRows(testRows);
  model.backtest = backtestViralModel(model);
  model.rolling = rollingViralBacktest(matureRows);
  model.matureSamples = matureRows.length;
  return model;
}

function predictViralPotential(title, platform, contentType, model) {
  const work = { title: title.trim(), platform, contentType };
  const rawScore = rawViralScore(work, model.factors);
  const lower = model.trainingScores.filter((score) => score < rawScore).length;
  const equal = model.trainingScores.filter((score) => score === rawScore).length;
  const rank = model.trainingScores.length ? (lower + equal * .5) / model.trainingScores.length : .5;
  const score = Math.round(20 + rank * 72);
  const matched = model.factors.filter((factor) => factor.weight > 0 && factor.test(work)).slice(0, 3);
  const missing = model.factors.filter((factor) => factor.weight > 0 && !factor.test(work)).slice(0, 2);
  const band = rawScore >= model.threshold ? "结构较强" : rank >= .5 ? "可测试" : "结构偏弱";
  return { work, rawScore, rank, score, band, matched, missing };
}

function renderViralPrediction(result) {
  const target = document.querySelector("#viralPredictionResult");
  const reasons = result.matched.length
    ? `已有：${result.matched.map((factor) => factor.label).join("、")}。`
    : "目前没有命中历史高表现结构。";
  const action = result.missing.length
    ? `优先补：${result.missing.map((factor) => factor.label).join("或")}。`
    : "结构信号已够，发布后重点看真实留存与互动。";
  target.className = `viral-result ${result.band === "结构较强" ? "high" : result.band === "结构偏弱" ? "low" : ""}`;
  target.innerHTML = `
    <div><small>${escapeHtml(result.band)}</small><b>${result.score}</b><span>/ 100</span></div>
    <p>${escapeHtml(reasons)}${escapeHtml(action)}</p>
  `;
}

function renderViralAnalysis() {
  const model = state.viralModel;
  if (!model) return;
  const rolling = model.rolling;
  const strongest = rolling.factorStability
    .filter((factor) => factor.positiveFolds === rolling.folds.length && factor.averageLift > 0)
    .slice(0, 3);
  const representative = state.mediaEvaluation?.good || [];
  document.querySelector("#viralModelState").textContent = `${model.matureSamples} 条成熟样本 · 只做结构提醒`;
  document.querySelector("#viralCauseList").innerHTML = strongest.length ? strongest.map((factor, index) => {
    const example = representative.find((work) => factor.test(work));
    const evidence = `4 段都为正 · 平均高于基准 ${Math.round(factor.averageLift * 100)} 个百分点`;
    const exampleUrl = safeWorkUrl(example);
    return `
      <div class="viral-cause">
        <span>${String(index + 1).padStart(2, "0")}</span>
        <div><b>${escapeHtml(factor.label)}</b><p>${escapeHtml(factor.description)}</p><small>${escapeHtml(evidence)}</small></div>
        ${exampleUrl ? `<a href="${escapeHtml(exampleUrl)}">看样本 ↗</a>` : ""}
      </div>
    `;
  }).join("") : '<div class="empty-state"><b>样本还不够稳定</b><span>继续回传数据后自动更新。</span></div>';

  const result = rolling;
  const percent = (value) => value === null ? "样本不足" : `${Math.round(value * 100)}%`;
  document.querySelector("#viralBacktestSamples").textContent = formatMetric(result.samples);
  document.querySelector("#viralBacktestPrecision").textContent = percent(result.precision);
  document.querySelector("#viralBacktestBaseline").textContent = percent(result.baseline);
  document.querySelector("#viralBacktestRecall").textContent = percent(result.recall);
  const delta = result.precision === null || result.baseline === null ? null : result.precision - result.baseline;
  document.querySelector("#viralBacktestVerdict").textContent = delta === null
    ? "验证样本不足，暂不报告命中率。"
    : `命中率只比基准高 ${Math.round(delta * 100)} 个百分点，不能作为发布门槛；当前只做结构提醒。`;
  document.querySelector("#viralBacktestFolds").innerHTML = result.folds.map((fold) => `
    <div>
      <small>第 ${fold.fold} 段</small>
      <b>${percent(fold.precision)}</b>
      <span>基准 ${percent(fold.baseline)}</span>
    </div>
  `).join("");
}

function switchMediaTab(tab) {
  if (!["employees", "decision", "viral"].includes(tab)) return;
  const shouldFocusDecision = tab === "decision";
  const visibleTab = shouldFocusDecision ? "employees" : tab;
  state.mediaTab = visibleTab;
  document.querySelectorAll("[data-media-tab]").forEach((button) => {
    button.classList.toggle("active", button.dataset.mediaTab === visibleTab);
  });
  document.querySelectorAll("[data-media-tab-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.mediaTabPanel !== visibleTab;
  });
  if (shouldFocusDecision) {
    document.querySelector(".decision-dashboard-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function workPatternSummary(work) {
  const labels = matchedMediaPatterns(work).map((pattern) => pattern.label);
  return labels.slice(0, 2).join(" · ") || "主题明确";
}

function safeWorkUrl(work) {
  return typeof work?.url === "string" && /^https?:\/\//.test(work.url) ? work.url : "";
}

function safeCoverUrl(work) {
  return typeof work?.cover === "string" && /^\.\/covers\/[a-z0-9._-]+$/i.test(work.cover)
    ? work.cover
    : "";
}

function contentTypeLabel(work) {
  const labels = {
    video: "视频",
    article: "文章",
    imageText: "图文",
    dynamic: "动态",
  };
  return labels[work?.contentType] || "内容";
}

function featuredMediaRows(rows, limit = 5) {
  const selected = [];
  const selectedKeys = new Set();
  const seenPlatforms = new Set();
  for (const work of rows) {
    if (seenPlatforms.has(work.platform)) continue;
    selected.push(work);
    selectedKeys.add(mediaWorkKey(work));
    seenPlatforms.add(work.platform);
    if (selected.length === limit) return selected;
  }
  for (const work of rows) {
    if (selectedKeys.has(mediaWorkKey(work))) continue;
    selected.push(work);
    if (selected.length === limit) break;
  }
  return selected;
}

function renderMediaDecisionList(target, rows, kind) {
  const evaluation = state.mediaEvaluation;
  const container = document.querySelector(target);
  container.innerHTML = rows.length ? rows.map((work, index) => {
    const benchmark = evaluation.benchmarks[work.platform];
    const ratio = metricValue(work, "views") / benchmark.median;
    const comparison = kind === "good"
      ? `${ratio.toFixed(ratio >= 10 ? 0 : 1)}× 平台中位`
      : `仅为平台中位 ${Math.round(ratio * 100)}%`;
    const cover = safeCoverUrl(work);
    const content = `
        <span class="media-signal-rank">${String(index + 1).padStart(2, "0")}</span>
        <span class="media-signal-cover">${cover
          ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(`${work.title || "作品"}封面`)}" loading="lazy" />`
          : `<small>${escapeHtml(work.platform?.slice(0, 1) || "封")}</small>`}</span>
        <span class="media-signal-copy"><b>${escapeHtml(work.title || "未命名作品")}</b><small>${escapeHtml(work.platform)} · ${escapeHtml(contentTypeLabel(work))} · ${escapeHtml(workPatternSummary(work))}</small></span>
        <span class="media-signal-score"><b>${formatMetric(work.views)}</b><small>播放/阅读 · ${formatMetric(work.interactions)} 互动</small></span>
        <span class="media-signal-compare">${escapeHtml(comparison)}</span>
      `;
    const url = safeWorkUrl(work);
    return url
      ? `<a class="media-decision-row ${kind}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${content}</a>`
      : `<div class="media-decision-row ${kind} no-link">${content}</div>`;
  }).join("") : '<div class="empty-state"><b>还没有足够证据</b><span>继续回传同平台作品，达到可比较样本后再判断。</span></div>';
}

function renderMediaDecisionBoard() {
  const evaluation = state.mediaEvaluation;
  if (!evaluation) return;
  renderMediaDecisionList("#mediaGoodList", featuredMediaRows(evaluation.good), "good");
  renderMediaDecisionList("#mediaBadList", featuredMediaRows(evaluation.stop), "bad");
}

function dashboardPercent(value) {
  return Number.isFinite(value) ? `${Math.round(value * 100)}%` : "—";
}

function dashboardIssueStats(rows) {
  const issues = [
    { label: "开头缺少明确钩子", description: "第一屏没有直接给判断、冲突或结果。", test: (work) => !work.hasHook },
    { label: "没有行动引导", description: "读完以后不知道下一步应该关注、评论或继续看什么。", test: (work) => !work.hasCta },
    { label: "标题信息过多", description: "标题超过 24 个字，核心承诺容易被稀释。", test: (work) => String(work.title || "").replace(/\s/g, "").length > 24 },
    { label: "缺少具体对象", description: "没有直接点出老板、企业、老师、工厂或创作者。", test: (work) => !mediaPatterns.find((pattern) => pattern.id === "person").test(work) },
    { label: "缺少方法或证据", description: "标题里没有实测、案例、方法、步骤或可验证动作。", test: (work) => !mediaPatterns.find((pattern) => pattern.id === "proof").test(work) && !mediaPatterns.find((pattern) => pattern.id === "method").test(work) },
  ];
  return issues.map((issue) => {
    const matches = rows.filter(issue.test);
    return { ...issue, count: matches.length, rate: rows.length ? matches.length / rows.length : 0, sample: matches[0] };
  }).filter((issue) => issue.count > 0).sort((a, b) => b.rate - a.rate || b.count - a.count);
}

function dashboardTrendRows(rows) {
  const end = Date.parse(state.media?.generatedAt || "") || Date.now();
  const day = 24 * 60 * 60 * 1000;
  const windows = Array.from({ length: 6 }, (_, index) => {
    const start = end - (30 - index * 5) * day;
    const stop = start + 5 * day;
    const items = rows.filter((work) => {
      const published = chronologicalTime(work);
      return published >= start && published < stop;
    });
    return {
      start,
      stop,
      works: items.length,
      views: items.reduce((sum, work) => sum + (metricValue(work, "views") || 0), 0),
    };
  });
  const maxViews = Math.max(1, ...windows.map((item) => item.views));
  return windows.map((item) => ({
    ...item,
    height: item.views > 0 ? Math.max(8, Math.round(Math.log1p(item.views) / Math.log1p(maxViews) * 100)) : 3,
  }));
}

function renderAdvancedDashboard() {
  const data = state.media;
  const evaluation = state.mediaEvaluation;
  const model = state.viralModel;
  if (!data || !evaluation || !model) return;
  const summary = data.summary || {};
  const coverage = data.coverage || {};
  const rolling = model.rolling;
  const metricCoverage = summary.works ? Number(summary.withMetrics || 0) / Number(summary.works) : null;
  const judged = evaluation.good.length + evaluation.stop.length;
  const modelLift = rolling.precision === null || rolling.baseline === null
    ? null
    : rolling.precision - rolling.baseline;
  const stableFactors = rolling.factorStability
    .filter((factor) => factor.positiveFolds >= Math.max(2, rolling.folds.length - 1) && factor.averageLift > 0)
    .slice(0, 4);
  const strongest = stableFactors[0] || evaluation.patterns[0];
  const issues = dashboardIssueStats(evaluation.stop);
  const topIssue = issues[0];
  const confidence = rolling.samples >= 80 && rolling.folds.length === 4 && modelLift > 0
    ? "B · 可辅助决策"
    : rolling.samples >= 40 ? "C · 继续积累" : "D · 样本不足";

  document.querySelector("#dashboardDataFreshness").textContent = `批次 ${new Date(data.generatedAt).toLocaleString("zh-CN", { hour12: false })}`;
  document.querySelector("#dashboardTotalWorks").textContent = formatMetric(summary.works);
  document.querySelector("#dashboardMetricCoverage").textContent = dashboardPercent(metricCoverage);
  document.querySelector("#dashboardMetricCoverageNote").textContent = `${formatMetric(summary.withMetrics)} 条作品有真实指标`;
  document.querySelector("#dashboardTotalViews").textContent = formatMetric(summary.views);
  document.querySelector("#dashboardTotalInteractions").textContent = formatMetric(summary.interactions);
  document.querySelector("#dashboardJudgedWorks").textContent = formatMetric(judged);
  document.querySelector("#dashboardJudgedNote").textContent = `${formatMetric(evaluation.good.length)} 条继续 · ${formatMetric(evaluation.stop.length)} 条先停`;
  document.querySelector("#dashboardConfidenceGrade").textContent = confidence;
  document.querySelector("#dashboardConnectedPlatforms").textContent = `${coverage.connectedPlatforms || 0} / ${coverage.totalPlatforms || 0}`;
  document.querySelector("#dashboardMatureSamples").textContent = formatMetric(model.matureSamples);
  document.querySelector("#dashboardModelLift").textContent = modelLift === null ? "样本不足" : `${modelLift >= 0 ? "+" : ""}${Math.round(modelLift * 100)} 个百分点`;
  document.querySelector("#dashboardCapabilityCoverage").textContent = `${coverage.connectedPlatforms || 0}/${coverage.totalPlatforms || 0} 个平台已接通，${formatMetric(coverage.accountMetricRows)} 条账号指标`;
  document.querySelector("#dashboardCapabilitySamples").textContent = `${formatMetric(model.matureSamples)} 条成熟作品进入同平台比较`;
  document.querySelector("#dashboardCapabilityBacktest").textContent = `${rolling.folds.length} 段时间回测 · ${formatMetric(rolling.samples)} 条验证样本`;

  if (strongest) {
    const factorLabel = strongest.label || "稳定结构";
    const factorLift = Number(strongest.averageLift ?? strongest.lift ?? 0);
    document.querySelector("#dashboardPrimaryInsight").textContent = `「${factorLabel}」是当前最值得复制的内容信号`;
    document.querySelector("#dashboardPrimaryProof").textContent = `${model.matureSamples} 条成熟作品、${rolling.folds.length} 段时间回测；该结构平均高于基准 ${Math.max(0, Math.round(factorLift * 100))} 个百分点。当前共识别 ${evaluation.good.length} 条领先内容和 ${evaluation.stop.length} 条偏弱内容。`;
    document.querySelector("#dashboardPrimaryAction").textContent = `下一条：保留「${factorLabel}」的开头结构，只替换一个相邻主题做对照。`;
  } else {
    document.querySelector("#dashboardPrimaryInsight").textContent = "先继续积累同平台成熟样本";
    document.querySelector("#dashboardPrimaryProof").textContent = "当前没有结构信号在多段时间回测中保持稳定。";
    document.querySelector("#dashboardPrimaryAction").textContent = "下一条：先做同主题、不同标题的单变量实验。";
  }

  const platformRows = [...(data.platforms || [])]
    .sort((a, b) => Number(b.views || 0) - Number(a.views || 0) || Number(b.metrics || 0) - Number(a.metrics || 0));
  const platformsWithMetrics = platformRows.filter((platform) => Number(platform.metrics || 0) > 0).length;
  document.querySelector("#dashboardPlatformScope").textContent = `${platformRows.length} 个发布平台 · ${platformsWithMetrics} 个有作品指标`;
  const maxPlatformViews = Math.max(1, ...platformRows.map((platform) => Number(platform.views || 0)));
  document.querySelector("#dashboardPlatformMatrix").innerHTML = platformRows.length ? platformRows.map((platform) => {
    const hasMetrics = Number(platform.metrics || 0) > 0;
    const width = hasMetrics ? Math.max(2, Math.round(Number(platform.views || 0) / maxPlatformViews * 100)) : 0;
    return `
      <div class="dashboard-platform-row ${hasMetrics ? "live" : "missing"}">
        <span class="dashboard-platform-mark">${escapeHtml(String(platform.platform || "平台").slice(0, 1))}</span>
        <div class="dashboard-platform-copy"><b>${escapeHtml(platform.platform || "未知平台")}</b><small>${formatMetric(platform.metrics)} 条指标 · ${formatMetric(platform.works)} 条发布</small></div>
        <div class="dashboard-platform-bar"><i style="width:${width}%"></i></div>
        <strong>${hasMetrics ? formatMetric(platform.views) : "未返回"}<small>播放 / 阅读</small></strong>
        <span class="dashboard-platform-median">中位 ${hasMetrics ? formatMetric(platform.medianViews) : "—"}</span>
        <span class="dashboard-platform-interaction">互动 ${hasMetrics ? formatMetric(platform.interactions) : "—"}</span>
      </div>
    `;
  }).join("") : '<div class="dashboard-loading">平台数据暂未返回</div>';

  const trends = dashboardTrendRows(data.metricWorks || []);
  document.querySelector("#dashboardTrendChart").innerHTML = `
    <div class="trend-scale"><span>${formatMetric(Math.max(...trends.map((item) => item.views)))}</span><span>可见流量</span><span>0</span></div>
    <div class="trend-columns">${trends.map((item) => `
      <div class="trend-column" title="${formatMetric(item.views)} 播放/阅读，${item.works} 条作品">
        <strong>${formatMetric(item.views)}</strong>
        <div><i style="height:${item.height}%"></i></div>
        <small>${new Date(item.start).getMonth() + 1}/${new Date(item.start).getDate()}</small>
        <span>${item.works} 条</span>
      </div>
    `).join("")}</div>
  `;

  document.querySelector("#dashboardWinningTraits").innerHTML = stableFactors.length ? stableFactors.map((factor, index) => `
    <div class="factor-row">
      <span>${String(index + 1).padStart(2, "0")}</span>
      <div><b>${escapeHtml(factor.label)}</b><small>${escapeHtml(factor.description)}</small></div>
      <strong>${factor.positiveFolds}/${rolling.folds.length}<small>时间段为正</small></strong>
    </div>
  `).join("") : '<div class="dashboard-loading">稳定共同点仍在积累</div>';

  document.querySelector("#dashboardWeakReasons").innerHTML = issues.length ? issues.slice(0, 4).map((issue, index) => `
    <div class="factor-row">
      <span>${String(index + 1).padStart(2, "0")}</span>
      <div><b>${escapeHtml(issue.label)}</b><small>${escapeHtml(issue.description)}</small></div>
      <strong>${dashboardPercent(issue.rate)}<small>${issue.count} 条命中</small></strong>
    </div>
  `).join("") : '<div class="dashboard-loading">偏弱样本不足，暂不归因</div>';

  const topPlatform = platformRows.find((platform) => Number(platform.metrics || 0) > 0);
  const missingPlatforms = coverage.missingPlatforms || [];
  const actions = [
    strongest
      ? `用「${strongest.label}」重做一个相邻主题，只改主题，不同时改形式。`
      : "选一个已经发布满 48 小时的主题，做两版标题对照。",
    topIssue
      ? `优先修复「${topIssue.label}」：从偏弱内容里挑 1 条重写标题和首屏。`
      : "继续积累偏弱样本，再决定停止哪些结构。",
    missingPlatforms.length
      ? `补回 ${missingPlatforms.slice(0, 2).join("、")} 数据；缺失指标继续显示为“平台未返回”。`
      : `围绕 ${topPlatform?.platform || "主平台"} 的高表现主题连续测试 3 条。`,
  ];
  document.querySelector("#dashboardActionQueue").innerHTML = actions.map((action, index) => `
    <li><span>${String(index + 1).padStart(2, "0")}</span><p>${escapeHtml(action)}</p></li>
  `).join("");
}

function hasEmployeeNumber(value) {
  return value !== null && value !== "" && Number.isFinite(Number(value));
}

function employeeValue(value) {
  return hasEmployeeNumber(value) ? formatMetric(Number(value)) : "—";
}

function recentWeekMediaData() {
  const end = Date.parse(state.media?.generatedAt || "") || Date.now();
  const start = end - 7 * 24 * 60 * 60 * 1000;
  const rows = (state.media?.metricWorks || []).filter((work) => {
    const publishedAt = chronologicalTime(work);
    return publishedAt >= start && publishedAt <= end;
  });
  const sumMetric = (items, key) => items.reduce((total, work) => {
    const value = metricValue(work, key);
    return value === null ? total : total + value;
  }, 0);
  const groups = new Map();
  for (const work of rows) {
    if (!groups.has(work.platform)) groups.set(work.platform, []);
    groups.get(work.platform).push(work);
  }
  const platforms = [...groups.entries()].map(([platform, works]) => ({
    platform,
    works: works.length,
    views: sumMetric(works, "views"),
    interactions: sumMetric(works, "interactions"),
    hasMissingInteractions: works.some((work) => ["likes", "collect", "comments", "shares"]
      .some((key) => metricValue(work, key) === null)),
  })).sort((a, b) => b.views - a.views || b.works - a.works);
  const views = sumMetric(rows, "views");
  const interactions = sumMetric(rows, "interactions");
  const lead = platforms[0] || null;
  const top = [...rows]
    .sort((a, b) => (metricValue(b, "views") || 0) - (metricValue(a, "views") || 0)
      || chronologicalTime(b) - chronologicalTime(a))
    .slice(0, 3);
  return { start, end, rows, views, interactions, platforms, lead, top };
}

function weeklyReviewGroups(weekly) {
  const matureRows = weekly.rows.filter((work) => {
    const views = metricValue(work, "views");
    return views !== null && weekly.end - chronologicalTime(work) >= 48 * 60 * 60 * 1000;
  });
  const groups = new Map();
  for (const work of matureRows) {
    if (!groups.has(work.platform)) groups.set(work.platform, []);
    groups.get(work.platform).push(work);
  }
  const benchmarks = {};
  const eligible = [];
  for (const [platform, works] of groups.entries()) {
    const values = works.map((work) => metricValue(work, "views"));
    if (values.length < 3) continue;
    benchmarks[platform] = {
      median: percentile(values, .5),
      topCut: percentile(values, .8),
      lowCut: percentile(values, .2),
    };
    eligible.push(...works);
  }
  const relativeScore = (work) => {
    const benchmark = benchmarks[work.platform];
    const views = metricValue(work, "views") || 0;
    return benchmark.median > 0 ? views / benchmark.median : views;
  };
  const good = eligible
    .filter((work) => {
      const benchmark = benchmarks[work.platform];
      const views = metricValue(work, "views");
      return views >= benchmark.topCut && views > benchmark.median;
    })
    .sort((a, b) => relativeScore(b) - relativeScore(a) || chronologicalTime(b) - chronologicalTime(a));
  const bad = eligible
    .filter((work) => {
      const benchmark = benchmarks[work.platform];
      const views = metricValue(work, "views");
      return views <= benchmark.lowCut && views < benchmark.median;
    })
    .sort((a, b) => relativeScore(a) - relativeScore(b) || chronologicalTime(b) - chronologicalTime(a));
  const verdictKeys = new Set([...good, ...bad].map(mediaWorkKey));
  const eligibleKeys = new Set(eligible.map(mediaWorkKey));
  const neutral = eligible.filter((work) => !verdictKeys.has(mediaWorkKey(work)));
  const pending = weekly.rows.filter((work) => !eligibleKeys.has(mediaWorkKey(work)));
  return { benchmarks, good, bad, neutral, pending };
}

function weeklyDisplayTitle(work) {
  const title = String(work.title || "")
    .replace(/<topic[^>]*>.*?<\/topic>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!title) return `${work.platform || "平台"}未返回标题`;
  return title.length > 62 ? `${title.slice(0, 62)}…` : title;
}

function weeklyVerdictComparison(work, benchmark, kind) {
  const views = metricValue(work, "views") || 0;
  if (benchmark.median <= 0) return `高出本周同平台中位 ${formatMetric(views)}`;
  const ratio = views / benchmark.median;
  return kind === "good"
    ? `${ratio.toFixed(ratio >= 10 ? 0 : 1)}× 本周同平台中位`
    : `仅为本周同平台中位 ${Math.round(ratio * 100)}%`;
}

function renderWeeklyVerdictList(target, rows, kind, benchmarks) {
  const container = document.querySelector(target);
  container.innerHTML = rows.length ? rows.map((work, index) => {
    const url = safeWorkUrl(work);
    const content = `
      <span class="weekly-verdict-rank">${String(index + 1).padStart(2, "0")}</span>
      <span class="weekly-verdict-platform">${escapeHtml(String(work.platform || "平台").slice(0, 1))}</span>
      <span class="weekly-verdict-copy">
        <b>${escapeHtml(weeklyDisplayTitle(work))}</b>
        <small>${escapeHtml(work.platform || "未知平台")} · ${escapeHtml(contentTypeLabel(work))} · ${escapeHtml(String(work.publishedAt || "时间未知").slice(5, 16))}</small>
      </span>
      <span class="weekly-verdict-metrics"><b>${employeeValue(work.views)}</b><small>播放 / 阅读 · ${employeeValue(work.interactions)} 互动</small></span>
      <span class="weekly-verdict-compare">${escapeHtml(weeklyVerdictComparison(work, benchmarks[work.platform], kind))}</span>
      <span class="weekly-verdict-link">${url ? "看原帖 ↗" : "暂无原帖链接"}</span>
    `;
    return url
      ? `<a class="weekly-verdict-row ${kind}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${content}</a>`
      : `<div class="weekly-verdict-row ${kind} no-link">${content}</div>`;
  }).join("") : `<div class="weekly-empty"><span>${kind === "good" ? "本周暂无达到领先线的成熟内容" : "本周暂无落入偏弱区的成熟内容"}</span></div>`;
}

function shortDate(timestamp) {
  return new Date(timestamp).toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" });
}

function renderWeeklyMediaData() {
  const weekly = recentWeekMediaData();
  const review = weeklyReviewGroups(weekly);
  const leadShare = weekly.lead && weekly.views > 0 ? weekly.lead.views / weekly.views : null;
  document.querySelector("#weeklyDateRange").textContent = `${shortDate(weekly.start)}—${shortDate(weekly.end)}`;
  document.querySelector("#weeklyWorkCount").textContent = employeeValue(weekly.rows.length);
  document.querySelector("#weeklyViewCount").textContent = employeeValue(weekly.views);
  document.querySelector("#weeklyInteractionCount").textContent = employeeValue(weekly.interactions);
  document.querySelector("#weeklyLeadShare").textContent = leadShare === null ? "—" : `${Math.round(leadShare * 100)}%`;
  document.querySelector("#weeklyLeadPlatform").textContent = weekly.lead
    ? `${weekly.lead.platform}贡献最多可见流量`
    : "平台暂未返回";
  document.querySelector("#weeklyPlatformCount").textContent = weekly.platforms.length
    ? `${weekly.platforms.length} 个平台`
    : "平台未返回";
  document.querySelector("#weeklyPlatformList").innerHTML = weekly.platforms.length
    ? weekly.platforms.map((platform) => {
      const share = weekly.views > 0 ? Math.round(platform.views / weekly.views * 100) : 0;
      return `
        <div class="weekly-platform-row">
          <span>${escapeHtml(String(platform.platform || "平台").slice(0, 1))}</span>
          <div><b>${escapeHtml(platform.platform || "未知平台")}</b><small>${employeeValue(platform.works)} 条 · ${employeeValue(platform.interactions)} 次已返回互动${platform.hasMissingInteractions ? " · 部分指标未返回" : ""}</small></div>
          <strong>${employeeValue(platform.views)}<small>${share}%</small></strong>
        </div>
      `;
    }).join("")
    : '<div class="weekly-empty">近 7 天平台数据暂未返回</div>';
  document.querySelector("#weeklyTopList").innerHTML = weekly.top.length
    ? weekly.top.map((work, index) => {
      const content = `
        <span>${String(index + 1).padStart(2, "0")}</span>
        <div><b>${escapeHtml(work.title || "平台未返回标题")}</b><small>${escapeHtml(work.platform || "未知平台")} · ${escapeHtml(work.publishedAt || "时间未知")}</small></div>
        <strong>${employeeValue(work.views)}<small>${employeeValue(work.interactions)} 互动</small></strong>
      `;
      const url = safeWorkUrl(work);
      return url
        ? `<a class="weekly-top-row" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${content}</a>`
        : `<div class="weekly-top-row">${content}</div>`;
    }).join("")
    : '<div class="weekly-empty">近 7 天作品数据暂未返回</div>';
  document.querySelector("#weeklyGoodCount").textContent = employeeValue(review.good.length);
  document.querySelector("#weeklyBadCount").textContent = employeeValue(review.bad.length);
  document.querySelector("#weeklyJudgedCount").textContent = employeeValue(review.good.length + review.bad.length);
  document.querySelector("#weeklyNeutralCount").textContent = employeeValue(review.neutral.length);
  document.querySelector("#weeklyPendingCount").textContent = employeeValue(review.pending.length);
  renderWeeklyVerdictList("#weeklyGoodList", review.good, "good", review.benchmarks);
  renderWeeklyVerdictList("#weeklyBadList", review.bad, "bad", review.benchmarks);
}

function currentTeamRecommendation() {
  const media = state.media;
  const model = state.viralModel;
  const rolling = model?.rolling;
  const strongest = rolling?.factorStability?.find(
    (factor) => factor.positiveFolds === rolling.folds.length && factor.averageLift > 0,
  );
  if (strongest) {
    return {
      title: `把「${strongest.label}」用于一个相邻主题，先做 1 条对照内容。`,
      proof: `${rolling.folds.length} 段时间回测都为正，平均比同平台基准高 ${Math.round(strongest.averageLift * 100)} 个百分点；发布后仍以真实回传结果复核。`,
      source: `${model.matureSamples} 条成熟作品 · 同平台比较`,
    };
  }
  const missingPlatforms = media?.coverage?.missingPlatforms || [];
  if (missingPlatforms.length) {
    return {
      title: `先补齐 ${missingPlatforms.slice(0, 2).join("、")} 的数据回传。`,
      proof: `当前只接通 ${media.coverage.connectedPlatforms}/${media.coverage.totalPlatforms} 个平台；覆盖不完整时，不扩大内容结论。`,
      source: "平台覆盖 · media-data.json",
    };
  }
  const waitingMetrics = media?.summary?.waitingMetrics;
  if (Number.isFinite(Number(waitingMetrics)) && Number(waitingMetrics) > 0) {
    return {
      title: `先回查 ${formatMetric(waitingMetrics)} 条等待回传的作品。`,
      proof: "这些作品有发布记录但没有传播数据，暂时不能判断好坏，也不能把空值当成 0。",
      source: "发布记录与指标回传差集",
    };
  }
  return {
    title: "继续积累同平台样本，暂不扩大结论。",
    proof: "当前证据还不足以形成跨时间稳定规律，系统只保留观察，不把相关性写成因果。",
    source: media ? "真实媒体数据" : "等待真实数据",
  };
}

function employeeDuty(ready, partial = false) {
  if (ready) return { status: "在岗", statusClass: "online" };
  if (partial) return { status: "待交接", statusClass: "partial" };
  return { status: "待连接", statusClass: "offline" };
}

function buildEmployeeSnapshots() {
  const media = state.media;
  const overview = state.overview;
  const summary = media?.summary || {};
  const counts = overview?.counts || {};
  const overviewReady = Boolean(overview?.generatedAt);
  const mediaReady = Boolean(media?.generatedAt);
  const evaluation = state.mediaEvaluation;
  const generationOnline = overview?.generationOnline === true || overview?.endpoints?.contentGeneration === "online";
  const bridgeOnline = overview?.bridgeOnline === true;
  const firstTopic = overview?.topics?.[0];
  const recommendation = currentTeamRecommendation();

  const snapshots = [
    {
      ...employeeDefinitions[0],
      ...employeeDuty(overviewReady),
      primaryMetric: overviewReady ? employeeValue(counts.topics) : "—",
      primaryLabel: "已验证选题",
      secondaryMetric: overviewReady ? employeeValue(overview?.topics?.length) : "—",
      secondaryLabel: "本次读取样本",
      taskTitle: firstTopic?.title || (overviewReady ? "等待新的真实需求信号" : "正在读取真实选题"),
      taskProof: firstTopic
        ? `来自真实选题接口；当前角度：${firstTopic.angle || firstTopic.summary || "待补充"}。`
        : overviewReady ? "选题接口已连接，当前没有满足门槛的新记录。" : "接口未返回前，不伪造岗位产出。",
      taskSource: firstTopic ? "真实选题库" : "等待选题数据",
    },
    {
      ...employeeDefinitions[1],
      ...employeeDuty(overviewReady && generationOnline, overviewReady),
      primaryMetric: overviewReady ? employeeValue(counts.drafts) : "—",
      primaryLabel: "累计草稿",
      secondaryMetric: overviewReady ? employeeValue(counts.weeklyDrafts) : "—",
      secondaryLabel: "本周草稿",
      taskTitle: generationOnline
        ? `把${firstTopic ? `「${firstTopic.title}」` : "当前高意向选题"}转成内容任务`
        : "等待内容生成服务恢复",
      taskProof: overviewReady
        ? `内容生成服务${generationOnline ? "已连接" : "暂未在线"}；本周真实草稿 ${employeeValue(counts.weeklyDrafts)} 条。`
        : "运行 API 未返回，草稿数量保持未知。",
      taskSource: "/api/content/generate",
    },
    {
      ...employeeDefinitions[2],
      ...employeeDuty(overviewReady && generationOnline, overviewReady),
      primaryMetric: generationOnline ? "在线" : "—",
      primaryLabel: "Image2 视觉服务",
      secondaryMetric: "—",
      secondaryLabel: "视觉任务未单独统计",
      taskTitle: hasEmployeeNumber(counts.drafts) && Number(counts.drafts) > 0
        ? "为已确认草稿准备候选视觉"
        : "等待内容策划师交接草稿",
      taskProof: overviewReady
        ? `${employeeValue(counts.drafts)} 条草稿可进入内容工作台；本页不把草稿数冒充为图片产出。`
        : "运行 API 未返回，视觉任务保持未知。",
      taskSource: "Image2 生成队列",
    },
    {
      ...employeeDefinitions[3],
      ...employeeDuty(mediaReady && overviewReady && bridgeOnline, mediaReady || overviewReady),
      primaryMetric: mediaReady ? employeeValue(summary.published) : "—",
      primaryLabel: "成功发布记录",
      secondaryMetric: overviewReady ? employeeValue(counts.activeJobs) : "—",
      secondaryLabel: "运行中任务",
      taskTitle: bridgeOnline
        ? `${employeeValue(counts.activeJobs)} 个任务正在平台队列中`
        : "等待发布桥恢复后继续交接",
      taskProof: mediaReady
        ? `历史成功发布 ${employeeValue(summary.published)} 条；只读取平台状态，不在本页直接发布。`
        : "媒体发布记录尚未返回。",
      taskSource: "发布队列与平台回查",
    },
    {
      ...employeeDefinitions[4],
      ...employeeDuty(mediaReady && Boolean(evaluation), mediaReady),
      primaryMetric: evaluation ? employeeValue(evaluation.eligible.length) : "—",
      primaryLabel: "同平台可比样本",
      secondaryMetric: evaluation ? employeeValue(evaluation.good.length) : "—",
      secondaryLabel: "值得继续测试",
      taskTitle: recommendation.title,
      taskProof: recommendation.proof,
      taskSource: recommendation.source,
    },
    {
      ...employeeDefinitions[5],
      ...employeeDuty(overviewReady),
      primaryMetric: overviewReady ? employeeValue(counts.leads) : "—",
      primaryLabel: "累计线索",
      secondaryMetric: overviewReady ? employeeValue(counts.weeklyLeads) : "—",
      secondaryLabel: "本周新增",
      taskTitle: hasEmployeeNumber(counts.weeklyLeads) && Number(counts.weeklyLeads) > 0
        ? `整理本周 ${employeeValue(counts.weeklyLeads)} 条新增线索`
        : "等待可归因咨询进入线索表",
      taskProof: overviewReady
        ? `当前累计 ${employeeValue(counts.leads)} 条；岗位只负责归因和整理，成交判断交给人工。`
        : "线索接口未返回，数量保持未知。",
      taskSource: "D1 / leads",
    },
  ];

  return { snapshots, media, mediaReady, overviewReady, summary, counts };
}

function renderEmployeeTeam() {
  const { snapshots, media, mediaReady, overviewReady, summary, counts } = buildEmployeeSnapshots();
  const systemState = document.querySelector("#employeeSystemState");
  systemState.className = `employee-live-state ${mediaReady && overviewReady ? "online" : mediaReady || overviewReady ? "partial" : "offline"}`;
  systemState.innerHTML = `<i></i>${mediaReady && overviewReady ? "双源数据已接通" : mediaReady || overviewReady ? "部分岗位已接通" : "正在连接"}`;
  document.querySelector("#employeeStatusDetail").textContent = mediaReady && overviewReady
    ? "媒体数据与运行 API 均已更新；每名员工只读取与自己岗位有关的真实状态。"
    : mediaReady || overviewReady
      ? "已有部分岗位数据；未返回的任务与产出保持为未知。"
      : "正在接入真实媒体数据与运行状态。";

  const selected = snapshots.find((employee) => employee.id === state.activeEmployee) || snapshots[0];
  state.activeEmployee = selected.id;
  document.querySelector("#employeeRoster").innerHTML = snapshots.map((employee) => `
    <button class="employee-roster-item ${employee.id === selected.id ? "active" : ""}" type="button" data-employee-id="${escapeHtml(employee.id)}" aria-pressed="${employee.id === selected.id}">
      <span>${escapeHtml(employee.number)}</span>
      <div><small>${escapeHtml(employee.department)}</small><b>${escapeHtml(employee.name)}</b><p>${escapeHtml(employee.primaryMetric)} · ${escapeHtml(employee.primaryLabel)}</p></div>
      <strong class="${escapeHtml(employee.statusClass)}"><i></i>${escapeHtml(employee.status)}</strong>
    </button>
  `).join("");

  document.querySelector("#employeeDepartment").textContent = selected.department;
  document.querySelector("#employeeName").textContent = selected.name;
  const duty = document.querySelector("#employeeDutyState");
  duty.className = `employee-duty-state ${selected.statusClass}`;
  duty.innerHTML = `<i></i>${escapeHtml(selected.status)}`;
  document.querySelector("#employeeMission").textContent = selected.mission;
  document.querySelector("#employeeInput").textContent = selected.input;
  document.querySelector("#employeeOutput").textContent = selected.output;
  document.querySelector("#employeeBoundary").textContent = selected.boundary;
  document.querySelector("#employeeTaskTitle").textContent = selected.taskTitle;
  document.querySelector("#employeeTaskProof").textContent = selected.taskProof;
  document.querySelector("#employeeTaskSource").textContent = selected.taskSource;
  document.querySelector("#employeePrimaryMetric").textContent = selected.primaryMetric;
  document.querySelector("#employeePrimaryLabel").textContent = selected.primaryLabel;
  document.querySelector("#employeeSecondaryMetric").textContent = selected.secondaryMetric;
  document.querySelector("#employeeSecondaryLabel").textContent = selected.secondaryLabel;
  const workspaceButton = document.querySelector("#employeeWorkspaceButton");
  workspaceButton.textContent = selected.actionLabel;
  workspaceButton.dataset.employeeView = selected.targetView || "";
  workspaceButton.dataset.employeeTab = selected.targetTab || "";

  document.querySelectorAll("[data-employee-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeEmployee = button.dataset.employeeId;
      renderEmployeeTeam();
    });
  });

  const onlineCount = snapshots.filter((employee) => employee.statusClass === "online").length;
  document.querySelector("#employeeOnlineCount").textContent = `${onlineCount}/6`;
  document.querySelector("#employeeOnlineLabel").textContent = onlineCount === 6 ? "全部岗位已接通" : `${6 - onlineCount} 个岗位等待数据或工具`;
  document.querySelector("#employeeMetricWorks").textContent = mediaReady ? employeeValue(summary.withMetrics) : "—";
  document.querySelector("#employeePublishedWorks").textContent = mediaReady ? employeeValue(summary.published) : "—";
  document.querySelector("#employeeWeeklyLeads").textContent = overviewReady ? employeeValue(counts.weeklyLeads) : "—";
  document.querySelector("#employeeLeadState").textContent = overviewReady
    ? `累计 ${employeeValue(counts.leads)} 条真实线索`
    : "运行 API 未返回";

  const updatedAt = mediaReady
    ? new Date(media.generatedAt).toLocaleString("zh-CN", { hour12: false })
    : "—";
  document.querySelector("#employeeEvidenceTime").textContent = mediaReady ? `更新于 ${updatedAt}` : "—";
  const platforms = [...(media?.platforms || [])]
    .sort((a, b) => Number(b.metrics || 0) - Number(a.metrics || 0) || Number(b.works || 0) - Number(a.works || 0))
    .slice(0, 6);
  document.querySelector("#employeeEvidenceList").innerHTML = platforms.length
    ? platforms.map((platform) => `
      <div class="employee-evidence-row">
        <span>${escapeHtml(String(platform.platform || "平台").slice(0, 1))}</span>
        <div><b>${escapeHtml(platform.platform || "未知平台")}</b><small>${employeeValue(platform.success)} 条成功发布 · ${employeeValue(platform.metrics)} 条指标回传</small></div>
        <strong class="${Number(platform.metrics || 0) > 0 ? "live" : ""}">${Number(platform.metrics || 0) > 0 ? "可判断" : "待回传"}</strong>
      </div>
    `).join("")
    : '<div class="empty-state"><b>正在读取平台数据</b><span>数据到达后按平台显示岗位可用证据。</span></div>';
  renderWeeklyMediaData();
}

function mediaStatus(work) {
  if (work.publishStatus === "失败") return "失败";
  return work.metricStatus || "等待回传";
}

function renderMediaTable() {
  const keyword = document.querySelector("#mediaSearch").value.trim().toLowerCase();
  const platform = document.querySelector("#mediaPlatformFilter").value;
  const status = document.querySelector("#mediaStatusFilter").value;
  const rows = mediaSourceRows().filter((work) => {
    const haystack = `${work.title || ""} ${work.topic || ""} ${work.account || ""}`.toLowerCase();
    return (!keyword || haystack.includes(keyword))
      && (platform === "all" || work.platform === platform)
      && (status === "all" || mediaStatus(work) === status);
  });
  state.visibleMediaWorks = rows;
  document.querySelector("#mediaResultSummary").textContent = `${rows.length} 条记录 · 点击标题直接打开平台作品`;
  const body = document.querySelector("#mediaTableBody");
  body.innerHTML = rows.length ? rows.map((work) => {
    const statusName = mediaStatus(work);
    const analysis = work.analysis || {};
    return `
      <tr>
        <td>${safeWorkUrl(work)
          ? `<a class="media-work-button" href="${escapeHtml(safeWorkUrl(work))}" target="_blank" rel="noopener noreferrer"><b>${escapeHtml(work.title || "未命名作品")}</b><small>${escapeHtml(work.publishedAt || "时间未知")} · ${escapeHtml(work.topic || "待归类")}</small></a>`
          : `<span class="media-work-button"><b>${escapeHtml(work.title || "未命名作品")}</b><small>${escapeHtml(work.publishedAt || "时间未知")} · ${escapeHtml(work.topic || "待归类")}</small></span>`}</td>
        <td><span class="media-platform-tag">${escapeHtml(work.platform || "未知")}</span></td>
        <td><strong>${formatMetric(work.views)}</strong></td>
        <td><strong>${formatMetric(work.interactions)}</strong></td>
        <td><span class="media-data-status ${statusName === "已回传" ? "live" : statusName === "失败" ? "risk" : ""}">${escapeHtml(statusName)}</span></td>
        <td><span class="media-stage">${escapeHtml(analysis.stage || "待拆解")}</span></td>
      </tr>
    `;
  }).join("") : '<tr><td colspan="6"><div class="empty-state"><b>没有匹配作品</b><span>调整搜索词、平台或数据状态。</span></div></td></tr>';
}

function renderMedia() {
  const data = state.media;
  if (!data) return;
  document.querySelector("#mediaSyncState").textContent = "真实数据已接通";
  document.querySelector("#mediaSyncTime").textContent = `更新于 ${new Date(data.generatedAt).toLocaleString("zh-CN", { hour12: false })}`;
  state.mediaEvaluation = evaluateMediaWorks();
  state.viralModel = trainViralModel(state.mediaEvaluation.eligible);
  const rolling = state.viralModel.rolling;
  const strongest = rolling.factorStability
    .find((factor) => factor.positiveFolds === rolling.folds.length && factor.averageLift > 0);
  document.querySelector("#mediaGoodCount").textContent = formatMetric(state.mediaEvaluation.good.length);
  document.querySelector("#mediaStopCount").textContent = formatMetric(state.mediaEvaluation.stop.length);
  document.querySelector("#mediaCoreInsight").textContent = strongest
    ? `先复制「${strongest.label}」，它通过了四段时间回测。`
    : "先继续积累同平台数据，现在不急着下结论。";
  document.querySelector("#mediaInsightProof").textContent = strongest
    ? `四段都为正，平均比基准高 ${Math.round(strongest.averageLift * 100)} 个百分点；结论来自 ${state.viralModel.matureSamples} 条成熟作品。`
    : "只有同平台样本足够，才会进入“值得复制”或“应该停止”。";

  renderAdvancedDashboard();

  const platformSelect = document.querySelector("#mediaPlatformFilter");
  const current = platformSelect.value;
  platformSelect.innerHTML = '<option value="all">全部平台</option>'
    + (data.platforms || []).map((item) => `<option value="${escapeHtml(item.platform)}">${escapeHtml(item.platform)}</option>`).join("");
  platformSelect.value = [...platformSelect.options].some((option) => option.value === current) ? current : "all";
  renderMediaDecisionBoard();
  renderMediaTable();
  renderViralAnalysis();
  renderEmployeeTeam();
}

async function loadMedia({ notify = false } = {}) {
  document.querySelector("#mediaSyncState").textContent = "正在读取真实数据";
  try {
    const response = await fetch("./media-data.json", { cache: "no-store" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.ok) throw new Error(payload.error || `HTTP ${response.status}`);
    state.media = payload;
    renderMedia();
    document.querySelector(".system-status").classList.remove("offline");
    document.querySelector("#systemStatusTitle").textContent = "媒体数据已接通";
    document.querySelector("#systemStatusDetail").textContent = `${payload.coverage?.connectedPlatforms || 0} 个平台正在回传`;
    if (notify) showToast(`已读取 ${payload.summary?.works || 0} 条发布记录并完成拆解`);
  } catch (error) {
    document.querySelector("#mediaSyncState").textContent = "数据暂不可用";
    document.querySelector("#mediaSyncTime").textContent = error instanceof Error ? error.message : "读取失败";
    if (notify) showToast("数据读取失败，已保留当前筛选条件");
  }
}

function exportMediaRows() {
  const rows = state.visibleMediaWorks;
  if (!rows.length) return showToast("当前没有可导出的记录");
  const columns = [
    ["平台", "platform"], ["发布时间", "publishedAt"], ["作品", "title"], ["主题", "topic"],
    ["阅读或播放", "views"], ["互动", "interactions"], ["数据状态", "metricStatus"],
    ["诊断环节", "analysis.stage"], ["下一步动作", "analysis.action"],
  ];
  const read = (row, key) => key.split(".").reduce((value, part) => value?.[part], row);
  const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const csv = [
    columns.map(([label]) => quote(label)).join(","),
    ...rows.map((row) => columns.map(([, key]) => quote(read(row, key))).join(",")),
  ].join("\n");
  const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `颜汝新媒体作品复盘_${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
  showToast(`已导出 ${rows.length} 条记录`);
}

function renderEndpointRows(targetId) {
  const target = document.querySelector(`#${targetId}`);
  const endpoints = state.overview?.endpoints || {};
  target.innerHTML = Object.entries(endpointNames).map(([key, [name, path]]) => {
    const status = endpoints[key] || "error";
    const statusName = status === "online" ? "已连接" : status === "offline" ? "服务离线" : "未检测";
    return `<div class="endpoint-row ${escapeHtml(status)}"><i></i><div><b>${escapeHtml(name)}</b><small>${escapeHtml(path)}</small></div><span>${statusName}</span></div>`;
  }).join("");
}

function renderOverview() {
  const data = state.overview;
  const counts = data?.counts || {};
  document.querySelector("#metricTopics").textContent = counts.topics ?? "—";
  document.querySelector("#metricDrafts").textContent = counts.drafts ?? "—";
  document.querySelector("#metricWeeklyDrafts").textContent = `本周 ${counts.weeklyDrafts ?? "—"} 条`;
  document.querySelector("#metricJobs").textContent = counts.activeJobs ?? "—";
  document.querySelector("#metricLeads").textContent = counts.leads ?? "—";
  document.querySelector("#metricWeeklyLeads").textContent = `本周 ${counts.weeklyLeads ?? "—"} 条`;
  document.querySelector("#leadTotal").textContent = counts.leads ?? "—";
  document.querySelector("#leadWeekly").textContent = counts.weeklyLeads ?? "—";
  const topicBadge = document.querySelector("#topicBadge");
  const publishBadge = document.querySelector("#publishBadge");
  const leadBadge = document.querySelector("#leadBadge");
  if (topicBadge) topicBadge.textContent = counts.topics ?? "—";
  if (publishBadge) publishBadge.textContent = counts.activeJobs ?? "—";
  if (leadBadge) leadBadge.textContent = counts.leads ?? "—";

  const topics = data?.topics || [];
  document.querySelector("#overviewTopics").innerHTML = topics.length
    ? topics.map((topic) => `<div class="record-row"><div><b>${escapeHtml(topic.title)}</b><small>${escapeHtml(topic.angle || topic.summary)}</small></div><span>${Number(topic.inquiryCount || 0)} 条询单</span></div>`).join("")
    : '<div class="empty-state"><b>暂无已核验选题</b><span>选题接口正常，当前数据库没有满足门槛的记录。</span></div>';
  renderEndpointRows("overviewEndpoints");
  renderEmployeeTeam();
}

function renderTopics() {
  const keyword = document.querySelector("#topicSearch").value.trim().toLowerCase();
  const filter = document.querySelector("#topicFilter").value;
  const topics = state.topics.filter((topic) => {
    const matches = `${topic.title} ${topic.angle} ${topic.summary}`.toLowerCase().includes(keyword);
    return matches && (filter !== "high" || Number(topic.inquiryCount || 0) >= 10);
  });
  document.querySelector("#topicResultCount").textContent = `${topics.length} 个结果`;
  document.querySelector("#topicBoard").innerHTML = topics.length
    ? topics.map((topic) => `
      <article class="topic-card">
        <span>${escapeHtml(topic.platform || "已核验选题")}</span>
        <h3>${escapeHtml(topic.title)}</h3>
        <p>${escapeHtml(topic.angle || topic.summary || "暂无摘要")}</p>
        <div class="topic-meta"><span>${Number(topic.followerCount || 0)} 粉 · ${Number(topic.inquiryCount || 0)} 条询单</span><button data-use-topic="${escapeHtml(topic.id)}">生成内容</button></div>
      </article>
    `).join("")
    : '<div class="module-card empty-state"><b>没有匹配结果</b><span>清空搜索词或等待选题采集接口写入新数据。</span></div>';
  document.querySelectorAll("[data-use-topic]").forEach((button) => {
    button.addEventListener("click", () => {
      const topic = state.topics.find((item) => item.id === button.dataset.useTopic);
      document.querySelector("#generationTopic").value = topic?.title || "";
      syncIndustryControls();
      switchView("content");
      showToast("选题已带入内容生产");
    });
  });
}

function renderPublish() {
  const accounts = state.overview?.accounts || [];
  const jobs = state.overview?.jobs || [];
  document.querySelector("#accountGrid").innerHTML = accounts.length
    ? accounts.map((account) => {
      const name = account.accountName || account.name || account.platform || "已连接账号";
      const platform = account.platform || account.type || "内容平台";
      return `<div class="account-card"><span>${escapeHtml(String(platform).slice(0, 1))}</span><div><b>${escapeHtml(name)}</b><small>${escapeHtml(platform)}</small></div><i>已连接</i></div>`;
    }).join("")
    : '<div class="empty-state"><b>暂未读取到平台账号</b><span>发布桥离线或尚未上报账号心跳。</span></div>';
  document.querySelector("#publishJobs").innerHTML = jobs.length
    ? jobs.map((job) => `<div class="record-row"><div><b>${escapeHtml(job.account_name || job.platform || "发布任务")}</b><small>${escapeHtml(job.error || job.draft_id || job.id)}</small></div><span>${escapeHtml(job.status)}</span></div>`).join("")
    : '<div class="empty-state"><b>暂无发布任务</b><span>这里只读取队列，不会自动提交正式发布。</span></div>';
}

function setApiUnavailable(message) {
  const statusBox = document.querySelector(".system-status");
  if (state.activeView === "media" && state.media) {
    statusBox.classList.remove("offline");
    document.querySelector("#systemStatusTitle").textContent = "媒体数据已接通";
    document.querySelector("#systemStatusDetail").textContent = `${state.media.coverage?.connectedPlatforms || 0} 个平台正在回传`;
  } else {
    statusBox.classList.add("offline");
    document.querySelector("#systemStatusTitle").textContent = "API 暂未连接";
    document.querySelector("#systemStatusDetail").textContent = message;
  }
  document.querySelector("#drawerHealthTitle").textContent = "服务不可用";
  document.querySelector("#drawerHealthDetail").textContent = message;
  document.querySelector(".drawer-summary").classList.add("offline");
  state.overview = { endpoints: {} };
  renderEndpointRows("endpointList");
  renderOverview();
}

async function loadOverview({ notify = false } = {}) {
  document.querySelector("#overviewUpdated").textContent = "正在同步";
  try {
    const response = await fetch("/api/operation/overview", { cache: "no-store" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || `HTTP ${response.status}`);
    state.overview = payload;
    const bridgeOnline = Boolean(payload.bridgeOnline);
    document.querySelector(".system-status").classList.toggle("offline", !bridgeOnline);
    document.querySelector("#systemStatusTitle").textContent = bridgeOnline ? "自动化运行中" : "数据 API 已连接";
    document.querySelector("#systemStatusDetail").textContent = bridgeOnline
      ? `${payload.counts?.activeJobs || 0} 个发布任务运行中`
      : "本机生成/发布桥当前离线";
    document.querySelector(".drawer-summary").classList.toggle("offline", !bridgeOnline);
    document.querySelector("#drawerHealthTitle").textContent = bridgeOnline ? "全部核心服务在线" : "数据在线，自动化桥离线";
    document.querySelector("#drawerHealthDetail").textContent = `更新于 ${new Date(payload.generatedAt).toLocaleTimeString("zh-CN", { hour12: false })}`;
    document.querySelector("#overviewUpdated").textContent = "刚刚更新";
    renderEndpointRows("endpointList");
    renderOverview();
    renderPublish();
    if (notify) showToast("API 状态已刷新");
  } catch (error) {
    setApiUnavailable(error instanceof Error ? error.message : "无法读取接口");
    if (notify) showToast("API 暂不可用，页面功能仍可浏览");
  }
}

async function loadTopics({ notify = false } = {}) {
  const board = document.querySelector("#topicBoard");
  board.innerHTML = '<div class="module-card empty-state"><b>正在读取真实选题</b><span>连接 /api/topics</span></div>';
  try {
    const query = new URLSearchParams({ industryId: selectedIndustryId() });
    const response = await fetch(`/api/topics?${query}`, { cache: "no-store" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || `HTTP ${response.status}`);
    state.topics = Array.isArray(payload.topics) ? payload.topics : [];
    renderTopics();
    if (notify) showToast(`已读取 ${state.topics.length} 个核验选题`);
  } catch (error) {
    board.innerHTML = `<div class="module-card empty-state"><b>选题接口暂不可用</b><span>${escapeHtml(error instanceof Error ? error.message : "请求失败")}</span></div>`;
  }
}

async function submitGeneration(event) {
  event.preventDefault();
  const button = document.querySelector("#generateButton");
  const result = document.querySelector("#generationResult");
  const platformMap = {
    xiaohongshu: "小红书图文",
    wechat: "公众号文章",
    douyin: "抖音视频",
  };
  button.disabled = true;
  button.textContent = "正在提交…";
  result.className = "job-result";
  result.textContent = "正在连接内容生成 API…";
  try {
    const response = await fetch("/api/content/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phase: "copy",
        industryId: selectedIndustryId(),
        topic: document.querySelector("#generationTopic").value.trim(),
        platform: platformMap[document.querySelector("#generationPlatform").value],
        tone: "yanru",
        aspectRatio: "3:4",
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || `HTTP ${response.status}`);
    result.className = "job-result success";
    result.textContent = `任务已进入真实队列\n\n任务编号：${payload.draft?.id || "已创建"}\n状态：${payload.draft?.status || "copy_queued"}\n服务：${payload.provider || "codex-local"}`;
    showToast("内容任务已创建");
    await loadOverview();
  } catch (error) {
    result.className = "job-result error";
    result.textContent = `未创建任务\n\n${error instanceof Error ? error.message : "生成接口请求失败"}\n\n系统没有伪造成功，也没有重复提交。`;
  } finally {
    button.disabled = false;
    button.textContent = "创建生成任务";
  }
}

document.querySelector("#projectSwitcher").addEventListener("click", (event) => {
  event.stopPropagation();
  projectMenu.classList.toggle("open");
});
document.querySelectorAll(".project-menu button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".project-menu button").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    document.querySelector("#projectSwitcher span").textContent = button.querySelector("span").textContent;
    projectMenu.classList.remove("open");
    showToast(`已切换到「${button.querySelector("span").textContent}」`);
  });
});
document.addEventListener("click", () => projectMenu.classList.remove("open"));

document.querySelectorAll("[data-modal]").forEach((button) => {
  const titles = { new: "新建获客项目", edit: "编辑获客项目", assets: "管理获客资料", task: "添加获客动作" };
  button.addEventListener("click", () => openModal(titles[button.dataset.modal]));
});
document.querySelectorAll("[data-edit]").forEach((button) => {
  const titles = { strategy: "编辑获客增长主线", quarter: "编辑季度流量重点", month: "编辑本月执行清单", calendar: "编辑获客日历" };
  button.addEventListener("click", () => openModal(titles[button.dataset.edit]));
});
document.querySelectorAll(".objective").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".objective").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    showToast(`已聚焦目标：${button.querySelector("b").textContent}`);
  });
});
document.querySelectorAll(".side-nav button").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
document.querySelectorAll("[data-open-view]").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.openView)));

document.querySelector("#prevMonth").addEventListener("click", () => {
  state.month -= 1;
  if (state.month < 0) { state.month = 11; state.year -= 1; }
  state.selectedDay = 1;
  renderCalendar();
  renderEvents(1);
});
document.querySelector("#nextMonth").addEventListener("click", () => {
  state.month += 1;
  if (state.month > 11) { state.month = 0; state.year += 1; }
  state.selectedDay = 1;
  renderCalendar();
  renderEvents(1);
});
document.querySelector("#todayButton").addEventListener("click", () => {
  state.year = 2026;
  state.month = 6;
  state.selectedDay = 27;
  renderCalendar();
  renderEvents(27);
});

document.querySelector("#menuButton").addEventListener("click", () => document.querySelector("#sidebar").classList.toggle("open"));
document.addEventListener("click", (event) => {
  const sidebar = document.querySelector("#sidebar");
  const menuButton = document.querySelector("#menuButton");
  if (window.innerWidth <= 860 && sidebar.classList.contains("open") && !sidebar.contains(event.target) && !menuButton.contains(event.target)) {
    sidebar.classList.remove("open");
  }
});
document.querySelector("#closeModal").addEventListener("click", closeModal);
document.querySelector("#cancelModal").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (event) => { if (event.target === modalBackdrop) closeModal(); });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closeApiDrawer();
  }
});
document.querySelector("#modalForm").addEventListener("submit", (event) => {
  event.preventDefault();
  closeModal();
  showToast("获客规划已保存，执行清单已同步更新");
});
document.querySelector("#apiConsoleButton").addEventListener("click", openApiDrawer);
document.querySelector("#apiStatusButton").addEventListener("click", openApiDrawer);
document.querySelector("#closeApiDrawer").addEventListener("click", closeApiDrawer);
drawerBackdrop.addEventListener("click", closeApiDrawer);
document.querySelector("#drawerRefresh").addEventListener("click", () => loadOverview({ notify: true }));
document.querySelector("#refreshOverview").addEventListener("click", () => loadOverview({ notify: true }));
document.querySelector("#refreshTopics").addEventListener("click", () => loadTopics({ notify: true }));
document.querySelector("#refreshPublish").addEventListener("click", () => loadOverview({ notify: true }));
document.querySelector("#topicSearch").addEventListener("input", renderTopics);
document.querySelector("#topicFilter").addEventListener("change", renderTopics);
for (const id of ["topicIndustryGroup", "generationIndustryGroup"]) {
  document.querySelector(`#${id}`).addEventListener("change", (event) => {
    state.industryGroup = event.target.value;
    state.topics = [];
    syncIndustryControls();
    if (id === "topicIndustryGroup") loadTopics();
  });
}
for (const id of ["topicMarketMode", "generationMarketMode"]) {
  document.querySelector(`#${id}`).addEventListener("change", (event) => {
    state.marketMode = event.target.value;
    state.topics = [];
    syncIndustryControls();
    if (id === "topicMarketMode") loadTopics();
  });
}
document.querySelector("#generationForm").addEventListener("submit", submitGeneration);
document.querySelector("#mediaSearch").addEventListener("input", renderMediaTable);
document.querySelector("#mediaPlatformFilter").addEventListener("change", renderMediaTable);
document.querySelector("#mediaStatusFilter").addEventListener("change", renderMediaTable);
document.querySelector("#refreshMediaButton").addEventListener("click", () => loadMedia({ notify: true }));
document.querySelector("#exportMediaButton").addEventListener("click", exportMediaRows);
document.querySelectorAll("[data-media-tab]").forEach((button) => {
  button.addEventListener("click", () => switchMediaTab(button.dataset.mediaTab));
});
document.querySelector("#employeeWorkspaceButton").addEventListener("click", (event) => {
  const button = event.currentTarget;
  if (button.dataset.employeeTab) {
    switchMediaTab(button.dataset.employeeTab);
    return;
  }
  if (button.dataset.employeeView) switchView(button.dataset.employeeView);
});
document.querySelector("#employeeNextButton").addEventListener("click", () => {
  const current = employeeDefinitions.findIndex((employee) => employee.id === state.activeEmployee);
  state.activeEmployee = employeeDefinitions[(current + 1) % employeeDefinitions.length].id;
  renderEmployeeTeam();
});
switchMediaTab(state.mediaTab);
document.querySelector("#viralPredictForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!state.viralModel) return showToast("历史模型还在加载");
  const title = document.querySelector("#viralTitle").value.trim();
  if (!title) return;
  renderViralPrediction(predictViralPotential(
    title,
    document.querySelector("#viralPlatform").value,
    document.querySelector("#viralContentType").value,
    state.viralModel,
  ));
});
document.querySelectorAll("[data-media-source]").forEach((button) => {
  button.addEventListener("click", () => {
    state.mediaSource = button.dataset.mediaSource;
    document.querySelectorAll("[data-media-source]").forEach((item) => item.classList.toggle("active", item === button));
    document.querySelector("#mediaStatusFilter").value = "all";
    renderMediaTable();
  });
});

renderCalendar();
renderEvents(27);
syncIndustryControls();
loadMedia();
loadOverview();
