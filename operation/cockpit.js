const state = { payload: null, overview: null, activePanel: 'brief', targetConnected: false, feedback: {} };

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const fmt = (value) => value == null ? '—' : new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 }).format(value);
const pct = (value) => value == null ? '—' : `${(value * 100).toFixed(value * 100 < 10 ? 1 : 0)}%`;
const escapeHtml = (value) => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
const titleOf = (work) => (work?.title || work?.description || '未命名内容').replace(/<[^>]+>/g, '').replace(/#\S+/g, '').trim() || '未命名内容';
const platformLabel = (platform) => platform || '未标注平台';

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function metricWorks() {
  return Array.isArray(state.payload?.metricWorks) ? state.payload.metricWorks : (state.payload?.works || []).filter((work) => work.metricStatus === '已回传');
}

function workKey(work) {
  return `${work.platform || 'unknown'}:${work.id || titleOf(work)}`;
}

function articleWorks() {
  return metricWorks().filter((work) => work.contentType === 'article' || /公众号|文章|头条/.test(work.platform || ''));
}

function hasMetrics(work) {
  return work.metricStatus === '已回传' && [work.views, work.interactions, work.likes, work.comments].some((value) => value !== null && value !== undefined);
}

function effectScore(work) {
  return (work.views || 0) + (work.interactions || 0) * 8 + (work.likes || 0) * 3 + (work.comments || 0) * 5;
}

function articleGroups() {
  const rows = articleWorks().filter(hasMetrics);
  const sorted = [...rows].sort((a, b) => effectScore(b) - effectScore(a));
  const good = sorted.slice(0, 3);
  const weak = [...rows].sort((a, b) => effectScore(a) - effectScore(b)).slice(0, 3);
  return { rows, good, weak };
}

function readLocalFeedback() {
  try { return JSON.parse(localStorage.getItem('yanru-article-feedback') || '{}'); } catch { return {}; }
}

function hydrateFeedback() {
  const local = readLocalFeedback();
  const remote = state.overview?.articleSystem?.feedback || [];
  state.feedback = { ...local };
  remote.forEach((item) => { state.feedback[item.work_key] = { rating: item.rating, note: item.note || '', updatedAt: item.updated_at }; });
}

function setConnection(mode, title, detail) {
  const dot = $('#connectionDot');
  dot.className = `live-dot ${mode}`;
  $('#connectionTitle').textContent = title;
  $('#connectionDetail').textContent = detail;
  $('#footerSource').textContent = detail;
  $('.footer-led').className = `footer-led ${mode}`;
}

function setDataNote() {
  const note = $('#dataNote');
  const payload = state.payload;
  if (!payload) return;
  const generated = payload.generatedAt ? new Date(payload.generatedAt) : null;
  const ageHours = generated ? (Date.now() - generated.getTime()) / 3600000 : Infinity;
  const stale = ageHours > 36;
  note.classList.toggle('stale', stale);
  note.querySelector('b').textContent = state.targetConnected ? (stale ? '快照较旧' : '已接通') : '文章系统未接入';
  note.querySelector('small').textContent = `回传时间 ${generated ? generated.toLocaleString('zh-CN', { hour12: false }) : '未提供'} · ${state.targetConnected ? '文章草稿、发布回执、平台效果已接通' : '当前只读取平台效果快照，文章系统需要登录后接通'}`;
  $('#sourceLine').textContent = `${payload.source || '数据中心快照'} · ${payload.coverage?.connectedPlatforms || '—'}/${payload.coverage?.totalPlatforms || '—'} 个平台已接通`;
  $('#todayStamp').textContent = generated ? `LAST SYNC ${generated.toLocaleDateString('zh-CN')}` : 'LAST SYNC —';
}

function renderBrief() {
  const { summary = {}, coverage: cover = {} } = state.payload || {};
  const works = summary.works || 0;
  const published = summary.published || 0;
  const failed = summary.failed || 0;
  const withMetrics = summary.withMetrics || 0;
  const waiting = summary.waitingMetrics || 0;
  const coverageRate = works ? withMetrics / works : 0;
  $('#pulseScore').textContent = pct(coverageRate);
  $('#pulseScoreBar').style.width = `${Math.min(100, coverageRate * 100)}%`;
  $('#pulseWorks').textContent = fmt(works);
  $('#pulseMetrics').textContent = fmt(withMetrics);
  $('#pulseViews').textContent = fmt(summary.views);
  $('#pulseDate').textContent = state.payload?.generatedAt ? new Date(state.payload.generatedAt).toLocaleDateString('zh-CN') : '—';
  $('#briefSignal').textContent = waiting ? `${fmt(waiting)} 条待回传` : '回传正常';
  const priorities = [
    failed ? ['01', `先处理 ${fmt(failed)} 条发布失败`, '发布链路有明确异常，先查失败原因和目标平台，不把失败记录算成有效曝光。', '执行中心'] : ['01', '发布链路保持观察', '当前快照没有新的发布失败信号，继续看平台回传是否完整。', '观察'],
    waiting ? ['02', `补齐 ${fmt(waiting)} 条作品回传`, '这些作品已有发布记录，但平台没有返回完整传播指标，暂时不能判断好坏。', '数据中心'] : ['02', '保持指标回传检查', '当前作品指标已完成回传，继续按平台中位数比较。', '数据中心'],
    (cover.missingPlatforms || []).length ? ['03', `确认 ${cover.missingPlatforms.join('、')} 的接入边界`, '这些平台当前没有有效指标回传，先确认账号权限或平台接口状态。', '连接检查'] : ['03', '把高信号内容做连续验证', '只挑已有播放与互动数据的主题，连续做同结构验证，不用单条结果下结论。', '决策中心'],
  ];
  $('#priorityList').innerHTML = priorities.map(([rank, title, desc, tag]) => `<div class="priority-row"><span>${rank}</span><div><strong>${escapeHtml(title)}</strong><small>${escapeHtml(desc)}</small></div><em>${escapeHtml(tag)}</em></div>`).join('');
  const signalItems = [
    ['昨日战役', fmt(works), '已记录的内容与发布动作', 'good'],
    ['赢下', fmt(published), `${works ? ((published / works) * 100).toFixed(1) : '—'}% 发布成功`, published / Math.max(works, 1) > .8 ? 'good' : 'warn'],
    ['掉链子', fmt(failed), '发布失败，需要回查', failed ? 'warn' : 'good'],
    ['钱 / 余额', '未接入', '财务系统尚未连接，不显示猜测值', 'warn'],
  ];
  $('#signalGrid').innerHTML = signalItems.map(([label, value, desc, type]) => `<div class="signal-item ${type}"><b>${escapeHtml(value)}</b><strong>${escapeHtml(label)}</strong><small>${escapeHtml(desc)}</small></div>`).join('');
  const top = [...metricWorks()].sort((a, b) => (b.views || 0) - (a.views || 0))[0];
  $('#topWork').innerHTML = top ? `<div class="work-rank"><span>NO. 01</span><b>${escapeHtml(platformLabel(top.platform))}</b></div><div><h3>${escapeHtml(titleOf(top))}</h3><p>${escapeHtml(top.analysis?.judgement || '已有真实指标，进入决策中心继续比较。')}</p></div><div class="work-stats"><span>播放 / 阅读 ${fmt(top.views)}</span><span>互动 ${fmt(top.interactions)}</span><span>互动率 ${pct(top.interactionRate)}</span></div>` : '<p class="muted-label">当前没有已回传作品。</p>';
}

function renderHologram() {
  const { summary = {}, coverage: cover = {}, platforms = [] } = state.payload || {};
  const metricCount = summary.withMetrics || 0;
  const redCount = summary.failed || 0;
  const yellowCount = summary.waitingMetrics || 0;
  const gapCount = (cover.missingPlatforms || []).length;
  const holo = [
    ['01', '红灯', fmt(redCount), '发布链路异常，今天必须回查'],
    ['02', '黄灯', fmt(yellowCount), '已有记录，但效果数据未回传'],
    ['03', '接入边界', fmt(gapCount), '平台或业务系统尚未接入'],
    ['04', '可判样本', fmt(metricCount), '已有数据支撑的真实样本'],
  ];
  $('#holoFlow').innerHTML = holo.map(([num, label, value, desc]) => `<div class="holo-step"><span>${num}</span><strong>${label}</strong><small>${desc}</small><b>${value}</b></div>`).join('');
  const rows = [...platforms].sort((a, b) => (b.views || 0) - (a.views || 0));
  $('#platformTable').innerHTML = `<div class="platform-row head"><span>风险来源</span><span>红灯</span><span>黄灯</span><span>证据</span><span>状态</span></div>${rows.map((row) => { const red = row.failed || 0; const yellow = Math.max(0, (row.works || 0) - (row.metrics || 0) - red); const status = red ? '红灯' : yellow ? '黄灯' : row.metrics ? '有证据' : '未接入'; return `<div class="platform-row"><span class="platform-name">${escapeHtml(platformLabel(row.platform))}</span><b class="risk-red">${fmt(red)}</b><b class="risk-yellow">${fmt(yellow)}</b><b>${fmt(row.metrics)}</b><b class="risk-status">${status}</b></div>`; }).join('')}`;
  const qualities = [
    ['夜间扫描', '内容经营', '当前快照来自蚁小二与平台概览，不是员工电脑扫描', 'ok'],
    ['员工日报', '未接入', '暂不提供员工工作量、能力和饱和度判断', 'warn'],
    ['CRM / 财务', '未接入', '客户跟进、投流成本、收入余额无法推断', 'warn'],
    ['决策偏好', '本地记录', '只记录当前页面采纳 / 驳回，不下发外部系统', 'ok'],
  ];
  $('#qualityList').innerHTML = qualities.map(([label, value, desc, type]) => `<div class="quality-row ${type === 'warn' ? 'warn' : ''}"><div><b>${escapeHtml(value)}</b><small>${escapeHtml(label)} · ${escapeHtml(desc)}</small></div><span>${type === 'warn' ? '需处理' : '正常'}</span></div>`).join('');
}

function renderDecision() {
  const works = metricWorks();
  const summary = state.payload?.summary || {};
  const continued = works.filter((work) => work.analysis?.stage === '可继续' || (work.views || 0) > 1000).length;
  const waiting = summary.waitingMetrics || 0;
  const decisions = [
    {
      id: 'red-response', tag: 'RED / 01', tone: 'red',
      title: summary.failed ? `今天先盯住 ${fmt(summary.failed)} 条失败任务` : '今天先做一次失败链路复查',
      situation: summary.failed ? '报警：发布链路出现明确失败，不能把失败记录当成有效曝光。' : '当前没有新的失败信号，保持一次链路复查。',
      action: '建议：今天亲自回查失败原因，并重点关注对应平台与账号状态。',
      evidence: `数据支撑：${fmt(summary.failed)} 条失败记录`,
      risk: summary.failed ? '风险：继续放着不管，会让后续判断建立在不完整的发布结果上。' : '风险：低；先确认没有漏掉异常。',
      certainty: summary.failed ? '优先级：高' : '优先级：例行',
    },
    {
      id: 'signal-experiment', tag: 'SIGNAL / 02', tone: 'cyan',
      title: continued ? `把 ${fmt(continued)} 条高信号内容做连续验证` : '先积累一批可比较样本',
      situation: '报警：单条内容有信号，不代表业务线已经稳定赢下。',
      action: continued ? '建议：今天安排同主题、同结构的连续实验，验证结果能不能重复出现。' : '建议：先补充可比较样本，再扩大结构改动。',
      evidence: `数据支撑：${fmt(continued)} 条内容已有较强播放或分析信号`,
      risk: '风险：中；只做单条复刻，可能把偶然结果误判成稳定方法。',
      certainty: continued ? '确定性：中高' : '确定性：待积累',
    },
    {
      id: 'data-repair', tag: 'YELLOW / 03', tone: 'amber',
      title: waiting ? `先补齐 ${fmt(waiting)} 条指标回传，再扩大判断` : '维持指标回传检查，不急着改方向',
      situation: waiting ? '黄灯：已有发布记录，但平台没有返回完整传播指标。' : '当前指标回传正常，继续观察后续快照。',
      action: waiting ? '建议：先修复数据回传，暂不把空值当成 0，也不直接判定内容无效。' : '建议：维持当前回传检查，让后续判断继续有证据。',
      evidence: `数据支撑：${fmt(waiting)} 条作品处于待回传状态`,
      risk: '风险：高；在证据不完整时扩大战术，容易把数据缺口误当成业务结论。',
      certainty: waiting ? '边界：必须先补证据' : '边界：继续监控',
    },
  ];
  let preferences = {};
  try { preferences = JSON.parse(localStorage.getItem('yanru-cockpit-decisions') || '{}'); } catch { preferences = {}; }
  const accepted = decisions.filter((decision) => preferences[decision.id] === 'accept').length;
  const rejected = decisions.filter((decision) => preferences[decision.id] === 'reject').length;
  $('#decisionCounts').innerHTML = `<div><b>${fmt(decisions.length - accepted - rejected)}</b><small>待判断</small></div><div><b>${fmt(accepted)}</b><small>已判行</small></div><div><b>${fmt(rejected)}</b><small>已判不行</small></div>`;
  $('#decisionList').innerHTML = decisions.map((decision) => { const choice = preferences[decision.id]; return `<article class="decision-row decision-${decision.tone} ${choice ? `chosen-${choice}` : ''}" data-decision-id="${decision.id}"><div class="decision-tag"><span>${escapeHtml(decision.tag)}</span><b>${choice ? (choice === 'accept' ? '已判行' : '已判不行') : '待判断'}</b></div><div class="decision-copy"><strong>${escapeHtml(decision.title)}</strong><small>${escapeHtml(decision.situation)}</small><p>${escapeHtml(decision.action)}</p><div class="decision-facts"><span>${escapeHtml(decision.evidence)}</span><span>${escapeHtml(decision.risk)}</span></div></div><div class="decision-actions"><em>${choice ? (choice === 'accept' ? '已记录你的采纳偏好' : '已记录你的拒绝偏好') : escapeHtml(decision.certainty)}</em><button type="button" data-decision-choice="accept" data-decision-id="${decision.id}">行</button><button type="button" data-decision-choice="reject" data-decision-id="${decision.id}">不行</button></div></article>`; }).join('');
  const top = [...works].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 6);
  $('#evidenceGrid').innerHTML = `<article class="evidence-card evidence-summary"><div><small>DECISION MODEL</small><small>${fmt(works.length)} 条可引用样本</small></div><div><h3>AI 会按你的“行 / 不行”调整后续建议。</h3><p>当前只保存在本机浏览器，不会假装已经学习到外部业务，也不会自动给员工下发命令。</p></div><div class="evidence-stats">本轮偏好记录：行 ${fmt(accepted)} · 不行 ${fmt(rejected)}</div></article>${top.map((work, index) => `<article class="evidence-card"><div><small>0${index + 1} · ${escapeHtml(platformLabel(work.platform))}</small><small>${fmt(work.views)} views</small></div><div><h3>${escapeHtml(titleOf(work))}</h3><p>${escapeHtml(work.analysis?.action || '保留为后续复盘样本。')}</p></div><div class="evidence-stats">互动 ${fmt(work.interactions)} · 互动率 ${pct(work.interactionRate)}</div></article>`).join('')}`;
}

function renderStrategicProgress() {
  const missions = [
    ['01', 'CORE SYSTEM', '优化 AI 大脑，就是我的神器系统', '持续优化', '收拢数据、决策、执行，继续打磨成一套真正能用的工作流。', '进度数据待接入', 'cyan'],
    ['02', 'PERSONAL IP', '打造自己的个人 IP', '每日执行', '每天发 1 条图、1 个视频，把个人表达变成稳定的内容生产线。', '日更目标：1 图 / 1 视频', 'green'],
    ['03', 'PARTNER PLAN', '优化课程 PPT，打造 10 个行业 AI 合伙人计划', '专项推进', '先把课程表达、行业模板和合伙人计划骨架打通。', '目标：10 个行业', 'amber'],
  ];
  $('#strategicProgress').innerHTML = missions.map(([num, kicker, title, status, next, progress, tone]) => `<article class="mission-card mission-${tone}"><div class="mission-top"><span>${num} · ${kicker}</span><b>${status}</b></div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(next)}</p><div class="mission-track" aria-label="${escapeHtml(progress)}"><i></i><i></i><i></i><i></i></div><div class="mission-bottom"><small>${escapeHtml(progress)}</small><em>当前推进节点</em></div></article>`).join('');
}

function renderArticleCard(work, label, tone) {
  const key = workKey(work);
  const feedback = state.feedback[key] || {};
  const ratingLabel = feedback.rating === 'up' ? '已点赞' : feedback.rating === 'down' ? '已差评' : '待评价';
  return `<article class="article-card article-${tone}" data-work-key="${escapeHtml(key)}"><div class="article-card-top"><span>${escapeHtml(label)} · ${escapeHtml(platformLabel(work.platform))}</span><b>${escapeHtml(ratingLabel)}</b></div><h3>${escapeHtml(titleOf(work))}</h3><div class="article-metrics"><span>阅读 / 播放 <b>${fmt(work.views)}</b></span><span>互动 <b>${fmt(work.interactions)}</b></span><span>互动率 <b>${pct(work.interactionRate)}</b></span></div><p>${escapeHtml(work.analysis?.judgement || work.analysis?.action || '已有回传数据，等待你的判断。')}</p><div class="article-feedback"><button class="feedback-thumb ${feedback.rating === 'up' ? 'selected' : ''}" type="button" data-feedback-rating="up" aria-label="点赞这篇文章">👍</button><button class="feedback-thumb ${feedback.rating === 'down' ? 'selected' : ''}" type="button" data-feedback-rating="down" aria-label="差评这篇文章">👎</button><input maxlength="240" value="${escapeHtml(feedback.note || '')}" placeholder="写一句评价（可选）" aria-label="文章评价"><button class="feedback-save" type="button" data-feedback-save>保存</button></div></article>`;
}

function renderArticlePerformance() {
  const { rows, good, weak } = articleGroups();
  const system = state.overview?.articleSystem;
  const status = $('#articleSystemStatus');
  status.textContent = state.targetConnected ? `已接通 · ${fmt(system?.drafts?.length || 0)} 篇系统文章` : '目标系统未接入 · 当前为平台快照';
  if (!rows.length) {
    $('#articlePerformance').innerHTML = '<div class="article-empty"><strong>暂时没有可判定的文章效果样本</strong><small>缺少有效回传时，不把空值当成 0，也不强行给文章下好坏结论。</small></div>';
    return;
  }
  $('#articlePerformance').innerHTML = `<div class="article-column"><div class="article-column-head"><span class="good-dot"></span><b>效果好</b><small>优先沿用结构，再做连续验证</small></div>${good.map((work) => renderArticleCard(work, 'GOOD SIGNAL', 'good')).join('')}</div><div class="article-column"><div class="article-column-head"><span class="weak-dot"></span><b>效果弱 / 先复盘</b><small>先判断是内容问题还是数据缺口</small></div>${weak.map((work) => renderArticleCard(work, 'REVIEW', 'weak')).join('')}</div>`;
}

function renderDailyActions() {
  const { good, weak } = articleGroups();
  const summary = state.payload?.summary || {};
  const feedbackValues = Object.values(state.feedback);
  const up = feedbackValues.filter((item) => item.rating === 'up').length;
  const down = feedbackValues.filter((item) => item.rating === 'down').length;
  const learning = state.overview?.articleSystem?.learning;
  const actions = [
    weak.length ? ['01', `复盘 ${fmt(weak.length)} 篇效果弱文章`, '先看开头、主题和证据断点，不急着批量复制。', '今天'] : ['01', '给关键文章做一次好 / 不好评价', '你的评价越明确，下一轮建议越能贴近你的判断。', '今天'],
    good.length ? ['02', `沿用 ${fmt(good.length)} 篇高信号文章的结构`, '只复用主题、开头和表达节奏，不把单篇结果当成保证。', '下一轮'] : ['02', '保持对照实验', '先积累能比较的文章样本，再决定扩大或收敛。', '下一轮'],
    summary.waitingMetrics ? ['03', `补齐 ${fmt(summary.waitingMetrics)} 条效果回传`, '没有完整指标的文章先不判好坏，避免把数据缺口当结论。', '数据中心'] : ['03', `按你的评价继续迭代`, learning?.instruction || (down > up ? '减少相似表达，先做复盘。' : '放大被认可的结构，继续小步验证。'), `👍 ${fmt(up)} · 👎 ${fmt(down)}`],
  ];
  $('#dailyActions').innerHTML = actions.map(([num, title, desc, tag]) => `<article class="daily-action"><span>${num}</span><div><strong>${escapeHtml(title)}</strong><small>${escapeHtml(desc)}</small></div><b>${escapeHtml(tag)}</b></article>`).join('');
}

function renderExecution() {
  const { summary = {}, platforms = [] } = state.payload || {};
  const rate = summary.works ? (summary.published || 0) / summary.works : 0;
  $('#executionRate').textContent = pct(rate);
  $('#executionMeta').innerHTML = `<div><b>${fmt(summary.published)}</b><small>已成功</small></div><div><b>${fmt(summary.failed)}</b><small>需排查</small></div><div><b>${fmt(summary.waitingMetrics)}</b><small>待回传</small></div>`;
  const actions = [
    ["01", summary.failed ? `军令一：核对 ${fmt(summary.failed)} 条失败任务` : '军令一：复核最新发布任务', summary.failed ? '先看平台和账号，不做重复提交。当前未接员工系统，不会自动传话。' : '保持发布链路的状态回查。', summary.failed ? '优先' : '例行'],
    ["02", summary.waitingMetrics ? `军令二：跟进 ${fmt(summary.waitingMetrics)} 条指标回传` : '军令二：确认下一批指标同步', '把发布成功和效果数据分开看，避免误判。', '今天'],
    ["03", '军令三：把高信号作品加入下一轮计划', '只复制主题与结构假设，不复制未经验证的结果承诺。', '下一轮'],
  ];
  $('#executionList').innerHTML = actions.map(([num, title, desc, tag]) => `<div class="execution-row"><span>${num}</span><div><strong>${escapeHtml(title)}</strong><small>${escapeHtml(desc)}</small></div><em>${escapeHtml(tag)}</em></div>`).join('');
  const operationCards = [
    ['员工接收', '未接入', '需要员工日报或桌面代理，才能确认是否收到军令'],
    ['能力匹配', '未接入', '需要岗位能力、手上活和真实饱和度'],
    ['任务回执', fmt(summary.published), '当前只回收到内容平台的发布结果'],
    ['夜间复扫', '待配置', '黑灯模式尚未接入员工电脑扫描'],
    ['业务线', platforms.length ? `${platforms.length} 个` : '—', '当前以内容平台作为第一条经营数据线'],
  ];
  $('#opsGrid').innerHTML = operationCards.map(([label, value, desc]) => `<article class="ops-card"><div><strong>${escapeHtml(label)}</strong><small>${value === '未接入' || value === '待配置' ? '边界' : '已接入'}</small></div><b>${escapeHtml(value)}</b><p>${escapeHtml(desc)}</p></article>`).join('');
}

function renderAll() { setDataNote(); renderBrief(); renderStrategicProgress(); renderArticlePerformance(); renderDailyActions(); renderHologram(); renderDecision(); renderExecution(); }

async function fetchJson(url) {
  const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}

async function refreshData(showMessage = false) {
  const button = $('#refreshButton');
  button.disabled = true;
  setConnection('', '正在刷新数据中心', '读取真实回传快照');
  try {
    const canQueryApi = !location.hostname.endsWith('github.io') && location.port !== '8787';
    const [payloadResult, overviewResult] = await Promise.allSettled([
      fetchJson('./media-data.json'),
      canQueryApi ? fetchJson('/api/operation/overview') : Promise.reject(new Error('静态预览未启用同源 API')),
    ]);
    if (payloadResult.status !== 'fulfilled' || !payloadResult.value?.ok) throw new Error('数据中心快照读取失败');
    state.payload = payloadResult.value;
    state.overview = overviewResult.status === 'fulfilled' ? overviewResult.value : null;
    state.targetConnected = Boolean(state.overview?.ok && state.overview?.articleSystem?.connected);
    hydrateFeedback();
    if (state.targetConnected) {
      setConnection('online', '目标系统已接通', `文章系统 + ${state.payload.coverage?.connectedPlatforms || 0} 个平台 · 真实回传已确认`);
    } else {
      setConnection('', '文章系统未接入', `当前只读取 ${state.payload.coverage?.connectedPlatforms || 0} 个平台的效果快照`);
    }
    renderAll();
    if (showMessage) showToast(`已刷新 ${fmt(state.payload.summary?.works)} 条真实记录`);
  } catch (error) {
    setConnection('error', '数据中心读取失败', error.message);
    showToast(`读取失败：${error.message}`);
  } finally { button.disabled = false; }
}

function switchPanel(panel) {
  state.activePanel = panel;
  $$('.cockpit-nav button').forEach((button) => button.classList.toggle('active', button.dataset.panel === panel));
  $$('.cockpit-panel').forEach((view) => view.classList.toggle('active', view.dataset.panelView === panel));
  const copy = { brief: ['报 · 今日战报', '昨夜黑灯扫描结束，今天只看公司发生了什么、哪里赢了、哪里掉链子。'], hologram: ['警 · 风险警报', '红灯和黄灯自动浮上来，正常参数先收起来。'], decision: ['判 · AI 判令', 'AI 给出带证据的方案，老板只判断行不行。'], execution: ['令 · 军令执行', '判完以后拆成任务，确认谁收到、谁开始、谁完成。'] }[panel];
  $('#pageTitle').textContent = copy[0]; $('#pageSubtitle').textContent = copy[1];
}

$$('.cockpit-nav button').forEach((button) => button.addEventListener('click', () => switchPanel(button.dataset.panel)));
async function saveArticleFeedback(workKeyValue, rating, note) {
  const record = { rating, note, updatedAt: Date.now() };
  state.feedback[workKeyValue] = record;
  localStorage.setItem('yanru-article-feedback', JSON.stringify(state.feedback));
  if (state.targetConnected) {
    try {
      const response = await fetch('/api/operation/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workKey: workKeyValue, rating, note }) });
      if (!response.ok) throw new Error(`${response.status}`);
      const payload = await response.json();
      if (payload.feedback) state.feedback[workKeyValue] = { rating: payload.feedback.rating, note: payload.feedback.note || '', updatedAt: payload.feedback.updated_at };
    } catch {
      showToast('本地已记录，暂未写回目标系统');
    }
  }
  renderArticlePerformance();
  renderDailyActions();
  showToast(rating === 'up' ? '已记录点赞，下一轮会优先参考这类文章' : '已记录差评，下一轮会降低相似建议');
}

$('#articlePerformance').addEventListener('click', (event) => {
  const card = event.target.closest('[data-work-key]');
  if (!card) return;
  const workKeyValue = card.dataset.workKey;
  const input = card.querySelector('input');
  const note = input?.value?.trim() || '';
  const ratingButton = event.target.closest('[data-feedback-rating]');
  const saveButton = event.target.closest('[data-feedback-save]');
  if (ratingButton) saveArticleFeedback(workKeyValue, ratingButton.dataset.feedbackRating, note);
  if (saveButton) {
    const existing = state.feedback[workKeyValue];
    if (existing?.rating) saveArticleFeedback(workKeyValue, existing.rating, note);
    else showToast('先点 👍 或 👎，再保存评价');
  }
});
$('#decisionList').addEventListener('click', (event) => {
  const button = event.target.closest('[data-decision-choice]');
  if (!button) return;
  let preferences = {};
  try { preferences = JSON.parse(localStorage.getItem('yanru-cockpit-decisions') || '{}'); } catch { preferences = {}; }
  preferences[button.dataset.decisionId] = button.dataset.decisionChoice;
  localStorage.setItem('yanru-cockpit-decisions', JSON.stringify(preferences));
  renderDecision();
  showToast(button.dataset.decisionChoice === 'accept' ? '已记录：采纳这条建议' : '已记录：驳回这条建议');
});
$('#refreshButton').addEventListener('click', () => refreshData(true));
refreshData();
