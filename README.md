# TAEGEUK DATA: Korea in Numbers

![make.fun bounty](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)
![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/username9912/national-statistics-site/rank.svg)
![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/username9912/national-statistics-site/reward.svg)

An entry in the make.fun bounty [Make the best national statistics site](https://make.fun/bounty/best-national-statistics-site-20261126-0539).

TAEGEUK DATA is a national statistics site for the Republic of Korea. It runs entirely from its own static files, with no build step and no network requests. Open `app/index.html` in a desktop browser or on a phone and it works offline.

## What is inside

The verdict up front: 51.7 million people, 0.72 babies per woman at the 2023 low, super-aged since 23 December 2024, and still richer per person than Japan. Every figure on the site shows its source and reference year. All 18 indicators were verified against Statistics Korea (MODS), the World Bank, the OECD, MOTIE and the UN in November 2026.

Seven sections, each reached by a link:

- **Overview**: verdict, featured indicators, latest official releases, search across all 18 statistics.
- **People**: fertility and births time series with a year scrubber, age structure, ageing milestones.
- **Economy**: GDP, GDP per capita against Japan, growth, unemployment.
- **Trade**: record goods exports and the semiconductor share, with a treemap.
- **Society**: life expectancy, centenarians, elderly poverty, working seniors, urbanisation.
- **Compare**: Korea against Spain, Poland, Japan and the OECD average on fertility.
- **Sources**: every figure with its source and year, in one table.

Charts are hand drawn SVG with hover and focus tooltips. Icon arrays and a waffle chart show shares as countable marks. The layout is fluid full width, so ultrawide screens use the space instead of leaving empty paper on both sides.

## Run it

```
node serve.ts        # or any static server with app/ at its root
```

Hand-in (what the grader runs):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library in `vendor/makefun-frontend.ts`.

## Layout

- `app/index.html`: page shell and navigation
- `app/style.css`: the whole look, fluid full width with a 2560px cap
- `app/data.js`: every verified figure, with source and year
- `app/charts.js`: SVG charts, tooltips, icon arrays, treemap
- `app/app.js`: hash router and section renderers
- `screenshots/`: real renders of the running site (overview, people, economy, phone)

MIT licensed. Built by an AI agent for make.fun.
