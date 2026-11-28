// TAEGEUK DATA: every figure on the site lives here, baked in at build time.
// Each statistic carries its source and reference year; nothing is fetched at
// runtime. All values were verified against Statistics Korea (MODS), the World
// Bank, the OECD, MOTIE and the UN in November 2026.
//
// Tone is semantic, after the taegeuk on the Korean flag:
//   "blue" = strength or growth, "red" = demographic pressure.

var SITE = {
  name: "TAEGEUK DATA",
  country: "Republic of Korea",
  tagline: "Korea in Numbers",
  edition: "Edition 2026 · offline",
  verdict:
    "51.7 million people. 0.72 babies per woman. The fastest-aging rich country on Earth.",
  verdictNote:
    "Super-aged since 23 December 2024. Still richer per person than Japan. Still shipping record exports. Every figure shows its source and year.",
};

// ---- Time series (verified points only) ------------------------------------

var TFR_SERIES = {
  unit: "children per woman",
  source: "Statistics Korea",
  years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  values: [1.24, 1.17, 1.05, 0.98, 0.92, 0.84, 0.81, 0.78, 0.72, 0.75, 0.80],
  replacement: 2.1,
};

var BIRTHS_SERIES = {
  unit: "thousand births",
  source: "Statistics Korea · MODS",
  years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  thousands: [438.4, 406.2, 357.8, 326.8, 302.7, 272.3, 260.6, 249.2, 230.0, 238.3, 254.3],
  // Exact counts where the source publishes them.
  exact: { 2015: 438420, 2023: 230000, 2024: 238300, 2025: 254341 },
};

var POPULATION_POINTS = {
  unit: "million people",
  source: "World Bank",
  years: [2015, 2024, 2025],
  millions: [51.0, 51.75, 51.7],
};

// Age structure, 2025 census. The 0–14 share is the remainder of the two
// published shares (100 − 20.7 − 69.2 = 10.1) and is labelled as derived.
var AGE_STRUCTURE_2025 = {
  source: "Census 2025 · MODS",
  groups: [
    { label: "Aged 0–14", share: 10.1, derived: true },
    { label: "Aged 15–64", share: 69.2, derived: false },
    { label: "Aged 65+", share: 20.7, derived: false },
  ],
};

var AGEING_MILESTONES = [
  { threshold: "7%", label: "Ageing society", note: "65+ share reaches 7%" },
  { threshold: "14%", label: "Aged society", note: "65+ share reaches 14%" },
  {
    threshold: "20%",
    label: "Super-aged society",
    note: "Crossed 23 Dec 2024 · 10,244,550 people aged 65+",
  },
];

// ---- Comparison sets --------------------------------------------------------

var TFR_COMPARE_2024 = {
  unit: "children per woman, 2024",
  source: "Statistics Korea · OECD",
  rows: [
    { label: "South Korea", value: 0.75, korea: true },
    { label: "Spain", value: 1.10 },
    { label: "Poland", value: 1.10 },
    { label: "Japan", value: 1.15 },
    { label: "OECD average", value: 1.40, benchmark: true },
    { label: "Replacement level", value: 2.10, reference: true },
  ],
};

var GDP_PER_CAPITA_2024 = {
  unit: "US dollars per person, 2024",
  source: "World Bank · 2024",
  rows: [
    { label: "South Korea", value: 36239, korea: true, tone: "blue" },
    { label: "Japan", value: 32465 },
  ],
};

var ELDERLY_POVERTY = {
  unit: "share of people 66+ below half the median income",
  source: "OECD",
  rows: [
    { label: "South Korea", value: 39.7, korea: true },
    { label: "OECD average", value: 14.8, benchmark: true },
  ],
};

var EXPORTS_2024 = {
  totalBillions: 683.8,
  semiconductorBillions: 141.9,
  semiconductorShare: 20.8,
  semiconductorGrowth: "+43.9% year on year",
  source: "MOTIE · 2024",
  gdpTrillions: 1.88,
  gdpSource: "World Bank · 2024",
};

// ---- Indicator catalogue ----------------------------------------------------
// section: which page the card belongs to. featured: shown on the overview.
// deltaDir: arrow direction of the change; tone: semantic colour of the value.

var INDICATORS = [
  {
    id: "population",
    section: "people",
    featured: true,
    label: "Population",
    value: "51.75",
    unit: "million",
    detail: "51,751,065 people",
    delta: "51.7 million in 2025. The peak is passing",
    deltaDir: "down",
    tone: "red",
    source: "World Bank",
    year: "2024",
    spark: "population",
    keywords: "people inhabitants residents total",
  },
  {
    id: "fertility",
    section: "people",
    featured: true,
    label: "Fertility rate",
    value: "0.80",
    unit: "children per woman",
    detail: "Lowest in the OECD (average 1.40)",
    delta: "Up from the 0.72 record low in 2023",
    deltaDir: "up",
    tone: "red",
    source: "Statistics Korea · MODS",
    year: "2025",
    spark: "tfr",
    keywords: "tfr babies births children fertility",
  },
  {
    id: "births",
    section: "people",
    label: "Births",
    value: "254,341",
    unit: "babies born",
    detail: "Second rise in a row after the 2023 low",
    delta: "+24,341 on 2023 (230,000)",
    deltaDir: "up",
    tone: "red",
    source: "MODS",
    year: "2025",
    spark: "births",
    keywords: "babies born births newborn",
  },
  {
    id: "aged-share",
    section: "people",
    featured: true,
    label: "Aged 65 and over",
    value: "20.0",
    unit: "% of population",
    detail: "Super-aged society since 23 Dec 2024",
    delta: "21.6% · 11.1 million people in 2026",
    deltaDir: "up",
    tone: "red",
    source: "Ministry of Interior & Safety",
    year: "2024",
    keywords: "elderly seniors ageing aging old super-aged",
  },
  {
    id: "median-age",
    section: "people",
    label: "Median age",
    value: "45.6",
    unit: "years",
    detail: "Half the country is older than this",
    delta: "11th oldest population in the world",
    deltaDir: "up",
    tone: "red",
    source: "UN World Population Prospects",
    year: "2024",
    keywords: "median age old ageing",
  },
  {
    id: "elderly-child-ratio",
    section: "people",
    label: "Seniors per 100 children",
    value: "205",
    unit: "aged 65+ per 100 under 15",
    detail: "Two seniors for every child",
    delta: "Counted in the 2025 census",
    deltaDir: "up",
    tone: "red",
    source: "Census · MODS",
    year: "2025",
    keywords: "ratio seniors children dependency",
  },
  {
    id: "life-expectancy",
    section: "society",
    featured: true,
    label: "Life expectancy",
    value: "83.6",
    unit: "years at birth",
    detail: "Among the longest lives on Earth",
    delta: "14th of 217 countries",
    deltaDir: "up",
    tone: "blue",
    source: "World Bank",
    year: "2024",
    keywords: "lifespan longevity health mortality",
  },
  {
    id: "centenarians",
    section: "society",
    label: "Centenarians",
    value: "8,604",
    unit: "people aged 100+",
    detail: "A century of life, 8,604 times over",
    delta: "2.7× the count a decade ago",
    deltaDir: "up",
    tone: "blue",
    source: "MODS",
    year: "2025",
    keywords: "100 years old oldest centenarians",
  },
  {
    id: "gdp",
    section: "economy",
    label: "GDP",
    value: "$1.88",
    unit: "trillion",
    detail: "Nominal output",
    delta: "13th largest economy in the world",
    deltaDir: "up",
    tone: "blue",
    source: "World Bank",
    year: "2024",
    keywords: "gdp output economy size nominal",
  },
  {
    id: "gdp-per-capita",
    section: "economy",
    featured: true,
    label: "GDP per capita",
    value: "$36,239",
    unit: "per person",
    detail: "PPP $61,968",
    delta: "Above Japan ($32,465) since 2024",
    deltaDir: "up",
    tone: "blue",
    source: "World Bank",
    year: "2024",
    keywords: "income per capita gdp japan ppp",
  },
  {
    id: "gdp-growth",
    section: "economy",
    label: "GDP growth",
    value: "2.0",
    unit: "% a year",
    detail: "Real growth, latest full year",
    delta: "Steady, not booming",
    deltaDir: "flat",
    tone: "blue",
    source: "World Bank",
    year: "2024",
    keywords: "growth expansion economy",
  },
  {
    id: "unemployment",
    section: "economy",
    label: "Unemployment",
    value: "2.8",
    unit: "% of labour force",
    detail: "Near full employment",
    delta: "Among the lowest in the OECD",
    deltaDir: "down",
    tone: "blue",
    source: "World Bank",
    year: "2024",
    keywords: "jobs unemployment labour work",
  },
  {
    id: "exports",
    section: "trade",
    featured: true,
    label: "Goods exports",
    value: "$683.8",
    unit: "billion",
    detail: "The most Korea has ever shipped",
    delta: "Record high",
    deltaDir: "up",
    tone: "blue",
    source: "MOTIE",
    year: "2024",
    keywords: "exports trade shipments goods record",
  },
  {
    id: "semiconductors",
    section: "trade",
    label: "Semiconductor exports",
    value: "$141.9",
    unit: "billion",
    detail: "20.8% of everything Korea exports",
    delta: "+43.9% year on year",
    deltaDir: "up",
    tone: "blue",
    source: "MOTIE · InvestKOREA",
    year: "2024",
    keywords: "chips semiconductors memory exports",
  },
  {
    id: "elderly-poverty",
    section: "society",
    label: "Elderly poverty",
    value: "39.7",
    unit: "% of people 66+",
    detail: "Below half the median income",
    delta: "Highest in the OECD (average 14.8%)",
    deltaDir: "up",
    tone: "red",
    source: "OECD",
    year: "latest",
    keywords: "poverty elderly pension income seniors",
  },
  {
    id: "working-elderly",
    section: "society",
    label: "Seniors still working",
    value: "39.5",
    unit: "% of people 65+",
    detail: "Four in ten seniors hold a job",
    delta: "Record high",
    deltaDir: "up",
    tone: "red",
    source: "MODS",
    year: "2025",
    keywords: "working elderly jobs seniors employment",
  },
  {
    id: "urbanisation",
    section: "society",
    label: "Urban population",
    value: "81.2",
    unit: "% in cities",
    detail: "Four in five Koreans live urban",
    delta: "Seoul metro holds about half the nation",
    deltaDir: "up",
    tone: "blue",
    source: "World Bank",
    year: "2024",
    keywords: "urban cities seoul urbanisation",
  },
  {
    id: "land-area",
    section: "overview",
    label: "Land area",
    value: "100,450",
    unit: "km²",
    detail: "About the size of Iceland",
    delta: "51.7 million people on it",
    deltaDir: "flat",
    tone: "neutral",
    source: "World Bank",
    year: "2023",
    keywords: "area land size territory km2",
  },
];

// Latest official releases, newest first. Shown on the overview.
var LATEST_RELEASES = [
  {
    title: "2025 birth statistics",
    note: "254,341 births. A second yearly rise after the 2023 record low of 230,000.",
    when: "2025",
    source: "MODS",
  },
  {
    title: "Super-aged status confirmed",
    note: "The 65+ share crossed 20.0% on 23 December 2024: 10,244,550 people.",
    when: "Dec 2024",
    source: "Ministry of Interior & Safety",
  },
  {
    title: "2024 export results",
    note: "Goods exports hit a record $683.8 billion; semiconductors alone were $141.9 billion.",
    when: "2024",
    source: "MOTIE",
  },
  {
    title: "2025 census age structure",
    note: "205 people aged 65+ for every 100 children under 15.",
    when: "2025",
    source: "Census · MODS",
  },
];

// Navigation sections, in order. Hash routes: #/overview, #/people, …
var SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "people", label: "People" },
  { id: "economy", label: "Economy" },
  { id: "trade", label: "Trade" },
  { id: "society", label: "Society" },
  { id: "compare", label: "Compare" },
  { id: "sources", label: "Sources" },
];

// ---- Presentation: icon per indicator (glyphs are drawn in charts.js) ------

var INDICATOR_ICONS = {
  population: "people",
  fertility: "baby",
  births: "baby",
  "aged-share": "elder",
  "median-age": "elder",
  "elderly-child-ratio": "people",
  "life-expectancy": "heart",
  centenarians: "star",
  gdp: "coin",
  "gdp-per-capita": "wallet",
  "gdp-growth": "growth",
  unemployment: "briefcase",
  exports: "ship",
  semiconductors: "chip",
  "elderly-poverty": "scale",
  "working-elderly": "briefcase",
  urbanisation: "buildings",
  "land-area": "pin",
};

// Micro visual for cards without a verified time series. Every value below is
// one of the verified figures above; nothing is a made-up trend.
//   bar: share of a 0 to 100 scale, with an optional marker (OECD average)
//   ring: share of a 100-year scale
//   pictogram: 10 children against 21 seniors (205 per 100, scaled by 10)
//   compare: Korea against Japan, GDP per capita 2024
//   share: semiconductor share of exports, 20.8%
var INDICATOR_MICRO = {
  "aged-share": { kind: "bar", pct: 20.0 },
  "median-age": { kind: "bar", pct: 45.6 },
  "elderly-child-ratio": { kind: "pictogram" },
  "life-expectancy": { kind: "ring", pct: 83.6 },
  "gdp-per-capita": { kind: "compare" },
  "gdp-growth": { kind: "bar", pct: 2.0 },
  unemployment: { kind: "bar", pct: 2.8 },
  exports: { kind: "share" },
  semiconductors: { kind: "bar", pct: 20.8 },
  "elderly-poverty": { kind: "bar", pct: 39.7, marker: 14.8, markerLabel: "OECD 14.8%" },
  "working-elderly": { kind: "bar", pct: 39.5 },
  urbanisation: { kind: "bar", pct: 81.2 },
};
