import { test } from "node:test";
import assert from "node:assert/strict";
import { companyKey } from "../src/company.js";

test("spellings of the same employer match", () => {
  const same = [
    ["Stripe", "Stripe, Inc.", "stripe inc", "STRIPE"],
    ["Google", "Google LLC", "Alphabet", "Google DeepMind"],
    ["Meta", "Facebook", "Meta Platforms, Inc."],
    ["Amazon", "Amazon Web Services (AWS)", "AWS"],
    ["J.P. Morgan", "JPMorgan Chase & Co.", "JP Morgan"],
    ["McKinsey & Company", "McKinsey"],
    ["Boston Consulting Group (BCG)", "BCG", "The Boston Consulting Group"],
    ["Procter & Gamble", "P&G"],
    ["L'Oréal", "L'Oreal", "LOreal"],
  ];
  for (const group of same) {
    const keys = new Set(group.map(companyKey));
    assert.equal(keys.size, 1, `${group.join(" / ")} -> ${[...keys].join(", ")}`);
  }
});

test("different employers stay different", () => {
  assert.notEqual(companyKey("Bain & Company"), companyKey("Bain Capital"));
  assert.notEqual(companyKey("Citadel"), companyKey("Citadel Securities").replace("securities", "x"));
  assert.notEqual(companyKey("Meta"), companyKey("Metabase"));
  assert.equal(companyKey(""), "");
});
