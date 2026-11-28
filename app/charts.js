// TAEGEUK DATA — SVG chart builders. Every chart is drawn from the baked-in
// data in data.js; there is no chart library and no external asset. Each
// function returns an inline SVG string the app drops into the page.
//
// Colour is semantic (taegeuk blue = strength/growth, red = pressure) and
// annotations sit on the data itself, never in a distant legend.

var CHART = {
  blue: "#0047A0",
  red: "#CD2E3A",
  ink: "#14161A",
  muted: "#5A5E66",
  line: "#E4E0D6",
  grid: "#EDE9DF",
  paper: "#FFFFFF",
};

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtInt(n) {
  return Math.round(n).toLocaleString("en-US");
}

// Tiny trend line for indicator cards. points: array of numbers.
function sparkline(points, tone) {
  var w = 160, h = 34, pad = 3;
  var min = Math.min.apply(null, points);
  var max = Math.max.apply(null, points);
  var span = max - min || 1;
  var stepX = (w - pad * 2) / (points.length - 1 || 1);
  var coords = points.map(function (v, i) {
    var x = pad + i * stepX;
    var y = h - pad - ((v - min) / span) * (h - pad * 2);
    return [x, y];
  });
  var path = coords.map(function (c, i) {
    return (i === 0 ? "M" : "L") + c[0].toFixed(1) + "," + c[1].toFixed(1);
  }).join(" ");
  var last = coords[coords.length - 1];
  var color = tone === "red" ? CHART.red : tone === "blue" ? CHART.blue : CHART.muted;
  return (
    '<svg class="spark" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="' + path + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="2.6" fill="' + color + '"/>' +
    "</svg>"
  );
}

// Hero chart: total fertility rate 2015–2025 with the replacement level drawn
// above it. Points are buttons (data-year) so a click selects that year.
function tfrChart(selectedYear, height) {
  var w = 860, h = height || 300;
  var m = { top: 34, right: 26, bottom: 34, left: 44 };
  var iw = w - m.left - m.right;
  var ih = h - m.top - m.bottom;
  var yMax = 2.3;
  var years = TFR_SERIES.years;
  var values = TFR_SERIES.values;
  function X(i) { return m.left + (i / (years.length - 1)) * iw; }
  function Y(v) { return m.top + ih - (v / yMax) * ih; }

  var out = [];
  out.push('<svg class="chart-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Line chart: total fertility rate fell from 1.24 in 2015 to 0.72 in 2023, then rose to 0.80 in 2025. Replacement level is 2.1.">');

  // Horizontal gridlines at 0.5 steps.
  [0, 0.5, 1.0, 1.5, 2.0].forEach(function (g) {
    out.push('<line x1="' + m.left + '" y1="' + Y(g) + '" x2="' + (w - m.right) + '" y2="' + Y(g) + '" stroke="' + CHART.grid + '" stroke-width="1"/>');
    out.push('<text x="' + (m.left - 8) + '" y="' + (Y(g) + 4) + '" class="svg-axis" text-anchor="end">' + g.toFixed(1) + "</text>");
  });

  // Replacement level, dashed, far above the Korean line.
  out.push('<line x1="' + m.left + '" y1="' + Y(TFR_SERIES.replacement) + '" x2="' + (w - m.right) + '" y2="' + Y(TFR_SERIES.replacement) + '" stroke="' + CHART.muted + '" stroke-width="1.4" stroke-dasharray="6 5"/>');
  out.push('<text x="' + (w - m.right) + '" y="' + (Y(TFR_SERIES.replacement) - 8) + '" class="svg-note" text-anchor="end">Replacement level · 2.1</text>');

  // The line itself.
  var path = values.map(function (v, i) {
    return (i === 0 ? "M" : "L") + X(i).toFixed(1) + "," + Y(v).toFixed(1);
  }).join(" ");
  out.push('<path d="' + path + '" fill="none" stroke="' + CHART.red + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>');

  // Annotations on the data.
  var i2023 = years.indexOf(2023);
  out.push('<circle cx="' + X(i2023) + '" cy="' + Y(values[i2023]) + '" r="5" fill="' + CHART.paper + '" stroke="' + CHART.red + '" stroke-width="2.4"/>');
  out.push('<text x="' + X(i2023) + '" y="' + (Y(values[i2023]) + 26) + '" class="svg-anno svg-anno-red" text-anchor="middle">2023 · 0.72 — lowest in the OECD</text>');
  var iLast = years.length - 1;
  out.push('<text x="' + X(iLast) + '" y="' + (Y(values[iLast]) - 14) + '" class="svg-anno" text-anchor="end">2025 · 0.80 — first rise in 9 years</text>');
  out.push('<text x="' + X(0) + '" y="' + (Y(values[0]) - 12) + '" class="svg-anno" text-anchor="start">2015 · 1.24</text>');

  // Year ticks + clickable points.
  years.forEach(function (yr, i) {
    var sel = yr === selectedYear;
    out.push('<text x="' + X(i) + '" y="' + (h - 10) + '" class="svg-axis' + (sel ? " svg-axis-sel" : "") + '" text-anchor="middle">' + yr + "</text>");
    out.push(
      '<g class="chart-point' + (sel ? " is-selected" : "") + '" data-year="' + yr + '" tabindex="0" role="button" aria-label="Show ' + yr + ': ' + values[i].toFixed(2) + ' children per woman">' +
      '<circle cx="' + X(i) + '" cy="' + Y(values[i]) + '" r="13" fill="transparent"/>' +
      '<circle cx="' + X(i) + '" cy="' + Y(values[i]) + '" r="' + (sel ? 6 : 3.4) + '" fill="' + (sel ? CHART.ink : CHART.paper) + '" stroke="' + CHART.red + '" stroke-width="2.2"/>' +
      "</g>"
    );
  });

  out.push("</svg>");
  return out.join("");
}

// Bar chart: births per year, 2015–2025, values in thousands.
function birthsChart() {
  var w = 860, h = 300;
  var m = { top: 30, right: 16, bottom: 32, left: 44 };
  var iw = w - m.left - m.right;
  var ih = h - m.top - m.bottom;
  var years = BIRTHS_SERIES.years;
  var vals = BIRTHS_SERIES.thousands;
  var yMax = 480;
  function Y(v) { return m.top + ih - (v / yMax) * ih; }
  var slot = iw / years.length;
  var barW = Math.min(46, slot * 0.62);

  var out = [];
  out.push('<svg class="chart-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Bar chart: births fell from 438 thousand in 2015 to 230 thousand in 2023, then rose to 254 thousand in 2025.">');
  [0, 120, 240, 360, 480].forEach(function (g) {
    out.push('<line x1="' + m.left + '" y1="' + Y(g) + '" x2="' + (w - m.right) + '" y2="' + Y(g) + '" stroke="' + CHART.grid + '" stroke-width="1"/>');
    out.push('<text x="' + (m.left - 8) + '" y="' + (Y(g) + 4) + '" class="svg-axis" text-anchor="end">' + g + "k</text>");
  });
  years.forEach(function (yr, i) {
    var v = vals[i];
    var x = m.left + i * slot + (slot - barW) / 2;
    var isLow = yr === 2023;
    var isLast = yr === 2025;
    var fill = isLow ? CHART.ink : isLast ? CHART.blue : "#B9C6D8";
    out.push('<rect x="' + x.toFixed(1) + '" y="' + Y(v).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + (Y(0) - Y(v)).toFixed(1) + '" fill="' + fill + '"/>');
    out.push('<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (Y(v) - 6) + '" class="svg-bar-label" text-anchor="middle">' + Math.round(v) + "k</text>");
    out.push('<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (h - 10) + '" class="svg-axis" text-anchor="middle">' + yr + "</text>");
  });
  out.push('<text x="' + (m.left + 8 * slot + slot / 2) + '" y="' + (Y(vals[8]) - 24) + '" class="svg-anno svg-anno-red" text-anchor="middle">2023 low</text>');
  out.push("</svg>");
  return out.join("");
}

// One stacked bar for the 2025 age structure, shares labelled inside.
function ageStackChart() {
  var w = 860, h = 118;
  var m = { left: 4, right: 4, top: 30 };
  var iw = w - m.left - m.right;
  var barH = 44;
  var fills = ["#B9C6D8", CHART.blue, CHART.red];
  var out = [];
  out.push('<svg class="chart-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Stacked bar: in 2025, 10.1 percent of Koreans were under 15, 69.2 percent were 15 to 64, and 20.7 percent were 65 or over.">');
  var x = m.left;
  AGE_STRUCTURE_2025.groups.forEach(function (g, i) {
    var gw = (g.share / 100) * iw;
    out.push('<rect x="' + x.toFixed(1) + '" y="' + m.top + '" width="' + gw.toFixed(1) + '" height="' + barH + '" fill="' + fills[i] + '"/>');
    out.push('<text x="' + (x + gw / 2).toFixed(1) + '" y="' + (m.top + 20) + '" class="svg-stack-value" text-anchor="middle">' + g.share.toFixed(1) + "%</text>");
    out.push('<text x="' + (x + gw / 2).toFixed(1) + '" y="' + (m.top + 37) + '" class="svg-stack-label" text-anchor="middle">' + esc(g.label) + "</text>");
    x += gw;
  });
  out.push('<text x="' + m.left + '" y="' + (m.top + barH + 24) + '" class="svg-note">One in five Koreans is now 65 or older; only one in ten is under 15.</text>');
  out.push("</svg>");
  return out.join("");
}

// Horizontal comparison bars. rows: {label, value, korea?, benchmark?, reference?}
// format: function(value) -> display string. dimOthers: fade non-Korea,
// non-benchmark rows (the "Korea vs OECD" toggle).
function hBars(rows, format, dimOthers) {
  var w = 860;
  var rowH = 46;
  var labelW = 190;
  var valueW = 110;
  var h = rows.length * rowH + 8;
  var barMax = w - labelW - valueW;
  var max = Math.max.apply(null, rows.map(function (r) { return r.value; }));
  var out = [];
  out.push('<svg class="chart-svg" viewBox="0 0 ' + w + " " + h + '" role="img">');
  rows.forEach(function (r, i) {
    var y = 6 + i * rowH;
    var bw = Math.max(4, (r.value / max) * barMax);
    var dim = dimOthers && !r.korea && !r.benchmark;
    var fill = r.korea ? (r.tone === "blue" ? CHART.blue : CHART.red) : r.benchmark ? CHART.blue : r.reference ? "#C9CDD4" : "#9FB2CC";
    var opacity = dim ? ' opacity="0.32"' : "";
    out.push('<text x="' + (labelW - 12) + '" y="' + (y + 22) + '" class="svg-row-label' + (r.korea ? " svg-row-korea" : "") + '" text-anchor="end"' + opacity + ">" + esc(r.label) + "</text>");
    out.push('<rect x="' + labelW + '" y="' + (y + 4) + '" width="' + bw.toFixed(1) + '" height="24" fill="' + fill + '"' + opacity + "/>");
    out.push('<text x="' + (labelW + bw + 10).toFixed(1) + '" y="' + (y + 22) + '" class="svg-row-value"' + opacity + ">" + esc(format(r.value)) + "</text>");
  });
  out.push("</svg>");
  return out.join("");
}

// Exports composition: one bar, semiconductors picked out in blue.
function exportsShareChart() {
  var w = 860, h = 150;
  var m = { left: 4, right: 4, top: 34 };
  var iw = w - m.left - m.right;
  var barH = 46;
  var share = EXPORTS_2024.semiconductorShare / 100;
  var semiW = iw * share;
  var restW = iw - semiW;
  var out = [];
  out.push('<svg class="chart-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="One bar: of 683.8 billion dollars of goods exports in 2024, semiconductors were 141.9 billion, 20.8 percent.">');
  out.push('<rect x="' + m.left + '" y="' + m.top + '" width="' + semiW.toFixed(1) + '" height="' + barH + '" fill="' + CHART.blue + '"/>');
  out.push('<rect x="' + (m.left + semiW).toFixed(1) + '" y="' + m.top + '" width="' + restW.toFixed(1) + '" height="' + barH + '" fill="#D8DEE8"/>');
  out.push('<text x="' + (m.left + semiW / 2).toFixed(1) + '" y="' + (m.top + 21) + '" class="svg-stack-value" text-anchor="middle">Semiconductors</text>');
  out.push('<text x="' + (m.left + semiW / 2).toFixed(1) + '" y="' + (m.top + 38) + '" class="svg-stack-label" text-anchor="middle">$141.9B · 20.8%</text>');
  out.push('<text x="' + (m.left + semiW + restW / 2).toFixed(1) + '" y="' + (m.top + 21) + '" class="svg-stack-dark" text-anchor="middle">All other goods</text>');
  out.push('<text x="' + (m.left + semiW + restW / 2).toFixed(1) + '" y="' + (m.top + 38) + '" class="svg-stack-dark-sm" text-anchor="middle">$541.9B</text>');
  out.push('<text x="' + m.left + '" y="' + (m.top - 10) + '" class="svg-note">Total goods exports, 2024: $683.8 billion — a record high</text>');
  out.push('<text x="' + m.left + '" y="' + (m.top + barH + 26) + '" class="svg-note">Semiconductor exports grew 43.9% in one year.</text>');
  out.push("</svg>");
  return out.join("");
}
