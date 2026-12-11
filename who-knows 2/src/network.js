// The cohort network, split in two on purpose:
//   shared index: who in the batch knows someone at which company, in what role. No names.
//   vaults:       each student's own contact names and URLs. Only the owner's approval reveals one.
// In this demo both live in one browser; in production the vault never leaves the owner's device.

import { companyKey, displayName } from "./company.js";

const FN_RULES = [
  ["recruiting", /recruit|talent|campus|university relations|people partner|hr\b|human resources/i],
  ["founder", /founder|ceo|chief|cto|coo|cfo|\bpresident\b/i],
  ["investing", /investor|venture|\bvc\b|private equity|platform lead/i],
  ["engineering", /engineer|developer|technical staff|swe|sre|devops|architect/i],
  ["data", /data|analytics|machine learning|\bml\b|quant/i],
  ["research", /research|scientist/i],
  ["product", /product manager|product owner|\bpm\b|director of product|head of product/i],
  ["design", /design|ux|ui\b/i],
  ["finance", /banking|wealth|equity research|risk|finance|financial|\bvice president\b|summer analyst/i],
  ["consulting", /consult|engagement manager|business analyst|strategy analyst|\bassociate\b.*consult|partner/i],
  ["marketing", /marketing|brand|growth|content|communications/i],
  ["sales", /sales|account executive|partnerships|business development|go-to-market|solutions/i],
  ["operations", /operations|supply chain|strategy|program manager|trainee/i],
  ["media", /reporter|journalist|editor/i],
  ["student", /student|intern\b|open to work|freelance|ambassador/i],
];
const LEVEL_RULES = [
  ["intern", /intern|summer analyst|student|trainee/i],
  ["exec", /founder|chief|ceo|cto|coo|cfo|\bpartner\b|director|head of|vice president|\bvp\b|managing/i],
  ["lead", /lead|manager|principal|staff|engagement manager/i],
  ["senior", /senior|sr\.?\b|associate|consultant/i],
];

export function classifyRole(position = "") {
  const fn = (FN_RULES.find(([, re]) => re.test(position)) || ["other"])[0];
  const level = (LEVEL_RULES.find(([, re]) => re.test(position)) || ["early"])[0];
  return { fn, level };
}

export const FUNCTIONS = { any: "Any role", engineering: "Engineering", product: "Product", data: "Data", design: "Design",
  finance: "Finance & banking", consulting: "Consulting", marketing: "Marketing", operations: "Strategy & ops", investing: "Investing" };

export function buildNetwork(students, { schoolKey = "tetr college of business" } = {}) {
  const companies = new Map();
  const vaults = new Map();
  const owners = new Map();
  let connections = 0;
  for (const st of students) {
    owners.set(st.id, st.name);
    const vault = new Map();
    st.connections.forEach((c, i) => {
      const cid = `${st.id}:${i}`;
      vault.set(cid, { first: c.first, last: c.last, url: c.url, email: c.email });
      connections++;
      const key = companyKey(c.company);
      if (!key || key === schoolKey) return; // classmates and blanks aren't "a company you want"
      let co = companies.get(key);
      if (!co) companies.set(key, (co = { key, variants: [], entries: [] }));
      co.variants.push(c.company);
      const { fn, level } = classifyRole(c.position);
      co.entries.push({ owner: st.id, cid, position: c.position, fn, level, year: c.connectedOn ? +c.connectedOn.slice(0, 4) : null });
    });
    vaults.set(st.id, vault);
  }
  for (const co of companies.values()) {
    co.name = displayName(co.variants, co.key);
    co.spellings = [...new Set(co.variants.map((v) => v.toLowerCase()))].slice(0, 12); // "facebook" finds Meta
    co.batchmates = new Set(co.entries.map((e) => e.owner)).size;
    delete co.variants;
  }
  return { shared: { companies, owners, connections, students: students.length }, vaults };
}

// How useful is this contact for an intro, given what the student is looking for?
export function score(entry, want = "any", thisYear = 2026) {
  let s = 0;
  if (entry.fn === "recruiting") s += 3;
  if (want !== "any" && entry.fn === want) s += 2.5;
  if (entry.level === "lead" || entry.level === "senior") s += 1;
  if (entry.level === "exec") s += 0.5;
  if (entry.level === "intern" || entry.fn === "student") s -= 1;
  if (entry.year && thisYear - entry.year <= 1) s += 0.5; // recent connection, likely to reply
  return s;
}

export function findCompanies(shared, query, limit = 6) {
  const q = companyKey(query);
  if (!q) return [];
  const out = [];
  for (const co of shared.companies.values()) {
    const k = co.key;
    const raw = query.toLowerCase().trim();
    let rank = k === q ? 0 : k.startsWith(q) || co.spellings.some((s) => s.startsWith(raw)) ? 1
      : k.includes(q) || co.spellings.some((s) => s.includes(raw)) ? 2 : -1;
    if (rank >= 0) out.push({ co, rank });
  }
  return out.sort((a, b) => a.rank - b.rank || b.co.entries.length - a.co.entries.length).slice(0, limit).map((x) => x.co);
}

export function search(shared, query, { want = "any", me = null } = {}) {
  const co = findCompanies(shared, query, 1)[0];
  if (!co) return null;
  const byOwner = new Map();
  const direct = []; // your own 1st-degree connections here come first: no intro needed
  for (const e of co.entries) {
    if (e.owner === me) { direct.push({ ...e, score: score(e, want) }); continue; }
    if (!byOwner.has(e.owner)) byOwner.set(e.owner, []);
    byOwner.get(e.owner).push({ ...e, score: score(e, want) });
  }
  const batchmates = [...byOwner.entries()].map(([owner, contacts]) => {
    contacts.sort((a, b) => b.score - a.score || (b.year || 0) - (a.year || 0));
    return { owner, name: shared.owners.get(owner), contacts, best: contacts[0].score };
  }).sort((a, b) => b.best - a.best || b.contacts.length - a.contacts.length);
  direct.sort((a, b) => b.score - a.score || (b.year || 0) - (a.year || 0));
  return { key: co.key, company: co.name, direct, batchmates, people: batchmates.reduce((s, b) => s + b.contacts.length, 0) };
}

// How many of my target companies can the batch reach?
export function coverage(shared, targets, me = null) {
  const rows = [];
  const seen = new Set();
  for (const t of targets.map((s) => s.trim()).filter(Boolean)) {
    const key = companyKey(t);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const co = shared.companies.get(key);
    const entries = co ? co.entries.filter((e) => e.owner !== me) : [];
    const direct = co ? co.entries.filter((e) => e.owner === me).length : 0;
    rows.push({ target: t, key, company: co ? co.name : t, direct, people: entries.length, batchmates: new Set(entries.map((e) => e.owner)).size });
  }
  rows.sort((a, b) => b.direct - a.direct || b.people - a.people || a.company.localeCompare(b.company));
  return { rows, reachable: rows.filter((r) => r.people > 0 || r.direct > 0).length, direct: rows.filter((r) => r.direct > 0).length, total: rows.length };
}

export function topCompanies(shared, n = 10) {
  return [...shared.companies.values()].sort((a, b) => b.entries.length - a.entries.length).slice(0, n)
    .map((c) => ({ company: c.name, key: c.key, people: c.entries.length, batchmates: c.batchmates }));
}
