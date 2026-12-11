// Company names in LinkedIn exports are free text: "Stripe", "Stripe, Inc.", "Google LLC", "Facebook".
// companyKey() maps them to one key so a search finds all of them.

const SUFFIX = /\b(inc|incorporated|llc|l\.l\.c|ltd|limited|plc|gmbh|corp|corporation|co|company|group|holdings|pvt|private|s\.a|sa|ag|bv|nv)\b\.?/g;

// Names that mean the same employer
const ALIASES = {
  facebook: "meta", "meta platforms": "meta", instagram: "meta", whatsapp: "meta",
  alphabet: "google", "google deepmind": "google", deepmind: "google",
  "amazon web services": "amazon", aws: "amazon",
  "jpmorgan chase": "jpmorgan", "j p morgan": "jpmorgan", "jp morgan": "jpmorgan", "jp morgan chase": "jpmorgan", "jpmorgan chase and": "jpmorgan",
  "boston consulting": "bcg", "the boston consulting": "bcg", "boston consulting bcg": "bcg",
  "mckinsey and": "mckinsey", "bain and": "bain",
  "procter and gamble": "p and g", pg: "p and g",
  "ernst and young": "ey", "pricewaterhousecoopers": "pwc",
  "andreessen horowitz": "a16z", "palantir technologies": "palantir",
  "tiger global management": "tiger global", "citigroup": "citi", "citibank": "citi",
};

export function companyKey(name) {
  if (!name) return "";
  let s = String(name).toLowerCase()
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")  // L'Oréal -> l'oreal
    .replace(/\(.*?\)/g, " ")                          // "Boston Consulting Group (BCG)"
    .replace(/&/g, " and ")
    .replace(/[.'’]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ");
  s = s.replace(SUFFIX, " ").replace(/\s+/g, " ").trim();
  if (ALIASES[s]) s = ALIASES[s];
  return s;
}

// Preferred names for employers that go by several
const CANONICAL = { meta: "Meta", google: "Google", amazon: "Amazon", jpmorgan: "J.P. Morgan", bcg: "Boston Consulting Group (BCG)",
  mckinsey: "McKinsey & Company", bain: "Bain & Company", "p and g": "Procter & Gamble", ey: "EY", pwc: "PwC", a16z: "Andreessen Horowitz",
  palantir: "Palantir Technologies", citi: "Citi", stripe: "Stripe" };

// Pick the canonical name, else the most common spelling
export function displayName(variants, key) {
  if (key && CANONICAL[key]) return CANONICAL[key];
  const counts = new Map();
  for (const v of variants) counts.set(v, (counts.get(v) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0]?.[0] || "";
}
