// Two ways in, one shape out: { first, last, url, email, company, position, connectedOn }.
//  1. LinkedIn's own Connections.csv export (default; see csv.js).
//  2. Optional one-click sync through Unipile, with the student's consent. Unipile's
//     GET /api/v1/users/relations returns UserRelation items with a headline, not separate
//     company/position fields, so we parse the headline.
// The live call needs an API key and runs server-side; this module is tested against the
// documented response shape, not a live account.

// "Product Manager at Stripe" | "SWE @ Google" | "Analyst, Goldman Sachs" | "Founder | Lumora AI"
export function parseHeadline(headline = "") {
  const h = String(headline).replace(/\s+/g, " ").trim();
  if (!h) return { position: "", company: "" };
  const first = h.split(/\s[|·•]\s|\s\/\s/)[0].trim(); // keep the first claim of multi-part headlines
  let m = first.match(/^(.*?)\s+(?:at|@)\s+(.+)$/i) || first.match(/^(.*?)\s*@\s*(.+)$/);
  if (m) return { position: m[1].trim(), company: m[2].replace(/[.,;]+$/, "").trim() };
  m = first.match(/^(.*?),\s+(.+)$/);
  if (m && /^[A-Z0-9]/.test(m[2])) return { position: m[1].trim(), company: m[2].trim() };
  return { position: first, company: "" }; // "Student", "Open to work"
}

const isoDay = (ms) => { const d = new Date(ms); return isNaN(d) ? null : d.toISOString().slice(0, 10); };

export function fromUnipileRelations(items) {
  return (items || []).filter((r) => r && (r.object === "UserRelation" || r.first_name)).map((r) => {
    const { position, company } = parseHeadline(r.headline);
    return { first: r.first_name || "", last: r.last_name || "", url: r.public_profile_url || "", email: "",
      company, position, connectedOn: typeof r.created_at === "number" ? isoDay(r.created_at) : null };
  });
}

// Server-side: page through every relation. `fetchFn` is injected so this can be tested without a network.
export async function fetchAllRelations({ dsn, apiKey, accountId, fetchFn = fetch, limit = 100, maxPages = 200 }) {
  const items = [];
  let cursor = null;
  for (let page = 0; page < maxPages; page++) {
    const url = new URL("/api/v1/users/relations", dsn);
    url.searchParams.set("account_id", accountId);
    url.searchParams.set("limit", String(limit));
    if (cursor) url.searchParams.set("cursor", cursor);
    const res = await fetchFn(url.toString(), { headers: { "X-API-KEY": apiKey, accept: "application/json" } });
    if (!res.ok) throw new Error(`Unipile relations request failed: ${res.status}`);
    const body = await res.json();
    items.push(...(body.items || []));
    cursor = body.cursor;
    if (!cursor || !(body.items || []).length) break;
  }
  return fromUnipileRelations(items);
}
