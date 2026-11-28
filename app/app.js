// TAEGEUK DATA: application logic. Hash routing between the seven sections,
// rendering indicator cards and charts from data.js, indicator search, the
// TFR year picker with a play button and year scrubber, and the Korea vs
// OECD comparison toggle.
//
// Routes: #/overview  #/people  #/economy  #/trade  #/society  #/compare
//         #/sources   #/search?q=<text>
// A chart state can be deep-linked: #/people?year=2023, #/compare?mode=oecd.

var state = {
  tfrYear: 2025,
  tfrHeight: 230,
  tfrDrawn: false,
  compareMode: "all", // "all" | "oecd"
};

var playState = { playing: false, raf: null, lastYear: null };

function $(sel, root) {
  return (root || document).querySelector(sel);
}

function isCompact() {
  return window.innerWidth <= 640;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function indicatorById(id) {
  for (var i = 0; i < INDICATORS.length; i++) {
    if (INDICATORS[i].id === id) return INDICATORS[i];
  }
  return null;
}

function sparkFor(ind) {
  if (ind.spark === "tfr") return sparkline(TFR_SERIES.values, ind.tone);
  if (ind.spark === "births") return sparkline(BIRTHS_SERIES.thousands, ind.tone);
  if (ind.spark === "population") return sparkline(POPULATION_POINTS.millions, ind.tone);
  return microFor(ind);
}

function deltaArrow(dir) {
  if (dir === "up") return "▲";
  if (dir === "down") return "▼";
  return "▬";
}

// Split a display value like "$36,239" or "0.80" for the count-up animation.
function countParts(value) {
  var m = String(value).match(/^([^0-9]*)([0-9][0-9,.]*)$/);
  if (!m) return null;
  var numStr = m[2];
  var decimals = numStr.indexOf(".") !== -1 ? numStr.split(".")[1].length : 0;
  return {
    prefix: m[1],
    target: parseFloat(numStr.replace(/,/g, "")),
    decimals: decimals,
    comma: numStr.indexOf(",") !== -1,
  };
}

function formatCount(parts, v) {
  var n = parts.comma
    ? Math.round(v).toLocaleString("en-US")
    : v.toFixed(parts.decimals);
  return parts.prefix + n;
}

// One indicator card: icon tile, label, big value with unit on the same
// line, delta chip, sparkline or micro visual, source line.
function indicatorCard(ind) {
  var toneClass = ind.tone === "red" ? "tone-red" : ind.tone === "blue" ? "tone-blue" : "";
  var tileClass = ind.tone === "red" ? "tile-red" : ind.tone === "blue" ? "tile-blue" : "tile-neutral";
  var parts = countParts(ind.value);
  var num = parts
    ? '<span class="num" data-target="' + parts.target + '" data-decimals="' + parts.decimals +
      '" data-comma="' + (parts.comma ? 1 : 0) + '" data-prefix="' + esc(parts.prefix) + '">' + esc(ind.value) + "</span>"
    : esc(ind.value);
  var spark = sparkFor(ind);
  return (
    '<a class="card" href="#/' + ind.section + '">' +
    '<span class="card-top"><span class="tile ' + tileClass + '">' + icon(INDICATOR_ICONS[ind.id] || "chart", 20) + "</span>" +
    '<span class="card-label">' + esc(ind.label) + "</span></span>" +
    '<span class="card-value ' + toneClass + '">' + num +
    '<span class="card-unit">' + esc(ind.unit) + "</span></span>" +
    '<span class="delta-chip ' + (ind.tone === "red" ? "chip-red" : ind.tone === "blue" ? "chip-blue" : "chip-neutral") + '">' +
    '<span class="delta-arrow">' + deltaArrow(ind.deltaDir) + "</span> " + esc(ind.delta) + "</span>" +
    (spark ? '<span class="card-spark">' + spark + "</span>" : "") +
    '<span class="card-source">' + esc(ind.year) + " · " + esc(ind.source) + "</span>" +
    "</a>"
  );
}

function cardsFor(sectionId) {
  return INDICATORS.filter(function (ind) {
    return ind.section === sectionId;
  }).map(indicatorCard).join("");
}

function sourceLine(text) {
  return '<p class="chart-source">' + icon("book", 13) + " Source: " + esc(text) + "</p>";
}

function milestoneStrip() {
  var steps = AGEING_MILESTONES.map(function (ms, i) {
    var last = i === AGEING_MILESTONES.length - 1;
    return (
      '<div class="milestone' + (last ? " is-now" : "") + '">' +
      '<span class="milestone-threshold">' + esc(ms.threshold) + "</span>" +
      '<span class="milestone-label">' + esc(ms.label) + "</span>" +
      '<span class="milestone-note">' + esc(ms.note) + "</span>" +
      (last ? '<span class="milestone-badge">23 Dec 2024</span>' : "") +
      "</div>"
    );
  }).join('<span class="milestone-arrow" aria-hidden="true">→</span>');
  return (
    '<div class="milestones">' + steps + "</div>" +
    '<p class="milestones-caption">About 24 years from ageing to super-aged. Japan took 35. Source: Ministry of Interior &amp; Safety · 2024</p>'
  );
}

// ---- TFR panel with play button and year scrubber ------------------------------

function tfrReadout(year) {
  var i = TFR_SERIES.years.indexOf(year);
  var births = BIRTHS_SERIES.exact[year]
    ? fmtInt(BIRTHS_SERIES.exact[year]) + " births"
    : BIRTHS_SERIES.thousands[i].toFixed(1) + " thousand births";
  return (
    "<strong>" + year + "</strong>" +
    "<span>" + TFR_SERIES.values[i].toFixed(2) + " children per woman</span>" +
    "<span>" + births + "</span>" +
    '<span class="readout-hint">Press play, drag the year, or click a point.</span>'
  );
}

function playIcon(playing) {
  return playing
    ? '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2.5" width="3.4" height="11" rx="1" fill="currentColor"/><rect x="9.6" y="2.5" width="3.4" height="11" rx="1" fill="currentColor"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4c0 .8.9 1.3 1.6.9l8-5.2c.6-.4.6-1.4 0-1.8l-8-5.2c-.7-.4-1.6.1-1.6.9z" fill="currentColor"/></svg>';
}

function tfrPanel(chartHeight) {
  state.tfrHeight = chartHeight || 230;
  var compact = isCompact();
  return (
    '<section class="panel">' +
    '<div class="panel-head"><h2>Births per woman have halved in a decade</h2>' +
    '<p class="panel-sub">Total fertility rate, children per woman, 2015–2025</p></div>' +
    '<div class="chart-wrap" id="tfr-chart">' +
    tfrChart(state.tfrYear, compact ? 240 : state.tfrHeight, compact, !state.tfrDrawn) +
    "</div>" +
    '<div class="chart-controls">' +
    '<button type="button" class="play-btn" id="tfr-play" aria-label="Play the years 2015 to 2025">' + playIcon(false) + "</button>" +
    '<input class="year-scrubber" id="tfr-scrubber" type="range" min="2015" max="2025" step="1" value="' + state.tfrYear + '" aria-label="Year">' +
    '<div class="readout" id="tfr-readout">' + tfrReadout(state.tfrYear) + "</div>" +
    "</div>" +
    sourceLine("Statistics Korea, Birth Statistics 2024 · MODS 2025") +
    "</section>"
  );
}

function refreshTfr() {
  var chart = $("#tfr-chart");
  if (!chart) return;
  var compact = isCompact();
  chart.innerHTML = tfrChart(state.tfrYear, compact ? 240 : state.tfrHeight, compact, false);
  var readout = $("#tfr-readout");
  if (readout) readout.innerHTML = tfrReadout(state.tfrYear);
  var scrubber = $("#tfr-scrubber");
  if (scrubber) scrubber.value = state.tfrYear;
  bindChartPoints();
}

function selectYear(year) {
  if (TFR_SERIES.years.indexOf(year) === -1) return;
  state.tfrYear = year;
  refreshTfr();
}

function stopPlay() {
  playState.playing = false;
  playState.lastYear = null;
  if (playState.raf) cancelAnimationFrame(playState.raf);
  playState.raf = null;
  var btn = $("#tfr-play");
  if (btn) {
    btn.innerHTML = playIcon(false);
    btn.setAttribute("aria-label", "Play the years 2015 to 2025");
  }
}

function startPlay() {
  var btn = $("#tfr-play");
  if (reducedMotion()) {
    selectYear(2025);
    return;
  }
  playState.playing = true;
  playState.lastYear = null;
  if (btn) {
    btn.innerHTML = playIcon(true);
    btn.setAttribute("aria-label", "Pause");
  }
  var years = TFR_SERIES.years;
  var duration = 2400;
  var start = null;
  function frame(ts) {
    if (!playState.playing) return;
    if (start === null) start = ts;
    var p = Math.min(1, (ts - start) / duration);
    var idx = Math.min(years.length - 1, Math.floor(p * years.length));
    var year = years[idx];
    if (year !== playState.lastYear) {
      playState.lastYear = year;
      selectYear(year);
    }
    if (p < 1) {
      playState.raf = requestAnimationFrame(frame);
    } else {
      stopPlay();
    }
  }
  playState.raf = requestAnimationFrame(frame);
}

function bindTfrControls() {
  var btn = $("#tfr-play");
  if (btn) {
    btn.addEventListener("click", function () {
      if (playState.playing) stopPlay();
      else startPlay();
    });
  }
  var scrubber = $("#tfr-scrubber");
  if (scrubber) {
    scrubber.addEventListener("input", function () {
      stopPlay();
      selectYear(Number(scrubber.value));
    });
  }
  bindChartPoints();
}

function bindChartPoints() {
  var points = document.querySelectorAll(".chart-point");
  points.forEach(function (pt) {
    function choose() {
      stopPlay();
      selectYear(Number(pt.getAttribute("data-year")));
    }
    pt.addEventListener("click", choose);
    pt.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        choose();
      }
    });
  });
}

// ---- Count-up animation ---------------------------------------------------------

function runCountUps() {
  var nums = document.querySelectorAll(".num[data-target]");
  if (!nums.length) return;
  if (reducedMotion()) return; // final values are already rendered
  var duration = 600;
  var start = null;
  function frame(ts) {
    if (start === null) start = ts;
    var p = Math.min(1, (ts - start) / duration);
    var eased = 1 - Math.pow(1 - p, 3);
    nums.forEach(function (el) {
      var parts = {
        prefix: el.getAttribute("data-prefix") || "",
        target: parseFloat(el.getAttribute("data-target")),
        decimals: Number(el.getAttribute("data-decimals") || 0),
        comma: el.getAttribute("data-comma") === "1",
      };
      el.textContent = formatCount(parts, parts.target * eased);
    });
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ---- Views ----------------------------------------------------------------------

function verdictHtml() {
  var text = esc(SITE.verdict);
  text = text.replace("51.7 million", '<span class="grad-blue">51.7 million</span>');
  text = text.replace("0.72 babies", '<span class="grad-red">0.72 babies</span>');
  return text;
}

function viewOverview() {
  var featured = INDICATORS.filter(function (ind) { return ind.featured; });
  var releases = LATEST_RELEASES.map(function (r) {
    return (
      '<li class="release">' +
      '<span class="release-when">' + esc(r.when) + "</span>" +
      '<span class="release-body"><strong>' + esc(r.title) + "</strong>" +
      '<span class="release-note">' + esc(r.note) + "</span></span>" +
      '<span class="release-source">' + esc(r.source) + "</span>" +
      "</li>"
    );
  }).join("");

  return (
    '<div class="overview">' +
    '<div class="verdict">' +
    "<h1>" + verdictHtml() + "</h1>" +
    '<p class="verdict-note">' + esc(SITE.verdictNote) + "</p>" +
    "</div>" +
    '<div class="card-grid card-grid-6">' + featured.map(indicatorCard).join("") + "</div>" +
    tfrPanel(150) +
    '<div class="two-col">' +
    '<section class="panel"><div class="panel-head"><h2>The road to super-aged</h2>' +
    '<p class="panel-sub">Share of the population aged 65 and over</p></div>' +
    milestoneStrip() + "</section>" +
    '<section class="panel"><div class="panel-head"><h2>Latest official figures</h2>' +
    '<p class="panel-sub">Newest releases baked into this edition</p></div>' +
    '<ul class="releases">' + releases + "</ul></section>" +
    "</div>" +
    "</div>"
  );
}

function viewPeople() {
  return (
    '<div class="page-head"><h1>People</h1>' +
    '<p class="page-sub">51.75 million people, fewer babies every decade, and the fastest ageing of any rich country. Reference years 2015–2026.</p></div>' +
    '<div class="card-grid card-grid-6">' + cardsFor("people") + "</div>" +
    tfrPanel(230) +
    '<section class="panel"><div class="panel-head"><h2>Births fell by almost half, then turned</h2>' +
    '<p class="panel-sub">Live births per year, thousand, 2015–2025</p></div>' +
    '<div class="chart-wrap">' + birthsChart(isCompact()) + "</div>" +
    sourceLine("Statistics Korea, Birth Statistics 2024 · MODS 2025") +
    "</section>" +
    '<section class="panel"><div class="panel-head"><h2>One in five Koreans is 65 or older</h2>' +
    '<p class="panel-sub">Age structure of the population, 2025 census</p></div>' +
    iconArrayAge() +
    sourceLine("Census 2025 · MODS (0–14 share derived: 100 − 20.7 − 69.2)") +
    milestoneStrip() +
    "</section>"
  );
}

function viewEconomy() {
  return (
    '<div class="page-head"><h1>Economy</h1>' +
    '<p class="page-sub">A $1.88 trillion economy that now earns more per person than Japan. Reference year 2024.</p></div>' +
    '<div class="card-grid card-grid-4">' + cardsFor("economy") + "</div>" +
    '<section class="panel"><div class="panel-head"><h2>Korea now out-earns Japan per person</h2>' +
    '<p class="panel-sub">GDP per capita, US dollars, 2024</p></div>' +
    '<div class="chart-wrap">' + slopeDot(isCompact()) + "</div>" +
    '<p class="chart-note">The $3,774 gap is computed from the two figures shown. At purchasing power parity Korea reaches $61,968 per person.</p>' +
    sourceLine(GDP_PER_CAPITA_2024.source) +
    "</section>" +
    '<section class="panel"><div class="panel-head"><h2>Trade snapshot: one product in five is a chip</h2>' +
    '<p class="panel-sub">Goods exports by product, 2024. Full picture on the <a href="#/trade">Trade page</a></p></div>' +
    exportsTreemap() +
    sourceLine(EXPORTS_2024.source) +
    "</section>"
  );
}

function viewTrade() {
  var exportsOfGdp = Math.round((EXPORTS_2024.totalBillions / (EXPORTS_2024.gdpTrillions * 1000)) * 100);
  return (
    '<div class="page-head"><h1>Trade</h1>' +
    '<p class="page-sub">Korea shipped more goods in 2024 than in any year before, and one dollar in five was a semiconductor.</p></div>' +
    '<div class="card-grid card-grid-2">' + cardsFor("trade") + "</div>" +
    '<section class="panel"><div class="panel-head"><h2>Semiconductors are a fifth of everything Korea sells</h2>' +
    '<p class="panel-sub">Goods exports, 2024. Total: $683.8 billion, a record high</p></div>' +
    exportsTreemap() +
    exportsWaffle() +
    '<p class="chart-note">Goods exports of $683.8 billion against a $1.88 trillion economy, about ' + exportsOfGdp + "% of GDP (computed from the two figures above).</p>" +
    sourceLine("MOTIE · 2024; GDP: World Bank · 2024") +
    "</section>"
  );
}

function viewSociety() {
  return (
    '<div class="page-head"><h1>Society</h1>' +
    '<p class="page-sub">The longest lives in the OECD, and its poorest elderly. Longevity is Korea\u2019s triumph and its bill.</p></div>' +
    '<div class="card-grid">' + cardsFor("society") + "</div>" +
    '<section class="panel"><div class="panel-head"><h2>Old age is poorest in Korea</h2>' +
    '<p class="panel-sub">Share of people aged 66+ living below half the median income</p></div>' +
    povertyArrays() +
    '<p class="chart-note">Four in ten Korean seniors live in relative poverty. That is the highest rate in the OECD, nearly triple its average. It is also why 39.5% of people over 65 still work.</p>' +
    sourceLine("OECD · working seniors: MODS 2025") +
    "</section>"
  );
}

function compareChartHtml() {
  var rows = TFR_COMPARE_2024.rows.filter(function (r) { return !r.reference; });
  return hBars(rows, function (v) { return v.toFixed(2); }, state.compareMode === "oecd", {
    reference: 2.1,
    referenceLabel: "Replacement level 2.1",
    max: 2.2,
    compact: isCompact(),
  });
}

function viewCompare() {
  var oecdMode = state.compareMode === "oecd";
  return (
    '<div class="page-head"><h1>Compare</h1>' +
    '<p class="page-sub">Korea against its peers: the world\u2019s lowest fertility, and an income that just passed Japan\u2019s.</p></div>' +
    '<section class="panel"><div class="panel-head"><h2>No rich country has fewer babies</h2>' +
    '<p class="panel-sub">Total fertility rate, children per woman, 2024</p></div>' +
    '<div class="toggle-row" role="group" aria-label="Comparison mode">' +
    '<button type="button" class="toggle' + (!oecdMode ? " is-on" : "") + '" data-mode="all">All countries</button>' +
    '<button type="button" class="toggle' + (oecdMode ? " is-on" : "") + '" data-mode="oecd">Korea vs OECD</button>' +
    "</div>" +
    '<div class="chart-wrap" id="compare-chart">' + compareChartHtml() + "</div>" +
    '<p class="chart-note">At 0.75 in 2024 (0.80 in 2025), Korea sits below every other OECD member and at barely a third of the 2.1 replacement level.</p>' +
    sourceLine(TFR_COMPARE_2024.source) +
    "</section>" +
    '<section class="panel"><div class="panel-head"><h2>And it now out-earns Japan</h2>' +
    '<p class="panel-sub">GDP per capita, US dollars, 2024</p></div>' +
    '<div class="chart-wrap">' + slopeDot(isCompact()) + "</div>" +
    sourceLine(GDP_PER_CAPITA_2024.source) +
    "</section>"
  );
}

function viewSources() {
  var rows = INDICATORS.map(function (ind) {
    var sectionLabel = ind.section === "overview" ? "Overview" :
      SECTIONS.filter(function (s) { return s.id === ind.section; })[0].label;
    return (
      "<tr>" +
      '<td><a href="#/' + ind.section + '">' + esc(ind.label) + "</a></td>" +
      '<td class="num">' + esc(ind.value) + " " + esc(ind.unit) + "</td>" +
      '<td><span class="source-cell">' + icon("book", 14) + esc(ind.source) + "</span></td>" +
      '<td class="num">' + esc(ind.year) + "</td>" +
      "<td>" + esc(sectionLabel) + "</td>" +
      "</tr>"
    );
  }).join("");
  var strip =
    '<div class="sources-strip">' +
    '<span class="sources-stat">' + icon("chart", 18) + "<strong>18</strong> indicators</span>" +
    '<span class="sources-stat">' + icon("book", 18) + "<strong>6</strong> sources</span>" +
    '<span class="sources-stat">' + icon("calendar", 18) + "Every figure <strong>dated</strong></span>" +
    "</div>";
  return (
    '<div class="page-head"><h1>Sources</h1>' +
    '<p class="page-sub">Every figure on this site, with the office that published it and its reference year. Figures were verified against these sources in November 2026.</p></div>' +
    '<section class="panel">' + strip +
    '<div class="table-wrap"><table class="sources-table">' +
    "<thead><tr><th>Indicator</th><th>Figure</th><th>Source</th><th>Year</th><th>Page</th></tr></thead>" +
    "<tbody>" + rows + "</tbody></table></div>" +
    '<p class="chart-note">Series: fertility and births 2015–2025 (Statistics Korea · MODS); population 2015 / 2024 / 2025 (World Bank). The 0–14 age share is derived from the two published 2025 census shares. Exports as a share of GDP is computed from MOTIE and World Bank 2024 figures. Full names: MODS = Ministry of Data and Statistics (formerly Statistics Korea); MOTIE = Ministry of Trade, Industry and Energy.</p>' +
    "</section>"
  );
}

function viewSearch(query) {
  var q = (query || "").trim().toLowerCase();
  var matches = INDICATORS.filter(function (ind) {
    if (!q) return true;
    var hay = (ind.label + " " + ind.detail + " " + ind.keywords + " " + ind.source).toLowerCase();
    return q.split(/\s+/).every(function (word) { return hay.indexOf(word) !== -1; });
  });
  var body = matches.length
    ? '<div class="card-grid">' + matches.map(indicatorCard).join("") + "</div>"
    : '<p class="empty-note">No indicator matches “' + esc(query) + '”. Try “births”, “exports” or “elderly”.</p>';
  return (
    '<div class="page-head"><h1>Search indicators</h1>' +
    '<p class="page-sub">' + matches.length + " of " + INDICATORS.length + " indicators" +
    (q ? ' match “' + esc(query) + '”' : "") + ".</p></div>" + body
  );
}

// ---- Routing --------------------------------------------------------------------

function parseRoute() {
  var hash = window.location.hash.replace(/^#\/?/, "");
  var parts = hash.split("?");
  var route = parts[0] || "overview";
  var params = {};
  if (parts[1]) {
    parts[1].split("&").forEach(function (pair) {
      var kv = pair.split("=");
      params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || "");
    });
  }
  return { route: route, params: params };
}

var VIEWS = {
  overview: viewOverview,
  people: viewPeople,
  economy: viewEconomy,
  trade: viewTrade,
  society: viewSociety,
  compare: viewCompare,
  sources: viewSources,
};

function render() {
  stopPlay();
  var parsed = parseRoute();
  var route = parsed.route;
  var params = parsed.params;

  if (params.year) {
    var y = Number(params.year);
    if (TFR_SERIES.years.indexOf(y) !== -1) state.tfrYear = y;
  }
  if (params.mode === "oecd" || params.mode === "all") state.compareMode = params.mode;

  var html;
  if (route === "search") {
    html = viewSearch(params.q || "");
  } else if (VIEWS[route]) {
    html = VIEWS[route]();
  } else {
    route = "overview";
    html = viewOverview();
  }
  $("#app").innerHTML = html;
  state.tfrDrawn = true;

  // Highlight the active nav link.
  var links = document.querySelectorAll(".nav-link");
  links.forEach(function (a) {
    a.classList.toggle("is-active", a.getAttribute("data-route") === route);
  });

  bindTfrControls();
  bindToggles();
  runCountUps();
  window.scrollTo(0, 0);
}

function bindToggles() {
  var toggles = document.querySelectorAll(".toggle[data-mode]");
  toggles.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.compareMode = btn.getAttribute("data-mode");
      var chart = $("#compare-chart");
      if (chart) chart.innerHTML = compareChartHtml();
      toggles.forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
      });
    });
  });
}

function bindSearch() {
  var input = $("#search-input");
  var form = $("#search-form");
  if (!input || !form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    window.location.hash = "#/search?q=" + encodeURIComponent(input.value);
  });
  input.addEventListener("input", function () {
    var parsed = parseRoute();
    if (parsed.route === "search") {
      window.location.hash = "#/search?q=" + encodeURIComponent(input.value);
    }
  });
}

// Re-render when crossing the phone breakpoint so charts use the right
// label density and font sizes, and when the viewport width changes by
// more than 120px so fluid-width charts are redrawn at the new panel
// width (see chartW in charts.js). Content order never changes and the
// scroll position is kept.
var lastCompact = isCompact();
var lastWidth = window.innerWidth;
var resizeTimer = null;
window.addEventListener("resize", function () {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(function () {
    var now = isCompact();
    var widthChanged = Math.abs(window.innerWidth - lastWidth) > 120;
    if (now !== lastCompact || widthChanged) {
      lastCompact = now;
      lastWidth = window.innerWidth;
      var y = window.scrollY;
      render();
      window.scrollTo(0, y);
    }
  }, 150);
});

window.addEventListener("hashchange", render);
document.addEventListener("DOMContentLoaded", function () {
  bindSearch();
  render();
});
