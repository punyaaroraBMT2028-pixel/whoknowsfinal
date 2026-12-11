import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseConnections } from "../src/csv.js";
import { buildNetwork, search, coverage } from "../src/network.js";
import { parseHeadline, fromUnipileRelations, fetchAllRelations } from "../src/sources.js";
import { loadFeeds, warmJobs, isInternship, jobCoverage, fromGreenhouse, fromLever, fromAshby } from "../src/jobs.js";
import { draft, tie } from "../src/outreach.js";

const cohort = JSON.parse(fs.readFileSync(new URL("../samples/cohort.json", import.meta.url), "utf8"));
const students = cohort.students.map((s) => ({ id: s.id, name: s.name, connections: parseConnections(s.csv).connections }));
const { shared, vaults } = buildNetwork(students);
const ME = "s094";
const feeds = JSON.parse(fs.readFileSync(new URL("../samples/jobs.json", import.meta.url), "utf8")).feeds;

// ---- first-degree first
test("your own 1st-degree connections come back separately, ahead of any intro", () => {
  const r = search(shared, "Meta", { me: ME });
  assert.ok(r.direct.length >= 1);
  assert.ok(r.direct.every((e) => e.owner === ME));
  assert.ok(r.batchmates.every((b) => b.owner !== ME));
  const c = coverage(shared, ["Meta", "Jane Street"], ME);
  assert.equal(c.rows[0].company, "Meta");
  assert.ok(c.rows[0].direct >= 1);
  assert.equal(c.direct, 1);
});

// ---- Unipile adapter
test("headlines become position + company", () => {
  assert.deepEqual(parseHeadline("Product Manager at Stripe"), { position: "Product Manager", company: "Stripe" });
  assert.deepEqual(parseHeadline("SWE @ Google | ex-Meta"), { position: "SWE", company: "Google" });
  assert.deepEqual(parseHeadline("Investment Banking Analyst, Goldman Sachs"), { position: "Investment Banking Analyst", company: "Goldman Sachs" });
  assert.deepEqual(parseHeadline("Student"), { position: "Student", company: "" });
  assert.deepEqual(parseHeadline(""), { position: "", company: "" });
});

const relation = (i, headline) => ({ object: "UserRelation", first_name: `A${i}`, last_name: "B", headline, public_identifier: `a${i}`,
  public_profile_url: `https://www.linkedin.com/in/a${i}`, created_at: Date.UTC(2024, 2, 5), member_id: `m${i}`, member_urn: "u", connection_urn: "c" });

test("Unipile relations map to the same shape as the CSV export", () => {
  const [c] = fromUnipileRelations([relation(1, "Engineering Manager at Meta")]);
  assert.deepEqual(c, { first: "A1", last: "B", url: "https://www.linkedin.com/in/a1", email: "", company: "Meta", position: "Engineering Manager", connectedOn: "2024-03-05" });
});

test("Unipile sync pages through every cursor with the API key header (mocked, no network)", async () => {
  const pages = [{ object: "UserRelationsList", items: [relation(1, "PM at Stripe"), relation(2, "Recruiter at Google")], cursor: "p2" },
                 { object: "UserRelationsList", items: [relation(3, "Student")], cursor: null }];
  const calls = [];
  const fetchFn = async (url, opts) => { calls.push({ url, key: opts.headers["X-API-KEY"] }); return { ok: true, json: async () => pages[calls.length - 1] }; };
  const out = await fetchAllRelations({ dsn: "https://api1.unipile.com:13111", apiKey: "k", accountId: "acc", fetchFn });
  assert.equal(out.length, 3);
  assert.equal(calls.length, 2);
  assert.ok(calls[0].url.includes("/api/v1/users/relations") && calls[0].url.includes("account_id=acc"));
  assert.ok(calls[1].url.includes("cursor=p2"));
  assert.ok(calls.every((c) => c.key === "k"));
  await assert.rejects(fetchAllRelations({ dsn: "https://x.test", apiKey: "k", accountId: "a", fetchFn: async () => ({ ok: false, status: 401 }) }), /401/);
});

// ---- jobs
test("the three feed formats load into one shape", () => {
  const jobs = loadFeeds(feeds);
  assert.equal(jobs.length, 31);
  for (const j of jobs) { assert.ok(j.company && j.title && j.url && j.posted, JSON.stringify(j)); }
  assert.equal(fromGreenhouse({ jobs: [{ title: "X", absolute_url: "u", location: { name: "NY" }, updated_at: "2026-11-01T00:00:00Z" }] }, "C")[0].location, "NY");
  assert.equal(fromLever([{ text: "Y", hostedUrl: "u", categories: { location: "SF" }, createdAt: Date.UTC(2026, 10, 2) }], "C")[0].posted, "2026-11-02");
  assert.equal(fromAshby({ jobs: [{ title: "Z", location: "LDN", jobUrl: "u", publishedAt: "2026-11-03T00:00:00Z" }] }, "C")[0].title, "Z");
});

test("openings are ranked by how warm the path is; your direct contacts win", () => {
  const jobs = loadFeeds(feeds);
  const ranked = warmJobs(shared, vaults, jobs, { me: ME });
  assert.ok(ranked.length < jobs.length); // some companies have no path (Jane Street, Datadog)
  assert.ok(!ranked.some((r) => /jane street|datadog/i.test(r.job.company)));
  const firstDirect = ranked.findIndex((r) => r.direct.length);
  const firstIndirect = ranked.findIndex((r) => !r.direct.length);
  assert.ok(firstDirect >= 0 && firstDirect < firstIndirect);
  for (let i = 1; i < ranked.length; i++) assert.ok(ranked[i - 1].warmth >= ranked[i].warmth);
  const cov = jobCoverage(shared, jobs);
  assert.ok(cov.warm > 0 && cov.warm < cov.total);
});

test("internship filter", () => {
  assert.ok(isInternship("Software Engineering Intern, Summer 2027"));
  assert.ok(isInternship("Investment Banking Summer Analyst"));
  assert.ok(!isInternship("Software Engineer, New Grad"));
  const only = warmJobs(shared, vaults, loadFeeds(feeds), { me: ME, internshipsOnly: true });
  assert.ok(only.every((r) => isInternship(r.job.title)));
});

// ---- outreach
const C = { first: "Olu", last: "Rao", position: "Product Manager", fn: "product", level: "lead", year: 2022, company: "Stripe" };
const JOB = { title: "Product Management Intern, Summer 2027", location: "New York" };

test("drafts change with the relationship and the opening", () => {
  assert.equal(tie(2026).label, "recent");
  assert.equal(tie(2024).label, "established");
  assert.equal(tie(2020).label, "long-standing");
  const direct = draft("direct", { me: "Yara Saleh", contact: C, job: JOB });
  assert.match(direct, /^Hi Olu,/);
  assert.match(direct, /since we connected back in 2022/);
  assert.match(direct, /Product Management Intern, Summer 2027 opening at Stripe \(New York\)/);
  assert.match(direct, /referring me/); // a manager can refer
  const recruiter = draft("direct", { me: "Yara Saleh", contact: { ...C, fn: "recruiting", level: "early", position: "Technical Recruiter", year: 2026 } });
  assert.match(recruiter, /how internship hiring works at Stripe/);
  assert.match(recruiter, /Great to have connected recently/);
  const ask = draft("ask", { me: "Yara Saleh", mate: "Dina Sato", contact: C, job: JOB });
  assert.match(ask, /^Hey Dina!/);
  assert.match(ask, /connected with a Product Manager there since 2022/);
  assert.doesNotMatch(ask, /Olu/); // the requester doesn't know the name yet
  const intro = draft("intro", { me: "Yara Saleh", mate: "Dina Sato", contact: C, job: JOB });
  assert.match(intro, /introduce Yara Saleh/);
  assert.match(intro, /Thanks,\nDina$/);
});
