// Reads LinkedIn's "Connections.csv" export (Settings > Data privacy > Get a copy of your data > Connections).
// The file starts with a few lines of notes, then a header row:
//   First Name,Last Name,URL,Email Address,Company,Position,Connected On
// Fields can be quoted and contain commas or newlines. Runs entirely in the browser.

const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

// RFC 4180-style CSV: returns an array of rows (arrays of strings)
export function parseCSV(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; }
      else field += ch;
    } else if (ch === '"' && field === "") quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += ch;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

// "24 Jun 2022" -> "2022-06-24"; also accepts ISO and US formats
export function parseDate(s) {
  if (!s) return null;
  let m = s.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})$/);
  if (m && MONTHS[m[2].toLowerCase()] !== undefined) return iso(+m[3], MONTHS[m[2].toLowerCase()], +m[1]);
  m = s.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return iso(+m[1], +m[2] - 1, +m[3]);
  m = s.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (m) return iso(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[1] - 1, +m[2]);
  return null;
}
const iso = (y, mo, d) => `${y}-${String(mo + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

const COLS = { first: "first name", last: "last name", url: "url", email: "email address", company: "company", position: "position", connectedOn: "connected on" };

export function parseConnections(text) {
  const rows = parseCSV(String(text).replace(/^﻿/, ""));
  const headerAt = rows.findIndex((r) => r.some((c) => c.trim().toLowerCase() === "first name") && r.some((c) => c.trim().toLowerCase() === "company"));
  if (headerAt < 0) throw new Error("This doesn't look like a LinkedIn Connections.csv: no 'First Name' / 'Company' header found.");
  const header = rows[headerAt].map((c) => c.trim().toLowerCase());
  const idx = Object.fromEntries(Object.entries(COLS).map(([k, name]) => [k, header.indexOf(name)]));
  const out = [];
  let skipped = 0;
  for (const r of rows.slice(headerAt + 1)) {
    if (r.length === 1 && r[0].trim() === "") continue; // blank line
    const get = (k) => (idx[k] >= 0 ? (r[idx[k]] || "").trim() : "");
    const c = { first: get("first"), last: get("last"), url: get("url"), email: get("email"), company: get("company"),
      position: get("position"), connectedOn: parseDate(get("connectedOn")) };
    if (!c.first && !c.last) { skipped++; continue; }
    out.push(c);
  }
  return { connections: out, skipped };
}
