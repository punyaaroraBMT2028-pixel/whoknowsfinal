import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseConnections, parseCSV, parseDate } from "../src/csv.js";

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

test("reads LinkedIn's export: notes before the header, BOM, quotes, commas and newlines inside fields", () => {
  const { connections, skipped } = parseConnections(read("./fixtures/edge-Connections.csv"));
  assert.equal(connections.length, 4);
  assert.equal(skipped, 1); // the row with no name
  assert.deepEqual(connections[0], { first: "Ada", last: "Quote", url: "https://www.linkedin.com/in/example-ada", email: "",
    company: "Stripe, Inc.", position: 'Engineer, Payments "Core"', connectedOn: "2025-01-03" });
  assert.equal(connections[1].position, "Associate\nConsultant");
  assert.equal(connections[2].company, "");
  assert.equal(connections[3].connectedOn, "2026-06-01");
});

test("Windows line endings", () => {
  const { connections } = parseConnections(read("./fixtures/crlf-Connections.csv"));
  assert.equal(connections.length, 1);
  assert.equal(connections[0].connectedOn, "2026-02-02");
});

test("rejects files that aren't a connections export", () => {
  assert.throws(() => parseConnections("name,score\nA,1\n"), /Connections\.csv/);
});

test("dates", () => {
  assert.equal(parseDate("24 Jun 2022"), "2022-06-24");
  assert.equal(parseDate("2026-12-11"), "2026-12-11");
  assert.equal(parseDate("3/4/25"), "2025-03-04");
  assert.equal(parseDate("someday"), null);
});

test("every one of the 117 synthetic exports parses, with nothing skipped", () => {
  const dir = new URL("../samples/cohort/", import.meta.url);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".csv"));
  assert.equal(files.length, 117);
  let total = 0;
  for (const f of files) {
    const text = fs.readFileSync(new URL(f, dir), "utf8");
    const { connections, skipped } = parseConnections(text);
    assert.equal(skipped, 0, f);
    assert.equal(connections.length, parseCSV(text).length - 4, f); // 2 note lines + blank + header
    total += connections.length;
  }
  assert.ok(total > 20000);
});
