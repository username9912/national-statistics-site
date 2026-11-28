// TAEGEUK DATA: SVG chart builders and inline icons. Every chart is drawn
// from the baked-in data in data.js; there is no chart library and no
// external asset. Each function returns an inline SVG or HTML string the
// app drops into the page.
//
// Colour is semantic (taegeuk blue = strength/growth, red = pressure) and
// annotations sit on the data itself, never in a distant legend. One hero
// colour per chart; comparison series stay grey (the OWID pattern).

var CHART = {
  blue: "#0047A0",
  blue2: "#2E7CD6",
  red: "#CD2E3A",
  red2: "#F0566A",
  ink: "#14161A",
  muted: "#5A5E66",
  grey: "#9AA0A8",
  greyLight: "#D8DCE2",
  line: "#E7E2D6",
  grid: "#EDE9DF",
  paper: "#FFFFFF",
  amber: "#C98A1B",
};

var gradSeq = 0;
function gid(prefix) {
  gradSeq += 1;
  return prefix + gradSeq;
}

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

// Responsive chart width. The page layout is fluid full-width (see
// style.css --gutter), so a fixed 860-unit viewBox would scale its labels
// up to double size on a wide screen. Instead each chart is drawn at
// roughly the real panel width: viewBox units then match rendered pixels
// and label sizes stay as designed at every viewport. Compact (phone)
// charts keep their 400-unit canvas. Charts in the two-column row are
// not drawn with this helper; every chart that uses it sits in a
// full-width panel.
function chartW(compact) {
  if (compact) return 400;
  var vw = 1200;
  if (typeof window !== "undefined" && window.innerWidth) vw = window.innerWidth;
  var gutter = Math.min(72, Math.max(20, vw * 0.035));
  var wrapW = Math.min(vw, 2560) - gutter * 2;
  var panelInner = wrapW - 52; // panel padding 26+26 at wide, 20+20 below
  return Math.max(860, Math.min(1900, Math.round(panelInner)));
}

// Birth count for a year, exact where the source publishes it.
function birthsText(year, thousands) {
  if (typeof BIRTHS_SERIES !== "undefined" && BIRTHS_SERIES.exact[year]) {
    return fmtInt(BIRTHS_SERIES.exact[year]) + " births";
  }
  return thousands.toFixed(1) + " thousand births";
}

function toneColor(tone) {
  return tone === "red" ? CHART.red : tone === "blue" ? CHART.blue : CHART.muted;
}

// ---- Inline icon set ---------------------------------------------------------
// One glyph family: 24x24 grid, 1.8px stroke, round caps and joins,
// currentColor. Drawn in code; no emoji, no external files.

var ICON_PATHS = {
  people:
    '<circle cx="9" cy="8" r="3.2"/><path d="M3.6 19.2c.6-3 2.7-4.6 5.4-4.6s4.8 1.6 5.4 4.6"/><circle cx="16.8" cy="9.2" r="2.5"/><path d="M16.1 14.7c2.2.2 3.7 1.6 4.2 4"/>',
  baby:
    '<circle cx="12" cy="8.2" r="3.4"/><path d="M5.5 20.2c.7-3.7 3.2-5.5 6.5-5.5s5.8 1.8 6.5 5.5"/><path d="M12 4.8c.1-1.3 1-2.1 2.3-2"/>',
  elder:
    '<circle cx="9.5" cy="5.2" r="2.7"/><path d="M9.5 8.2v4.6"/><path d="M9.5 12.8 7 20"/><path d="M9.5 12.8 11.6 20"/><path d="M9.5 10.2 14.6 12.2"/><path d="M15.2 9.2v10.8"/><path d="M15.2 9.2a1.7 1.7 0 0 1 3.3.7"/>',
  heart:
    '<path d="M12 20.2S4.9 15.9 2.9 11C1.6 7.9 3.5 4.6 6.6 4.6c2 0 3.7 1.1 5.4 3 1.7-1.9 3.4-3 5.4-3 3.1 0 5 3.3 3.7 6.4-2 4.9-9.1 9.2-9.1 9.2z"/><polyline points="6.8,12.2 9.4,12.2 10.9,9.9 12.9,14.2 14.3,12.2 17.2,12.2"/>',
  coin: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.4"/>',
  wallet:
    '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><circle cx="16.6" cy="14.6" r="1.1" fill="currentColor" stroke="none"/>',
  chip:
    '<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10.2" y="10.2" width="3.6" height="3.6"/><path d="M9.5 7V4M14.5 7V4M9.5 20v-3M14.5 20v-3M7 9.5H4M7 14.5H4M20 9.5h-3M20 14.5h-3"/>',
  ship:
    '<path d="M2.6 15.4h18.8l-2 4.1H5.6z"/><path d="M5.8 15.4v-3.2h4.6v3.2"/><path d="M10.4 15.4V8.8h4.8v6.6"/><path d="M15.2 15.4v-4h3.2v4"/>',
  briefcase:
    '<rect x="3" y="8" width="18" height="11" rx="2"/><path d="M9 8V6.4A1.4 1.4 0 0 1 10.4 5h3.2A1.4 1.4 0 0 1 15 6.4V8"/><path d="M3 13h18"/><path d="M10.5 13v1.8h3V13"/>',
  scale:
    '<circle cx="12" cy="4" r="1"/><path d="M12 5v12"/><path d="M4.5 7h15"/><path d="M4.5 7 2.4 12h4.2z"/><path d="M2.4 12a2.1 2.1 0 0 0 4.2 0"/><path d="M19.5 7l-2.1 5h4.2z"/><path d="M17.4 12a2.1 2.1 0 0 0 4.2 0"/><path d="M8.5 20h7"/><path d="M12 17v3"/>',
  star:
    '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/>',
  globe:
    '<circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8"/><path d="M12 3.6c2.3 2.4 3.4 5.2 3.4 8.4s-1.1 6-3.4 8.4c-2.3-2.4-3.4-5.2-3.4-8.4s1.1-6 3.4-8.4z"/>',
  book:
    '<path d="M12 6.6C10 5.1 7 4.6 4 4.9v13.3c3-.3 6 .2 8 1.7 2-1.5 5-2 8-1.7V4.9c-3-.3-6 .2-8 1.7z"/><path d="M12 6.6v13.3"/>',
  growth:
    '<path d="M3.5 20.5h17"/><path d="M6.2 20.5v-5.5M10.7 20.5v-8.5M15.2 20.5V8M19.7 20.5V4.8"/>',
  buildings:
    '<path d="M4 20.5V9.5h6v11"/><path d="M10 20.5V4.5h7v16"/><path d="M17 20.5v-7.5h3.5v7.5"/><path d="M2.5 20.5h19"/><path d="M12.6 8.2h.01M12.6 11.7h.01M12.6 15.2h.01M6.9 13h.01M6.9 16.5h.01"/>',
  pin:
    '<path d="M12 21s-6.4-5.3-6.4-10.2A6.4 6.4 0 0 1 12 4.2a6.4 6.4 0 0 1 6.4 6.6C18.4 15.7 12 21 12 21z"/><circle cx="12" cy="10.6" r="2.3"/>',
  calendar:
    '<rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4"/>',
  chart: '<path d="M4 4v16h16"/><polyline points="7.5,15.5 11,10.2 14,12.6 17.6,7"/>',
};

function icon(name, size) {
  var s = size || 20;
  var path = ICON_PATHS[name] || ICON_PATHS.chart;
  return (
    '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    path +
    "</svg>"
  );
}

// One filled person glyph, used by the icon arrays. viewBox 24x24.
function personGlyph(color, cls) {
  return (
    '<svg class="' + (cls || "person-glyph") + '" viewBox="0 0 24 24" aria-hidden="true">' +
    '<circle cx="12" cy="6.8" r="3.4" fill="' + color + '"/>' +
    '<path d="M4.8 20.2c.8-3.9 3.5-5.8 7.2-5.8s6.4 1.9 7.2 5.8z" fill="' + color + '"/>' +
    "</svg>"
  );
}

// ---- Card micro visuals --------------------------------------------------------

// Tiny trend line with gradient area fill and an end dot. points: numbers.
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
  var area = path + " L" + coords[coords.length - 1][0].toFixed(1) + "," + h + " L" + coords[0][0].toFixed(1) + "," + h + " Z";
  var last = coords[coords.length - 1];
  var color = toneColor(tone);
  var light = tone === "red" ? CHART.red2 : tone === "blue" ? CHART.blue2 : CHART.grey;
  var g = gid("spark");
  return (
    '<svg class="spark" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + light + '" stop-opacity="0.35"/>' +
    '<stop offset="1" stop-color="' + color + '" stop-opacity="0"/>' +
    "</linearGradient></defs>" +
    '<path d="' + area + '" fill="url(#' + g + ')"/>' +
    '<path d="' + path + '" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="2.8" fill="' + color + '" stroke="#fff" stroke-width="1.2"/>' +
    "</svg>"
  );
}

// Share-of-100 track with gradient fill and an optional benchmark tick.
// The tick label is HTML below the bar so it never scales with the card.
function microBar(pct, tone, marker, markerLabel) {
  var w = 160, h = 16;
  var color = toneColor(tone);
  var light = tone === "red" ? CHART.red2 : tone === "blue" ? CHART.blue2 : CHART.grey;
  var g = gid("micro");
  var out =
    '<svg class="micro" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="' + color + '"/><stop offset="1" stop-color="' + light + '"/>' +
    "</linearGradient></defs>" +
    '<rect x="0" y="4.5" width="' + w + '" height="7" rx="3.5" fill="' + CHART.greyLight + '"/>' +
    '<rect x="0" y="4.5" width="' + Math.max(4, (pct / 100) * w).toFixed(1) + '" height="7" rx="3.5" fill="url(#' + g + ')"/>';
  if (marker) {
    var mx = (marker / 100) * w;
    out += '<line x1="' + mx.toFixed(1) + '" y1="1" x2="' + mx.toFixed(1) + '" y2="15" stroke="' + CHART.ink + '" stroke-width="1.6"/>';
  }
  out += "</svg>";
  if (marker && markerLabel) {
    out += '<span class="micro-caption">Black tick: ' + esc(markerLabel) + "</span>";
  }
  return out;
}

// Progress ring on a 100 scale (life expectancy against 100 years).
function microRing(pct, tone) {
  var r = 13, c = 2 * Math.PI * r;
  var color = toneColor(tone);
  var light = tone === "red" ? CHART.red2 : CHART.blue2;
  var g = gid("ring");
  return (
    '<span class="micro-ring-wrap">' +
    '<svg class="micro-ring" viewBox="0 0 34 34" aria-hidden="true">' +
    '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + color + '"/><stop offset="1" stop-color="' + light + '"/>' +
    "</linearGradient></defs>" +
    '<circle cx="17" cy="17" r="' + r + '" fill="none" stroke="' + CHART.greyLight + '" stroke-width="4"/>' +
    '<circle cx="17" cy="17" r="' + r + '" fill="none" stroke="url(#' + g + ')" stroke-width="4" stroke-linecap="round" ' +
    'stroke-dasharray="' + ((pct / 100) * c).toFixed(1) + " " + c.toFixed(1) + '" transform="rotate(-90 17 17)"/>' +
    "</svg>" +
    '<span class="micro-ring-note">of 100 years</span></span>'
  );
}

// 205 seniors per 100 children, scaled by 10: 10 child icons, 21 senior icons.
function microPictogram() {
  var kids = "", seniors = "", i;
  for (i = 0; i < 10; i++) kids += personGlyph("#8FA8C8", "pictogram-glyph");
  for (i = 0; i < 21; i++) seniors += personGlyph(CHART.red, "pictogram-glyph");
  return (
    '<span class="pictogram" aria-hidden="true">' +
    '<span class="pictogram-row">' + kids + '<span class="pictogram-label">100 children</span></span>' +
    '<span class="pictogram-row">' + seniors + '<span class="pictogram-label">205 seniors</span></span>' +
    "</span>"
  );
}

// Korea against Japan mini bars, GDP per capita 2024. HTML rows so the
// labels stay the same size in narrow and wide cards alike.
function microCompare() {
  var rows = GDP_PER_CAPITA_2024.rows;
  var max = Math.max.apply(null, rows.map(function (r) { return r.value; }));
  var out = '<span class="micro-compare" aria-hidden="true">';
  rows.forEach(function (r) {
    out +=
      '<span class="micro-compare-row">' +
      '<span class="micro-compare-name">' + (r.korea ? "Korea" : "Japan") + "</span>" +
      '<span class="micro-compare-track"><span class="micro-compare-fill' + (r.korea ? " is-korea" : "") +
      '" style="width:' + ((r.value / max) * 100).toFixed(1) + '%"></span></span>' +
      '<span class="micro-compare-value">$' + fmtInt(r.value) + "</span>" +
      "</span>";
  });
  return out + "</span>";
}

// Semiconductor share of exports as one split bar, caption in HTML.
function microShare() {
  var share = EXPORTS_2024.semiconductorShare;
  var g = gid("share");
  return (
    '<svg class="micro" viewBox="0 0 160 16" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="' + CHART.blue + '"/><stop offset="1" stop-color="' + CHART.blue2 + '"/>' +
    "</linearGradient></defs>" +
    '<rect x="0" y="3" width="160" height="10" rx="3" fill="' + CHART.greyLight + '"/>' +
    '<rect x="0" y="3" width="' + ((share / 100) * 160).toFixed(1) + '" height="10" rx="3" fill="url(#' + g + ')"/>' +
    "</svg>" +
    '<span class="micro-caption">Chips are ' + share + "% of exports</span>"
  );
}

function microFor(ind) {
  var micro = INDICATOR_MICRO[ind.id];
  if (!micro) return "";
  if (micro.kind === "bar") return microBar(micro.pct, ind.tone, micro.marker, micro.markerLabel);
  if (micro.kind === "ring") return microRing(micro.pct, ind.tone);
  if (micro.kind === "pictogram") return microPictogram();
  if (micro.kind === "compare") return microCompare();
  if (micro.kind === "share") return microShare();
  return "";
}

// ---- Hero chart: total fertility rate 2015 to 2025 -----------------------------
// Axis compressed to 0.5 to 2.2 so the line fills the plot; gradient area
// fill, halo annotations with leader lines, clickable year points. Compact
// mode re-renders at phone width with fewer, larger labels.

function tfrChart(selectedYear, height, compact, animate) {
  var w = chartW(compact);
  var h = height || 300;
  if (!compact && w > 1100) h += w > 1500 ? 54 : 32;
  var m = compact
    ? { top: 26, right: 12, bottom: 34, left: 34 }
    : { top: 26, right: 24, bottom: 36, left: 44 };
  var iw = w - m.left - m.right;
  var ih = h - m.top - m.bottom;
  var yMin = 0.5, yMax = 2.2;
  var years = TFR_SERIES.years;
  var values = TFR_SERIES.values;
  function X(i) { return m.left + (i / (years.length - 1)) * iw; }
  function Y(v) { return m.top + ih - ((v - yMin) / (yMax - yMin)) * ih; }

  var gArea = gid("tfrArea");
  var out = [];
  out.push(
    '<svg class="chart-svg' + (compact ? " is-compact" : "") + '" viewBox="0 0 ' + w + " " + h + '" role="img" ' +
    'aria-label="Line chart: total fertility rate fell from 1.24 in 2015 to 0.72 in 2023, then rose to 0.80 in 2025. Replacement level is 2.1. Axis starts at 0.5.">' +
    "<defs>" +
    '<linearGradient id="' + gArea + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + CHART.red2 + '" stop-opacity="0.32"/>' +
    '<stop offset="1" stop-color="' + CHART.red + '" stop-opacity="0.02"/>' +
    "</linearGradient></defs>"
  );

  // Horizontal gridlines.
  [0.5, 1.0, 1.5, 2.0].forEach(function (g) {
    out.push('<line x1="' + m.left + '" y1="' + Y(g) + '" x2="' + (w - m.right) + '" y2="' + Y(g) + '" stroke="' + CHART.grid + '" stroke-width="1"/>');
    out.push('<text x="' + (m.left - 7) + '" y="' + (Y(g) + 4) + '" class="svg-axis" text-anchor="end">' + g.toFixed(1) + "</text>");
  });
  out.push('<text x="' + m.left + '" y="' + (m.top - 12) + '" class="svg-axis-note">Axis starts at 0.5</text>');

  // Replacement level, dashed, above the Korean line.
  out.push('<line x1="' + m.left + '" y1="' + Y(TFR_SERIES.replacement) + '" x2="' + (w - m.right) + '" y2="' + Y(TFR_SERIES.replacement) + '" stroke="' + CHART.grey + '" stroke-width="1.4" stroke-dasharray="6 5"/>');
  out.push('<text x="' + (w - m.right) + '" y="' + (Y(TFR_SERIES.replacement) - 7) + '" class="svg-note" text-anchor="end">Replacement level · 2.1</text>');

  // Area fill, then the glowing line.
  var linePath = values.map(function (v, i) {
    return (i === 0 ? "M" : "L") + X(i).toFixed(1) + "," + Y(v).toFixed(1);
  }).join(" ");
  var areaPath = linePath + " L" + X(years.length - 1).toFixed(1) + "," + Y(yMin).toFixed(1) + " L" + X(0).toFixed(1) + "," + Y(yMin).toFixed(1) + " Z";
  out.push('<path d="' + areaPath + '" fill="url(#' + gArea + ')"/>');
  out.push('<path class="tfr-line' + (animate ? " draw-line" : "") + '" pathLength="100" d="' + linePath + '" fill="none" stroke="' + CHART.red + '" stroke-width="' + (compact ? 2.6 : 3) + '" stroke-linejoin="round" stroke-linecap="round"/>');

  // Halo annotations with leader lines.
  function anno(i, dx, dy, anchor, text, red) {
    var x = X(i), y = Y(values[i]);
    var tx = x + dx, ty = y + dy;
    return (
      '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + tx.toFixed(1) + '" y2="' + (ty + (dy < 0 ? 5 : -9)).toFixed(1) + '" stroke="' + CHART.muted + '" stroke-width="1"/>' +
      '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" class="svg-anno' + (red ? " svg-anno-red" : "") + '" text-anchor="' + anchor + '">' + esc(text) + "</text>"
    );
  }
  var i2023 = years.indexOf(2023);
  var iLast = years.length - 1;
  if (compact) {
    out.push(anno(i2023, -6, 22, "middle", "2023 · 0.72", true));
    out.push(anno(iLast, 0, -16, "end", "2025 · 0.80", false));
  } else {
    out.push(anno(0, 2, -14, "start", "2015 · 1.24", false));
    out.push(anno(i2023, 0, 24, "middle", "2023 · 0.72, lowest in the OECD", true));
    out.push(anno(iLast, 0, -16, "end", "2025 · 0.80, first rise in 9 years", false));
  }

  // Year ticks + clickable points. Compact shows fewer ticks.
  years.forEach(function (yr, i) {
    var sel = yr === selectedYear;
    var showTick = !compact || yr === 2015 || yr === 2020 || yr === 2025 || sel;
    if (showTick) {
      out.push('<text x="' + X(i) + '" y="' + (h - 10) + '" class="svg-axis' + (sel ? " svg-axis-sel" : "") + '" text-anchor="middle">' + yr + "</text>");
    }
    var big = yr === 2023 || yr === 2025;
    var tip = yr + " · " + values[i].toFixed(2) + " children per woman · " + birthsText(yr, BIRTHS_SERIES.thousands[i]);
    if (yr === 2023) tip += " · lowest in the OECD";
    if (yr === 2025) tip += " · first rise in 9 years";
    out.push(
      '<g class="chart-point' + (sel ? " is-selected" : "") + '" data-year="' + yr + '" tabindex="0" role="button" aria-label="Show ' + yr + ': ' + values[i].toFixed(2) + ' children per woman">' +
      "<title>" + esc(tip) + "</title>" +
      '<line class="crosshair" x1="' + X(i) + '" y1="' + m.top + '" x2="' + X(i) + '" y2="' + (h - m.bottom) + '"/>' +
      '<circle cx="' + X(i) + '" cy="' + Y(values[i]) + '" r="13" fill="transparent"/>' +
      '<circle cx="' + X(i) + '" cy="' + Y(values[i]) + '" r="' + (sel ? 6 : big ? 5 : 3.4) + '" fill="' + (sel ? CHART.ink : CHART.paper) + '" stroke="' + CHART.red + '" stroke-width="2.2"/>' +
      "</g>"
    );
  });

  out.push("</svg>");
  return out.join("");
}

// ---- Births bar chart -----------------------------------------------------------
// Gradient red bars, values on 2015, 2023 and 2025 only, halo annotation on
// the 2023 record low.

function birthsChart(compact) {
  var w = chartW(compact);
  var h = compact ? 250 : w > 1100 ? 330 : 300;
  var m = compact
    ? { top: 34, right: 10, bottom: 30, left: 36 }
    : { top: 36, right: 16, bottom: 32, left: 44 };
  var iw = w - m.left - m.right;
  var ih = h - m.top - m.bottom;
  var years = BIRTHS_SERIES.years;
  var vals = BIRTHS_SERIES.thousands;
  var yMax = 480;
  function Y(v) { return m.top + ih - (v / yMax) * ih; }
  var slot = iw / years.length;
  var barW = Math.min(w > 1100 ? 88 : 46, slot * 0.62);
  var gRed = gid("birthsRed");
  var gBlue = gid("birthsBlue");

  var out = [];
  out.push(
    '<svg class="chart-svg' + (compact ? " is-compact" : "") + '" viewBox="0 0 ' + w + " " + h + '" role="img" ' +
    'aria-label="Bar chart: births fell from 438 thousand in 2015 to 230 thousand in 2023, then rose to 254 thousand in 2025.">' +
    "<defs>" +
    '<linearGradient id="' + gRed + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + CHART.red2 + '"/><stop offset="1" stop-color="' + CHART.red + '"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + gBlue + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + CHART.blue2 + '"/><stop offset="1" stop-color="' + CHART.blue + '"/>' +
    "</linearGradient></defs>"
  );
  [0, 120, 240, 360, 480].forEach(function (g) {
    out.push('<line x1="' + m.left + '" y1="' + Y(g) + '" x2="' + (w - m.right) + '" y2="' + Y(g) + '" stroke="' + CHART.grid + '" stroke-width="1"/>');
    out.push('<text x="' + (m.left - 7) + '" y="' + (Y(g) + 4) + '" class="svg-axis" text-anchor="end">' + g + "k</text>");
  });
  years.forEach(function (yr, i) {
    var v = vals[i];
    var x = m.left + i * slot + (slot - barW) / 2;
    var fill = yr === 2025 ? "url(#" + gBlue + ")" : "url(#" + gRed + ")";
    var opacity = yr === 2023 || yr === 2025 || yr === 2015 ? "" : ' opacity="0.72"';
    var barTip = yr + " · " + birthsText(yr, v) + (yr === 2023 ? " · record low" : yr === 2025 ? " · second rise in a row" : "");
    out.push('<rect class="chart-bar" x="' + x.toFixed(1) + '" y="' + Y(v).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + (Y(0) - Y(v)).toFixed(1) + '" rx="2" fill="' + fill + '"' + opacity + "><title>" + esc(barTip) + "</title></rect>");
    if (yr === 2015 || yr === 2023 || yr === 2025) {
      out.push('<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (Y(v) - 6) + '" class="svg-bar-label" text-anchor="middle">' + Math.round(v) + "k</text>");
    }
    if (!compact || yr === 2015 || yr === 2020 || yr === 2025) {
      out.push('<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (h - 10) + '" class="svg-axis" text-anchor="middle">' + yr + "</text>");
    }
  });
  var i2023 = years.indexOf(2023);
  var x2023 = m.left + i2023 * slot + slot / 2;
  var annoText = compact ? "2023 low: 230,000" : "2023 · 230,000, the record low";
  var annoDy = compact ? 34 : 30;
  out.push('<text x="' + x2023.toFixed(1) + '" y="' + (Y(vals[i2023]) - annoDy) + '" class="svg-anno svg-anno-red" text-anchor="middle">' + annoText + "</text>");
  out.push("</svg>");
  return out.join("");
}

// ---- Age structure icon array ---------------------------------------------------
// 100 people, one icon each: 21 aged 65+, 69 aged 15 to 64, 10 under 15
// (shares rounded to whole people). The honest stand-in for a population
// pyramid, whose 5-year bands are not verified.

function iconArrayAge() {
  var groups = AGE_STRUCTURE_2025.groups;
  var counts = [
    { n: Math.round(groups[2].share), color: CHART.red, label: "Aged 65+", share: groups[2].share },
    { n: Math.round(groups[1].share), color: CHART.blue, label: "Aged 15–64", share: groups[1].share },
    { n: Math.round(groups[0].share), color: "#8FA8C8", label: "Aged 0–14", share: groups[0].share, derived: true },
  ];
  var cells = "";
  var seq = 0;
  counts.forEach(function (g) {
    for (var i = 0; i < g.n; i++) {
      cells += '<span class="icon-array-cell" title="' + esc(g.label + " · " + g.share.toFixed(1) + "% of the population · Census 2025") + '" style="--d:' + (seq * 4) + 'ms">' + personGlyph(g.color) + "</span>";
      seq += 1;
    }
  });
  var legend = counts.map(function (g) {
    return (
      '<li><span class="legend-swatch" style="background:' + g.color + '"></span>' +
      "<strong>" + g.n + " of 100</strong> " + esc(g.label) + " · " + g.share.toFixed(1) + "%" +
      (g.derived ? ' <span class="derived-tag">derived</span>' : "") +
      "</li>"
    );
  }).join("");
  return (
    '<div class="icon-array-block">' +
    '<div class="icon-array" role="img" aria-label="Icon array of 100 people: 21 are aged 65 or over, 69 are aged 15 to 64, and 10 are under 15.">' + cells + "</div>" +
    '<div class="icon-array-side">' +
    '<p class="icon-array-headline"><strong>21 of every 100</strong> people are 65 or older. Only <strong>10</strong> are children.</p>' +
    '<ul class="icon-array-legend">' + legend + "</ul>" +
    '<p class="icon-array-note">Each icon is 1% of the population, rounded to whole people. The 0–14 share is derived from the two census figures (69.2% aged 15–64, 20.7% aged 65+).</p>' +
    "</div></div>"
  );
}

// ---- GDP per capita dot comparison ----------------------------------------------
// Korea against Japan on one dollar scale, plus Korea at purchasing power
// parity. The gap between the two nominal dots is labelled.

function slopeDot(compact) {
  var w = chartW(compact);
  var h = compact ? 215 : w > 1100 ? 255 : 235;
  var m = { left: compact ? 16 : 30, right: compact ? 16 : 30, top: 44, bottom: 40 };
  var iw = w - m.left - m.right;
  var xMax = 68000;
  function X(v) { return m.left + (v / xMax) * iw; }
  var rows = [
    { label: "South Korea", value: 36239, color: CHART.blue, y: m.top + 26, labelAbove: true },
    { label: "Japan", value: 32465, color: CHART.grey, y: m.top + 82, labelAbove: false },
    { label: "South Korea, PPP", value: 61968, color: CHART.blue2, y: m.top + 138, labelAbove: true },
  ];
  var g = gid("dot");
  var out = [];
  out.push(
    '<svg class="chart-svg' + (compact ? " is-compact" : "") + '" viewBox="0 0 ' + w + " " + h + '" role="img" ' +
    'aria-label="Dot plot: GDP per capita in 2024 was 36,239 dollars in South Korea and 32,465 dollars in Japan. At purchasing power parity Korea reaches 61,968 dollars.">' +
    "<defs>" +
    '<linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="' + CHART.blue + '"/><stop offset="1" stop-color="' + CHART.blue2 + '"/>' +
    "</linearGradient></defs>"
  );
  // Scale ticks.
  [0, 20000, 40000, 60000].forEach(function (t) {
    out.push('<line x1="' + X(t) + '" y1="' + (m.top - 6) + '" x2="' + X(t) + '" y2="' + (h - m.bottom + 6) + '" stroke="' + CHART.grid + '" stroke-width="1"/>');
    out.push('<text x="' + X(t) + '" y="' + (h - 14) + '" class="svg-axis" text-anchor="middle">$' + t / 1000 + "k</text>");
  });
  // Connector between the two nominal dots (the slope).
  out.push('<line x1="' + X(rows[0].value) + '" y1="' + rows[0].y + '" x2="' + X(rows[1].value) + '" y2="' + rows[1].y + '" stroke="' + CHART.blue + '" stroke-width="2" stroke-dasharray="1 0" opacity="0.55"/>');
  // Gap chip to the right of the Korea dot, clear of both labels.
  var chipX = X(rows[0].value) + (compact ? 84 : 118);
  var chipY = (rows[0].y + rows[1].y) / 2;
  out.push(
    '<g class="gap-chip"><rect x="' + (chipX - 75) + '" y="' + (chipY - 13) + '" width="150" height="26" rx="13" fill="' + CHART.ink + '"/>' +
    '<text x="' + chipX + '" y="' + (chipY + 4.5) + '" class="svg-chip-text" text-anchor="middle">Korea ahead by $3,774</text></g>'
  );
  rows.forEach(function (r) {
    out.push('<line x1="' + m.left + '" y1="' + r.y + '" x2="' + (w - m.right) + '" y2="' + r.y + '" stroke="' + CHART.line + '" stroke-width="1"/>');
    var dotTip = r.label + " · $" + fmtInt(r.value) + " per person · World Bank 2024" + (r.label === "South Korea" ? " · $3,774 ahead of Japan" : r.label === "South Korea, PPP" ? " · purchasing power parity" : "");
    out.push('<circle class="chart-dot" cx="' + X(r.value) + '" cy="' + r.y + '" r="8" fill="' + (r.label === "South Korea" ? "url(#" + g + ")" : r.color) + '" stroke="#fff" stroke-width="2"><title>' + esc(dotTip) + "</title></circle>");
    var labelY = r.labelAbove ? r.y - 16 : r.y + 26;
    out.push('<text x="' + X(r.value) + '" y="' + labelY + '" class="svg-anno" text-anchor="middle">' + esc(r.label) + " · $" + fmtInt(r.value) + "</text>");
  });
  out.push("</svg>");
  return out.join("");
}

// ---- Exports treemap and waffle ---------------------------------------------------
// One block for all 2024 goods exports; the semiconductor block takes its
// true 20.8% share of the area. The rest is labelled as computed.

function exportsTreemap() {
  var total = EXPORTS_2024.totalBillions;
  var semi = EXPORTS_2024.semiconductorBillions;
  var rest = Math.round((total - semi) * 10) / 10;
  var share = EXPORTS_2024.semiconductorShare;
  return (
    '<div class="treemap" role="img" aria-label="Treemap: of 683.8 billion dollars of goods exports in 2024, semiconductors were 141.9 billion, 20.8 percent. Everything else was 541.9 billion.">' +
    '<div class="treemap-semi" title="Semiconductors · $' + semi + "B · " + share + '% of goods exports · +43.9% in a year · MOTIE 2024" style="flex:0 0 ' + share + '%">' +
    '<span class="treemap-icon">' + icon("chip", 26) + "</span>" +
    '<span class="treemap-name">Semiconductors</span>' +
    '<span class="treemap-value">$' + semi + "B</span>" +
    '<span class="treemap-share">' + share + "% · +43.9% in a year</span>" +
    "</div>" +
    '<div class="treemap-rest" title="Everything else · $' + rest + "B · computed: $" + total + 'B total minus semiconductors · MOTIE 2024">' +
    '<span class="treemap-name">Everything else</span>' +
    '<span class="treemap-value">$' + rest + "B</span>" +
    '<span class="treemap-share">computed: $' + total + "B total minus chips</span>" +
    "</div></div>"
  );
}

function exportsWaffle() {
  var cells = "";
  for (var i = 0; i < 100; i++) {
    cells += '<span class="waffle-cell' + (i < 21 ? " is-on" : "") + '" title="' + (i < 21 ? "Semiconductors · 20.8% of export dollars, rounded to 21 of 100" : "Other goods · 79.2% of export dollars") + '" style="--d:' + i * 4 + 'ms"></span>';
  }
  return (
    '<div class="waffle-block">' +
    '<div class="waffle" role="img" aria-label="Waffle chart: 21 of every 100 export dollars are semiconductors.">' + cells + "</div>" +
    '<p class="waffle-caption"><strong>21 of every 100</strong> export dollars are semiconductors (20.8%, rounded).</p>' +
    "</div>"
  );
}

// ---- Elderly poverty: two icon arrays ---------------------------------------------

function povertyArrays() {
  function panel(label, pct, color, cls) {
    var n = Math.round(pct);
    var cells = "";
    for (var i = 0; i < 100; i++) {
      cells += '<span class="icon-array-cell" title="' + esc(label + " · " + (i < n ? "in relative poverty" : "not in relative poverty") + " · " + pct.toFixed(1) + "% of people aged 66+ · OECD") + '" style="--d:' + i * 3 + 'ms">' + personGlyph(i < n ? color : CHART.greyLight) + "</span>";
    }
    return (
      '<div class="poverty-panel ' + cls + '">' +
      '<p class="poverty-head"><strong>' + pct.toFixed(1) + "%</strong> " + esc(label) + "</p>" +
      '<div class="icon-array icon-array-sm" role="img" aria-label="' + esc(label) + ": " + n + ' of every 100 seniors in relative poverty.">' + cells + "</div>" +
      '<p class="poverty-count">' + n + " of every 100 seniors</p>" +
      "</div>"
    );
  }
  return (
    '<div class="poverty-arrays">' +
    panel("South Korea", 39.7, CHART.red, "is-korea") +
    panel("OECD average", 14.8, CHART.grey, "is-oecd") +
    "</div>" +
    '<p class="icon-array-note">Each icon is 1% of people aged 66+, rounded to whole people. Relative poverty: income below half the median.</p>'
  );
}

// ---- Horizontal comparison bars -----------------------------------------------------
// rows: {label, value, korea?, benchmark?, tone?}. format: value to string.
// dimOthers fades non-Korea, non-benchmark rows (the Korea vs OECD toggle).
// opts: {reference: value, referenceLabel, compact, max}

function hBars(rows, format, dimOthers, opts) {
  opts = opts || {};
  var compact = !!opts.compact;
  var w = chartW(compact);
  var rowH = compact ? 40 : 46;
  var labelW = compact ? 104 : 190;
  var valueW = compact ? 52 : 110;
  var topPad = opts.reference ? 26 : 8;
  var h = rows.length * rowH + topPad + 8;
  var barMax = w - labelW - valueW;
  var max = opts.max || Math.max.apply(null, rows.map(function (r) { return r.value; }));
  var gRed = gid("hbRed");
  var gBlue = gid("hbBlue");
  var out = [];
  out.push(
    '<svg class="chart-svg' + (compact ? " is-compact" : "") + '" viewBox="0 0 ' + w + " " + h + '" role="img">' +
    "<defs>" +
    '<linearGradient id="' + gRed + '" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="' + CHART.red + '"/><stop offset="1" stop-color="' + CHART.red2 + '"/>' +
    "</linearGradient>" +
    '<linearGradient id="' + gBlue + '" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="' + CHART.blue + '"/><stop offset="1" stop-color="' + CHART.blue2 + '"/>' +
    "</linearGradient></defs>"
  );
  if (opts.reference) {
    var rx = labelW + (opts.reference / max) * barMax;
    out.push('<line x1="' + rx.toFixed(1) + '" y1="' + (topPad - 4) + '" x2="' + rx.toFixed(1) + '" y2="' + (h - 6) + '" stroke="' + CHART.muted + '" stroke-width="1.4" stroke-dasharray="6 5"/>');
    out.push('<text x="' + rx.toFixed(1) + '" y="' + (topPad - 10) + '" class="svg-note" text-anchor="middle">' + esc(opts.referenceLabel || "") + "</text>");
  }
  rows.forEach(function (r, i) {
    var y = topPad + i * rowH;
    var bw = Math.max(4, (r.value / max) * barMax);
    var dim = dimOthers && !r.korea && !r.benchmark;
    var fill = r.korea
      ? "url(#" + (r.tone === "blue" ? gBlue : gRed) + ")"
      : r.benchmark
        ? CHART.blue2
        : CHART.grey;
    var opacity = dim ? ' opacity="0.3"' : "";
    out.push('<text x="' + (labelW - 10) + '" y="' + (y + 20) + '" class="svg-row-label' + (r.korea ? " svg-row-korea" : "") + '" text-anchor="end"' + opacity + ">" + esc(r.label) + "</text>");
    out.push('<rect class="chart-hbar" x="' + labelW + '" y="' + (y + 3) + '" width="' + bw.toFixed(1) + '" height="23" rx="3" fill="' + fill + '"' + opacity + "><title>" + esc(r.label + " · " + format(r.value)) + "</title></rect>");
    out.push('<text x="' + (labelW + bw + 9).toFixed(1) + '" y="' + (y + 20) + '" class="svg-row-value"' + opacity + ">" + esc(format(r.value)) + "</text>");
  });
  out.push("</svg>");
  return out.join("");
}
