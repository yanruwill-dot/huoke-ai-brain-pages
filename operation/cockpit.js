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

function socialPlatformRows() {
  return (state.payload?.platforms || [])
    .filter((row) => Number(row.success || 0) > 0 || Number(row.metrics || 0) > 0 || Number(row.views || 0) > 0 || Number(row.interactions || 0) > 0)
    .sort((a, b) => (Number(b.views || 0) - Number(a.views || 0)) || (Number(b.metrics || 0) - Number(a.metrics || 0)));
}

function platformHealth(row) {
  const views = Number(row.views || 0);
  const median = Number(row.medianViews || 0);
  const metrics = Number(row.metrics || 0);
  if (!metrics && !views) return { label: '等数据', tone: 'muted', suggestion: `先确认${platformLabel(row.platform)}的作品指标是否持续返回。` };
  if (median > 0 && views < median * 0.6) return { label: '需优化', tone: 'red', suggestion: `重写${platformLabel(row.platform)}的标题和开头，连续测试 3 条。` };
  if (median > 0 && views > median * 1.4) return { label: '表现好', tone: 'good', suggestion: `保留${platformLabel(row.platform)}当前结构，换相邻主题再验证。` };
  return { label: '稳定观察', tone: 'neutral', suggestion: `继续观察${platformLabel(row.platform)}，先不要大改方向。` };
}

function improvementRecommendations() {
  const rows = socialPlatformRows();
  const measurable = rows.filter((row) => Number(row.metrics || 0) > 0 || Number(row.views || 0) > 0);
  const weak = measurable.find((row) => platformHealth(row).tone === 'red');
  const strong = measurable.find((row) => platformHealth(row).tone === 'good');
  const waiting = rows.find((row) => Number(row.success || 0) > 0 && !Number(row.metrics || 0) && !Number(row.views || 0));
  const actions = [];
  if (weak) {
    const health = platformHealth(weak);
    actions.push({ id: 'optimize-platform', tag: 'OPTIMIZE / 01', tone: 'red', title: `先优化${platformLabel(weak.platform)}的首屏和标题`, situation: `状态：${platformLabel(weak.platform)} 当前真实播放 ${fmt(weak.views)}，低于平台中位 ${fmt(weak.medianViews)}。`, action: `建议：${health.suggestion}`, evidence: `数据支撑：${fmt(weak.metrics)} 条作品 · ${fmt(weak.views)} 次播放 / 阅读`, risk: '风险：继续沿用当前开头，低效结构会被重复放大。', certainty: '优先级：高' });
  }
  if (strong) {
    const health = platformHealth(strong);
    actions.push({ id: 'amplify-platform', tag: 'AMPLIFY / 02', tone: 'neutral', title: `放大${platformLabel(strong.platform)}的高信号结构`, situation: `状态：${platformLabel(strong.platform)} 当前真实播放 ${fmt(strong.views)}，明显高于平台中位 ${fmt(strong.medianViews)}。`, action: `建议：${health.suggestion}`, evidence: `数据支撑：${fmt(strong.metrics)} 条作品 · ${fmt(strong.interactions)} 次互动`, risk: '风险：只复制一个标题，可能把偶然结果误当成稳定方法。', certainty: '确定性：中高' });
  }
  if (waiting) {
    actions.push({ id: 'repair-metrics', tag: 'METRICS / 03', tone: 'neutral', title: `补齐${platformLabel(waiting.platform)}的真实指标`, situation: `状态：${platformLabel(waiting.platform)} 有真实发布记录，但当前没有可判断的作品指标。`, action: `建议：先确认平台指标接口，再决定内容好坏；空值不当成 0。`, evidence: `数据支撑：${fmt(waiting.success)} 条已发布记录 · 指标暂未返回`, risk: '风险：没有指标时直接改内容，容易把数据缺口误判成内容问题。', certainty: '边界：先补证据' });
  }
  if (!actions.length) actions.push({ id: 'observe-platforms', tag: 'OBSERVE / 01', tone: 'neutral', title: '继续积累真实平台样本', situation: '状态：当前没有足够的可比较数据。', action: '建议：保持发布节奏，等同平台指标形成样本后再调整方向。', evidence: '数据支撑：当前平台回传样本不足', risk: '风险：样本太少时过早下结论。', certainty: '边界：先积累' });
  if (actions.length < 3) actions.push({ id: 'keep-testing', tag: `TEST / 0${actions.length + 1}`, tone: 'neutral', title: '围绕当前高信号主题做连续验证', situation: '状态：单条表现只能作为方向信号，还需要连续样本确认。', action: '建议：保留有效开头和表达节奏，只替换相邻主题，连续测试 3 条。', evidence: `数据支撑：当前已有 ${fmt(measurable.length)} 个可比较平台样本`, risk: '风险：改动太多会失去可比性，无法判断是哪一步起作用。', certainty: '下一步：做对照' });
  return actions.slice(0, 3);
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
  note.querySelector('b').textContent = state.targetConnected ? (stale ? '快照较旧' : '已接通') : '社媒快照';
  note.querySelector('small').textContent = `更新时间 ${generated ? generated.toLocaleString('zh-CN', { hour12: false }) : '未提供'} · ${state.targetConnected ? '真实社媒状态与内容反馈已接通' : '当前读取真实社媒平台效果快照'}`;
  $('#sourceLine').textContent = `${payload.source || '社媒数据快照'} · ${payload.coverage?.connectedPlatforms || '—'}/${payload.coverage?.totalPlatforms || '—'} 个平台已接通`;
  $('#todayStamp').textContent = generated ? `LAST SYNC ${generated.toLocaleDateString('zh-CN')}` : 'LAST SYNC —';
}

function renderBrief() {
  const { summary = {} } = state.payload || {};
  const works = summary.works || 0;
  const withMetrics = summary.withMetrics || 0;
  const coverageRate = works ? withMetrics / works : 0;
  const platforms = socialPlatformRows();
  const recommendations = improvementRecommendations();
  $('#pulseScore').textContent = pct(coverageRate);
  $('#pulseScoreBar').style.width = `${Math.min(100, coverageRate * 100)}%`;
  $('#pulseWorks').textContent = fmt(works);
  $('#pulseMetrics').textContent = fmt(withMetrics);
  $('#pulseViews').textContent = fmt(summary.views);
  $('#pulseDate').textContent = state.payload?.generatedAt ? new Date(state.payload.generatedAt).toLocaleDateString('zh-CN') : '—';
  $('#briefSignal').textContent = `${fmt(platforms.length)} 个平台状态`;
  $('#priorityList').innerHTML = recommendations.map((item, index) => `<div class="priority-row"><span>0${index + 1}</span><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.action)}</small></div><em>${escapeHtml(item.tag.split(' / ')[0])}</em></div>`).join('');
  $('#signalGrid').innerHTML = platforms.slice(0, 4).map((platform) => { const health = platformHealth(platform); return `<div class="signal-item ${health.tone}"><b>${fmt(platform.views)}</b><strong>${escapeHtml(platformLabel(platform.platform))} · ${escapeHtml(health.label)}</strong><small>${fmt(platform.metrics)} 条作品 · 互动 ${fmt(platform.interactions)}</small></div>`; }).join('') || '<div class="brief-empty">暂时没有可用的真实平台状态。</div>';
  const top = [...metricWorks()].sort((a, b) => (b.views || 0) - (a.views || 0))[0];
  const topPlatform = platforms[0];
  $('#topWork').innerHTML = top ? `<div class="work-rank"><span>NO. 01</span><b>${escapeHtml(platformLabel(top.platform))}</b></div><div><h3>${escapeHtml(titleOf(top))}</h3><p>${escapeHtml(recommendations[0]?.action || '已有真实指标，继续做同平台验证。')}</p></div><div class="work-stats"><span>播放 / 阅读 ${fmt(top.views)}</span><span>互动 ${fmt(top.interactions)}</span><span>互动率 ${pct(top.interactionRate)}</span></div>` : topPlatform ? `<div class="work-rank"><span>TOP PLATFORM</span><b>${escapeHtml(platformLabel(topPlatform.platform))}</b></div><div><h3>平台有真实运营记录，但还缺少可判断作品指标</h3><p>${escapeHtml(platformHealth(topPlatform).suggestion)}</p></div>` : '<p class="muted-label">当前没有可用的真实平台状态。</p>';
}

function renderHologram() {
  const { summary = {}, coverage: cover = {} } = state.payload || {};
  const platforms = socialPlatformRows();
  const metricCount = summary.withMetrics || 0;
  const topPlatform = platforms[0];
  const needsAction = platforms.filter((row) => ['red', 'muted'].includes(platformHealth(row).tone)).length;
  const holo = [
    ['01', '平台状态', fmt(platforms.length), '最近有真实运营记录的平台'],
    ['02', '可判样本', fmt(metricCount), '已有真实指标的作品'],
    ['03', '待处理', fmt(needsAction), '需要优化或补齐指标的平台'],
    ['04', '主阵地', topPlatform ? platformLabel(topPlatform.platform) : '—', '当前可见数据最多的平台'],
  ];
  $('#holoFlow').innerHTML = holo.map(([num, label, value, desc]) => `<div class="holo-step"><span>${num}</span><strong>${label}</strong><small>${desc}</small><b>${value}</b></div>`).join('');
  $('#platformTable').innerHTML = `<div class="platform-row head"><span>平台</span><span>发布</span><span>作品指标</span><span>播放 / 阅读</span><span>状态</span></div>${platforms.map((row) => { const health = platformHealth(row); return `<div class="platform-row"><span class="platform-name">${escapeHtml(platformLabel(row.platform))}</span><b>${fmt(row.success)}</b><b>${fmt(row.metrics)}</b><b>${fmt(row.views)}</b><b class="risk-status ${health.tone}">${escapeHtml(health.label)}</b></div>`; }).join('') || '<div class="brief-empty">暂时没有可用的真实平台状态。</div>'}`;
  const qualities = [
    ['数据来源', '社媒回传', '只读取发布记录与平台返回的真实指标', 'ok'],
    ['可判样本', fmt(metricCount), '没有指标的作品不参与好坏判断', metricCount ? 'ok' : 'warn'],
    ['主阵地', topPlatform ? platformLabel(topPlatform.platform) : '待确认', '按当前真实播放 / 阅读量排序', topPlatform ? 'ok' : 'warn'],
    ['缺失平台', (cover.missingPlatforms || []).length ? cover.missingPlatforms.join('、') : '无', '只作为接入边界，不进入内容结论', (cover.missingPlatforms || []).length ? 'warn' : 'ok'],
  ];
  $('#qualityList').innerHTML = qualities.map(([label, value, desc, type]) => `<div class="quality-row ${type === 'warn' ? 'warn' : ''}"><div><b>${escapeHtml(value)}</b><small>${escapeHtml(label)} · ${escapeHtml(desc)}</small></div><span>${type === 'warn' ? '需处理' : '正常'}</span></div>`).join('');
}

function renderDecision() {
  const works = metricWorks();
  const decisions = improvementRecommendations();
  let preferences = {};
  try { preferences = JSON.parse(localStorage.getItem('yanru-cockpit-decisions') || '{}'); } catch { preferences = {}; }
  const accepted = decisions.filter((decision) => preferences[decision.id] === 'accept').length;
  const rejected = decisions.filter((decision) => preferences[decision.id] === 'reject').length;
  $('#decisionCounts').innerHTML = `<div><b>${fmt(decisions.length - accepted - rejected)}</b><small>待判断</small></div><div><b>${fmt(accepted)}</b><small>已判行</small></div><div><b>${fmt(rejected)}</b><small>已判不行</small></div>`;
  $('#decisionList').innerHTML = decisions.map((decision) => { const choice = preferences[decision.id]; return `<article class="decision-row decision-${decision.tone} ${choice ? `chosen-${choice}` : ''}" data-decision-id="${decision.id}"><div class="decision-tag"><span>${escapeHtml(decision.tag)}</span><b>${choice ? (choice === 'accept' ? '已判行' : '已判不行') : '待判断'}</b></div><div class="decision-copy"><strong>${escapeHtml(decision.title)}</strong><small>${escapeHtml(decision.situation)}</small><p>${escapeHtml(decision.action)}</p><div class="decision-facts"><span>${escapeHtml(decision.evidence)}</span><span>${escapeHtml(decision.risk)}</span></div></div><div class="decision-actions"><em>${choice ? (choice === 'accept' ? '已记录你的采纳偏好' : '已记录你的拒绝偏好') : escapeHtml(decision.certainty)}</em><button type="button" data-decision-choice="accept" data-decision-id="${decision.id}">行</button><button type="button" data-decision-choice="reject" data-decision-id="${decision.id}">不行</button></div></article>`; }).join('');
  const top = [...works].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 6);
  $('#evidenceGrid').innerHTML = `<article class="evidence-card evidence-summary"><div><small>DECISION MODEL</small><small>${fmt(works.length)} 条可引用样本</small></div><div><h3>AI 会按你的“行 / 不行”调整后续建议。</h3><p>只记录你的内容判断，不把无关回传写进决策输入。</p></div><div class="evidence-stats">本轮偏好记录：行 ${fmt(accepted)} · 不行 ${fmt(rejected)}</div></article>${top.map((work, index) => `<article class="evidence-card"><div><small>0${index + 1} · ${escapeHtml(platformLabel(work.platform))}</small><small>${fmt(work.views)} views</small></div><div><h3>${escapeHtml(titleOf(work))}</h3><p>${escapeHtml(work.analysis?.action || '保留为后续复盘样本。')}</p></div><div class="evidence-stats">互动 ${fmt(work.interactions)} · 互动率 ${pct(work.interactionRate)}</div></article>`).join('')}`;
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
  status.textContent = state.targetConnected ? `已接通 · ${fmt(system?.drafts?.length || 0)} 篇内容` : '平台快照 · 只显示真实指标';
  if (!rows.length) {
    $('#articlePerformance').innerHTML = '<div class="article-empty"><strong>暂时没有可判定的文章效果样本</strong><small>缺少有效回传时，不把空值当成 0，也不强行给文章下好坏结论。</small></div>';
    return;
  }
  $('#articlePerformance').innerHTML = `<div class="article-column"><div class="article-column-head"><span class="good-dot"></span><b>效果好</b><small>优先沿用结构，再做连续验证</small></div>${good.map((work) => renderArticleCard(work, 'GOOD SIGNAL', 'good')).join('')}</div><div class="article-column"><div class="article-column-head"><span class="weak-dot"></span><b>效果弱 / 先复盘</b><small>先判断是内容问题还是数据缺口</small></div>${weak.map((work) => renderArticleCard(work, 'REVIEW', 'weak')).join('')}</div>`;
}

function renderDailyActions() {
  const { good, weak } = articleGroups();
  const feedbackValues = Object.values(state.feedback);
  const up = feedbackValues.filter((item) => item.rating === 'up').length;
  const down = feedbackValues.filter((item) => item.rating === 'down').length;
  const learning = state.overview?.articleSystem?.learning;
  const recommendations = improvementRecommendations();
  const actions = recommendations.map((item, index) => [String(index + 1).padStart(2, '0'), item.title, item.action, index === 0 ? '今天' : '下一轮']);
  if (weak.length) actions[0] = ['01', `复盘 ${fmt(weak.length)} 篇效果弱内容`, '先看开头、主题和证据断点，不急着批量复制。', '今天'];
  if (good.length && actions.length < 3) actions.push(['03', `沿用 ${fmt(good.length)} 篇高信号内容的结构`, '只复用主题、开头和表达节奏，再做连续验证。', '下一轮']);
  if (actions.length < 3) actions.push(['03', '按你的评价继续迭代', learning?.instruction || (down > up ? '减少相似表达，先做复盘。' : `放大被认可的结构，继续小步验证。👍 ${fmt(up)} · 👎 ${fmt(down)}`), '下一轮']);
  $('#dailyActions').innerHTML = actions.map(([num, title, desc, tag]) => `<article class="daily-action"><span>${num}</span><div><strong>${escapeHtml(title)}</strong><small>${escapeHtml(desc)}</small></div><b>${escapeHtml(tag)}</b></article>`).join('');
}

function renderExecution() {
  const { summary = {} } = state.payload || {};
  const platforms = socialPlatformRows();
  const rate = summary.works ? (summary.withMetrics || 0) / summary.works : 0;
  $('#executionRate').textContent = pct(rate);
  const recommendations = improvementRecommendations();
  $('#executionMeta').innerHTML = `<div><b>${fmt(platforms.length)}</b><small>有真实状态的平台</small></div><div><b>${fmt(summary.withMetrics)}</b><small>有指标作品</small></div><div><b>${fmt(summary.interactions)}</b><small>已返回互动</small></div>`;
  const actions = recommendations.map((item, index) => [String(index + 1).padStart(2, '0'), item.title, item.action, index === 0 ? '今天' : '下一轮']);
  $('#executionList').innerHTML = actions.map(([num, title, desc, tag]) => `<div class="execution-row"><span>${num}</span><div><strong>${escapeHtml(title)}</strong><small>${escapeHtml(desc)}</small></div><em>${escapeHtml(tag)}</em></div>`).join('');
  const operationCards = platforms.slice(0, 5).map((platform) => { const health = platformHealth(platform); return [platformLabel(platform.platform), health.label, `${fmt(platform.metrics)} 条作品 · ${fmt(platform.views)} 播放 / 阅读`]; });
  $('#opsGrid').innerHTML = operationCards.map(([label, value, desc]) => `<article class="ops-card"><div><strong>${escapeHtml(label)}</strong><small>${value === '未接入' || value === '待配置' ? '边界' : '已接入'}</small></div><b>${escapeHtml(value)}</b><p>${escapeHtml(desc)}</p></article>`).join('');
}

function renderAll() { setDataNote(); renderBrief(); renderArticlePerformance(); renderDailyActions(); renderHologram(); renderDecision(); renderExecution(); }

async function fetchJson(url) {
  const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}

async function refreshData(showMessage = false) {
  const button = $('#refreshButton');
  button.disabled = true;
  setConnection('', '正在刷新社媒数据', '读取最近真实平台状态');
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
      setConnection('online', '社媒数据已接通', `${state.payload.coverage?.connectedPlatforms || 0} 个平台 · 真实回传已确认`);
    } else {
      setConnection('', '社媒快照模式', `当前读取 ${state.payload.coverage?.connectedPlatforms || 0} 个平台的效果快照`);
    }
    renderAll();
    if (showMessage) showToast(`已刷新 ${fmt(state.payload.summary?.works)} 条真实记录`);
  } catch (error) {
    setConnection('error', '社媒数据读取失败', error.message);
    showToast(`读取失败：${error.message}`);
  } finally { button.disabled = false; }
}

function switchPanel(panel) {
  state.activePanel = panel;
  $$('.cockpit-nav button').forEach((button) => button.classList.toggle('active', button.dataset.panel === panel));
  $$('.cockpit-panel').forEach((view) => view.classList.toggle('active', view.dataset.panelView === panel));
  const copy = { brief: ['报 · 今日社媒简报', '只看最近真实社媒运营状态，以及今天最值得做的改进。'], hologram: ['警 · 运营异常', '只把需要处理的平台状态浮上来。'], decision: ['判 · 改进建议', 'AI 给出带真实数据的方案，你只判断行不行。'], execution: ['令 · 今日执行', '把改进建议排成今天可以直接执行的三件事。'] }[panel];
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
