const numberFormat = new Intl.NumberFormat("zh-CN");

function compact(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  if (number >= 10000) return `${(number / 10000).toFixed(number >= 100000 ? 0 : 1)}万`;
  return numberFormat.format(number);
}

function setText(selector, value) {
  const node = document.querySelector(selector);
  if (node) node.textContent = value;
}

function renderShowcase(data) {
  const summary = data.summary || {};
  const coverage = data.coverage || {};
  const platforms = [...(data.platforms || [])]
    .sort((a, b) => Number(b.metrics || 0) - Number(a.metrics || 0) || Number(b.views || 0) - Number(a.views || 0));
  const withMetrics = platforms.filter((platform) => Number(platform.metrics || 0) > 0).length;

  setText("#heroWorks", compact(summary.works));
  setText("#heroPlatforms", `${coverage.connectedPlatforms || 0}/${coverage.totalPlatforms || 0}`);
  setText("#heroMetrics", compact(summary.withMetrics));
  setText("#heroViews", compact(summary.views));
  setText("#evidencePublished", compact(summary.published));
  setText("#evidenceViews", compact(summary.views));
  setText("#evidenceWorks", compact(summary.works));
  setText("#evidenceMetricWorks", compact(summary.withMetrics));
  setText("#evidenceInteractions", compact(summary.interactions));
  setText("#evidenceConnected", `${coverage.connectedPlatforms || 0}/${coverage.totalPlatforms || 0}`);
  setText("#platformCoverageText", `${platforms.length} 个发布平台 · ${withMetrics} 个有作品指标`);
  setText("#evidenceUpdated", `数据批次 ${new Date(data.generatedAt).toLocaleString("zh-CN", { hour12: false })}`);

  const target = document.querySelector("#showcasePlatforms");
  if (!target) return;
  target.innerHTML = platforms.map((platform) => {
    const available = Number(platform.metrics || 0) > 0;
    return `
      <article class="${available ? "" : "missing"}">
        <span>${String(platform.platform || "平台").slice(0, 1)}</span>
        <div><b>${platform.platform || "未知平台"}</b><small>${compact(platform.works)} 条发布 · ${compact(platform.metrics)} 条作品指标</small></div>
        <strong>${available ? compact(platform.views) : "平台未返回"}</strong>
      </article>
    `;
  }).join("");
}

fetch("./media-data.json", { cache: "no-store" })
  .then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })
  .then(renderShowcase)
  .catch(() => {
    setText("#evidenceUpdated", "当前数据文件未加载，系统能力展示仍可查看");
    setText("#platformCoverageText", "等待最新数据批次");
  });
