// SAMPLE job postings (invented), in the JSON shapes of three public job-board feeds,
// so the app exercises the same adapters a real deployment would use. URLs point to example.com.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const U = (co, t) => `https://example.com/jobs/${co}/${t.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
const T = (y, m, d) => Date.UTC(y, m - 1, d);
const gh = (co, jobs) => ({ source: "greenhouse", company: co, payload: { jobs: jobs.map(([title, loc, y, m, d], i) => ({ id: 1000 + i, title, absolute_url: U(co, title), location: { name: loc }, updated_at: new Date(T(y, m, d)).toISOString() })) } });
const lv = (co, jobs) => ({ source: "lever", company: co, payload: jobs.map(([title, loc, y, m, d], i) => ({ id: `lv-${i}`, text: title, hostedUrl: U(co, title), categories: { location: loc, commitment: /intern/i.test(title) ? "Internship" : "Full-time" }, createdAt: T(y, m, d) })) });
const ab = (co, jobs) => ({ source: "ashby", company: co, payload: { jobs: jobs.map(([title, loc, y, m, d]) => ({ title, location: loc, jobUrl: U(co, title), publishedAt: new Date(T(y, m, d)).toISOString() })) } });

const feeds = [
  gh("Stripe", [["Software Engineering Intern, Summer 2027", "New York", 2026, 11, 20], ["Product Management Intern, Summer 2027", "San Francisco", 2026, 11, 28], ["Strategy & Operations Intern", "Dublin", 2026, 12, 2]]),
  gh("Meta", [["Data Science Intern, Summer 2027", "New York", 2026, 11, 18], ["Product Design Intern", "Menlo Park", 2026, 11, 30], ["Software Engineer Intern, Infrastructure", "London", 2026, 12, 4]]),
  lv("Google", [["Associate Product Manager Intern", "Mountain View", 2026, 11, 14], ["Software Engineering Intern, BS", "New York", 2026, 11, 25], ["Business Analyst Intern, Cloud", "Singapore", 2026, 12, 1]]),
  lv("McKinsey & Company", [["Summer Business Analyst", "New York", 2026, 10, 30], ["Summer Business Analyst", "Dubai", 2026, 11, 9]]),
  ab("Revolut", [["Graduate Product Owner Intern", "London", 2026, 11, 22], ["Business Development Intern", "Singapore", 2026, 12, 3]]),
  ab("OpenAI", [["Research Engineer Intern", "San Francisco", 2026, 11, 26], ["Go-to-Market Intern", "New York", 2026, 12, 5]]),
  gh("Goldman Sachs", [["Investment Banking Summer Analyst", "New York", 2026, 10, 25], ["Global Markets Summer Analyst", "London", 2026, 11, 3]]),
  gh("J.P. Morgan", [["Investment Banking Summer Analyst", "New York", 2026, 11, 1], ["Software Engineer Program Intern", "Glasgow", 2026, 11, 12]]),
  lv("Grab", [["Product Manager Intern", "Singapore", 2026, 11, 19], ["Data Analyst Intern", "Kuala Lumpur", 2026, 12, 6]]),
  ab("Canva", [["Product Marketing Intern", "Sydney", 2026, 11, 21]]),
  gh("Spotify", [["Data Science Intern", "Stockholm", 2026, 11, 16], ["Software Engineer Intern", "New York", 2026, 12, 2]]),
  lv("Deloitte", [["Consulting Summer Scholar", "Chicago", 2026, 10, 28], ["Strategy Analyst Intern", "Dubai", 2026, 11, 29]]),
  gh("Unilever", [["Future Leaders Internship, Marketing", "London", 2026, 11, 7]]),
  ab("Anthropic", [["Software Engineer, New Grad", "San Francisco", 2026, 12, 1]]),
  gh("Jane Street", [["Quantitative Trading Intern", "New York", 2026, 11, 2]]),
  lv("Datadog", [["Software Engineering Intern", "New York", 2026, 11, 11]]),
  ab("Ramp", [["Strategy & Operations Intern", "New York", 2026, 11, 24]]),
];
fs.writeFileSync(path.join(root, "samples", "jobs.json"), JSON.stringify({ sample: true, note: "Invented postings in Greenhouse, Lever and Ashby JSON shapes. URLs are example.com.", feeds }, null, 1));
console.log(`wrote ${feeds.length} feeds, ${feeds.reduce((s, f) => s + (Array.isArray(f.payload) ? f.payload.length : f.payload.jobs.length), 0)} postings`);
