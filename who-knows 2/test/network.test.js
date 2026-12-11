import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseConnections } from "../src/csv.js";
import { buildNetwork, search, coverage, classifyRole, findCompanies, topCompanies } from "../src/network.js";
import { requestIntro, decide, reveal } from "../src/intros.js";

const cohort = JSON.parse(fs.readFileSync(new URL("../samples/cohort.json", import.meta.url), "utf8"));
const students = cohort.students.map((s) => ({ id: s.id, name: s.name, connections: parseConnections(s.csv).connections }));
const { shared, vaults } = buildNetwork(students);
const ME = "s094";
const allNames = new Set(students.flatMap((s) => s.connections.flatMap((c) => [c.first + " " + c.last, c.url]).filter((x) => x.trim())));

test("the shared index holds no contact names, URLs or emails", () => {
  const blob = JSON.stringify([...shared.companies.values()]);
  for (const st of students.slice(0, 20)) for (const c of st.connections.slice(0, 30)) {
    if (c.url) assert.ok(!blob.includes(c.url), c.url);
    if (c.email) assert.ok(!blob.includes(c.email), c.email);
    assert.ok(!blob.includes(`"${c.first} ${c.last}"`));
  }
  for (const co of shared.companies.values()) for (const e of co.entries)
    assert.deepEqual(Object.keys(e).sort(), ["cid", "fn", "level", "owner", "position", "year"]);
  for (const co of shared.companies.values()) assert.deepEqual(Object.keys(co).sort(), ["batchmates", "entries", "key", "name", "spellings"]);
});

test("every connection is counted once, and its vault entry belongs to its owner", () => {
  assert.equal(shared.connections, students.reduce((s, st) => s + st.connections.length, 0));
  for (const co of shared.companies.values()) for (const e of co.entries) assert.ok(vaults.get(e.owner).has(e.cid));
});

test("search counts match a brute-force count over the raw files", () => {
  for (const q of ["Stripe", "Google", "Meta", "J.P. Morgan", "McKinsey"]) {
    const r = search(shared, q, { me: ME });
    const key = r.key;
    let people = 0; const owners = new Set();
    for (const st of students) if (st.id !== ME) for (const c of st.connections)
      if (c.company && findCompanies(shared, c.company, 1)[0]?.key === key) { people++; owners.add(st.id); }
    assert.equal(r.people, people, q);
    assert.equal(r.batchmates.length, owners.size, q);
  }
});

test("search finds the employer by any of its names, and never lists your own contacts", () => {
  assert.equal(search(shared, "facebook").company, "Meta");
  assert.equal(search(shared, "stripe inc").key, "stripe");
  assert.equal(search(shared, "faceb").company, "Meta"); // partial old name
  const r = search(shared, "Google", { me: ME });
  assert.ok(r.batchmates.every((b) => b.owner !== ME));
  assert.equal(search(shared, "zzzz-no-such-company"), null);
});

test("recruiters and people in the role you want rank first", () => {
  assert.deepEqual(classifyRole("Technical Recruiter"), { fn: "recruiting", level: "early" });
  assert.deepEqual(classifyRole("Senior Software Engineer"), { fn: "engineering", level: "senior" });
  assert.equal(classifyRole("Investment Banking Analyst").fn, "finance");
  assert.equal(classifyRole("Engagement Manager").fn, "consulting");
  assert.equal(classifyRole("Data Scientist").fn, "data");
  assert.equal(classifyRole("Research Engineer").fn, "engineering");
  const r = search(shared, "Google", { want: "product", me: ME });
  const tops = r.batchmates.map((b) => b.contacts[0]);
  assert.ok(["recruiting", "product"].includes(tops[0].fn));
  for (let i = 1; i < r.batchmates.length; i++) assert.ok(r.batchmates[i - 1].best >= r.batchmates[i].best);
});

test("target list coverage", () => {
  const targets = fs.readFileSync(new URL("../samples/targets.txt", import.meta.url), "utf8").split("\n");
  const c = coverage(shared, targets, ME);
  assert.equal(c.total, 80);
  assert.ok(c.reachable > 40 && c.reachable < 80);
  assert.ok(c.rows.find((r) => r.company === "Jane Street").people === 0); // nobody knows anyone there
  assert.equal(coverage(shared, ["Stripe", "stripe, inc.", "STRIPE"]).total, 1); // duplicates collapse
});

test("your school is not a company result", () => {
  assert.ok(!topCompanies(shared, 50).some((c) => /tetr/i.test(c.company)));
});

test("a name is revealed only to the requester, only after the batchmate approves", () => {
  const r = search(shared, "Stripe", { me: ME });
  const b = r.batchmates[0], c = b.contacts[0];
  const reqs = [];
  const req = requestIntro(reqs, { from: ME, to: b.owner, cid: c.cid, companyKey: r.key, company: r.company, position: c.position, message: "hi" });
  assert.equal(reveal(vaults, reqs, req.id, ME), null);                      // pending: hidden
  assert.throws(() => decide(reqs, req.id, ME, true), /Only the batchmate/);  // requester can't approve
  assert.equal(requestIntro(reqs, { from: ME, to: b.owner, cid: c.cid, companyKey: r.key, company: r.company, position: c.position }), req); // no duplicates
  decide(reqs, req.id, b.owner, true);
  const shown = reveal(vaults, reqs, req.id, ME);
  assert.ok(shown && shown.first && allNames.has(`${shown.first} ${shown.last}`));
  assert.equal(reveal(vaults, reqs, req.id, "s001"), null);                  // a third student still sees nothing
});

test("declined requests stay hidden", () => {
  const r = search(shared, "Google", { me: ME });
  const b = r.batchmates[1], c = b.contacts[0];
  const reqs = [];
  const req = requestIntro(reqs, { from: ME, to: b.owner, cid: c.cid, companyKey: r.key, company: r.company, position: c.position });
  decide(reqs, req.id, b.owner, false);
  assert.equal(reveal(vaults, reqs, req.id, ME), null);
  assert.throws(() => requestIntro(reqs, { from: ME, to: "s001", cid: c.cid, companyKey: r.key }), /doesn't belong/);
});
