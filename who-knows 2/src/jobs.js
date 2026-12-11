// Job openings, ranked by how warm your path in is.
// Most companies publish their openings through a public job-board feed (Greenhouse, Lever, Ashby).
// These adapters turn each feed's JSON into one shape. The demo uses sample postings in those formats.

import { companyKey } from "./company.js";
import { classifyRole, score } from "./network.js";

const day = (v) => { if (v == null) return null; const d = new Date(v); return isNaN(d) ? null : d.toISOString().slice(0, 10); };

// boards-api.greenhouse.io/v1/boards/{board}/jobs  ->  { jobs: [{ id, title, absolute_url, location: { name }, updated_at }] }
export const fromGreenhouse = (json, company) => (json?.jobs || []).map((j) => ({
  company, title: j.title, location: j.location?.name || "", url: j.absolute_url, posted: day(j.updated_at), source: "Greenhouse" }));
// api.lever.co/v0/postings/{company}?mode=json  ->  [{ id, text, hostedUrl, categories: { location, team, commitment }, createdAt }]
export const fromLever = (json, company) => (Array.isArray(json) ? json : []).map((j) => ({
  company, title: j.text, location: j.categories?.location || "", url: j.hostedUrl, posted: day(j.createdAt), source: "Lever" }));
// api.ashbyhq.com/posting-api/job-board/{org}  ->  { jobs: [{ title, location, jobUrl, publishedAt }] }
export const fromAshby = (json, company) => (json?.jobs || []).map((j) => ({
  company, title: j.title, location: j.location || "", url: j.jobUrl, posted: day(j.publishedAt), source: "Ashby" }));

const ADAPTERS = { greenhouse: fromGreenhouse, lever: fromLever, ashby: fromAshby };
export function loadFeeds(feeds) {
  return feeds.flatMap((f) => (ADAPTERS[f.source] ? ADAPTERS[f.source](f.payload, f.company) : []));
}

export const isInternship = (title) => /\bintern(ship)?\b|summer analyst|summer associate|co-?op\b/i.test(title);

// For each opening: who you know there directly, which batchmates can intro you, and the best person to reach.
export function warmJobs(shared, vaults, jobs, { me, want = "any", internshipsOnly = false } = {}) {
  const out = [];
  for (const job of jobs) {
    if (internshipsOnly && !isInternship(job.title)) continue;
    const co = shared.companies.get(companyKey(job.company));
    if (!co) continue;
    const jobFn = classifyRole(job.title).fn;
    const wantFn = want === "any" ? jobFn : want;
    const rank = (e) => score(e, wantFn) + (e.fn === jobFn ? 1 : 0);
    const direct = co.entries.filter((e) => e.owner === me).map((e) => ({ ...e, score: rank(e) + 2 })) // your own 1st-degree contact beats any intro
      .sort((a, b) => b.score - a.score);
    const viaBatch = co.entries.filter((e) => e.owner !== me).map((e) => ({ ...e, score: rank(e) })).sort((a, b) => b.score - a.score);
    if (!direct.length && !viaBatch.length) continue;
    const best = direct[0] || viaBatch[0];
    out.push({ job, companyName: co.name, key: co.key, direct, viaBatch, batchmates: new Set(viaBatch.map((e) => e.owner)).size,
      best, warmth: (direct.length ? 10 : 0) + Math.min(5, viaBatch.length) + best.score });
  }
  return out.sort((a, b) => b.warmth - a.warmth || a.job.title.localeCompare(b.job.title));
}

// Openings anywhere, so we can say "N of M openings have a warm path"
export function jobCoverage(shared, jobs) {
  const warm = jobs.filter((j) => shared.companies.has(companyKey(j.company))).length;
  return { warm, total: jobs.length };
}
