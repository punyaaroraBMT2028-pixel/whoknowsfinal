import { parseConnections } from "./csv.js";
import { companyKey } from "./company.js";
import { buildNetwork, search, coverage, findCompanies, classifyRole, FUNCTIONS } from "./network.js";
import { requestIntro, decide, reveal } from "./intros.js";
import { loadFeeds, warmJobs, jobCoverage } from "./jobs.js";
import { draft } from "./outreach.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KEY = "whoknows-v1";
const PERSONA = "s094"; // a typical student in the sample cohort (173 connections)
const CHIPS = ["Stripe", "Google", "McKinsey", "Goldman Sachs", "OpenAI", "Revolut"];

let students = [], net = null, sample = null, jobs = [], entryByCid = new Map();
let st = { viewer: PERSONA, want: "any", query: "Stripe", requests: [], targets: "", mine: null, showAll: false, job: null, internOnly: true };
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

const first = (name) => (name || "").split(" ")[0];
const nameOf = (id) => (id === "me" ? "You" : net.shared.owners.get(id) || id);
const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const avatar = (id) => { const n = nameOf(id); const ini = n.split(" ").map((w) => w[0]).join("").slice(0, 2);
  return `<span class="av" style="background:hsl(${hue(n)} 45% 40%)">${esc(ini)}</span>`; };
const lockSvg = `<svg class="lock" viewBox="0 0 24 24" aria-label="Name hidden"><rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const okSvg = `<svg class="lock" viewBox="0 0 24 24" aria-label="Revealed" style="color:var(--teal)"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 12l3 3 5-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const FN_LABEL = { recruiting: "Recruiting", engineering: "Engineering", product: "Product", data: "Data", design: "Design", research: "Research",
  finance: "Finance", consulting: "Consulting", marketing: "Marketing", sales: "Sales", operations: "Strategy & ops", investing: "Investing",
  founder: "Leadership", media: "Media", student: "Student", other: "Other" };

async function boot() {
  sample = await fetch("samples/cohort.json").then((r) => r.json());
  if (!st.targets) st.targets = await fetch("samples/targets.txt").then((r) => r.text());
  students = sample.students.map((s) => ({ id: s.id, name: s.name, connections: parseConnections(s.csv).connections }));
  if (st.mine) students.push({ id: "me", name: "You", connections: st.mine });
  rebuild();
  jobs = loadFeeds((await fetch("samples/jobs.json").then((r) => r.json())).feeds);
  if (st.viewer !== "me" && !net.shared.owners.has(st.viewer)) st.viewer = PERSONA;
  $("want").innerHTML = Object.entries(FUNCTIONS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  $("chips").innerHTML = CHIPS.map((c) => `<button data-q="${esc(c)}">${esc(c)}</button>`).join("");
  $("targets").value = st.targets;
  $("q").value = st.query || "";
  render();
}

function rebuild() {
  net = buildNetwork(students);
  entryByCid = new Map();
  for (const co of net.shared.companies.values()) for (const e of co.entries) entryByCid.set(e.cid, { ...e, company: co.name });
}
// everything we know about a contact, for writing to or about them
const contactFor = (cid, withName) => {
  const e = entryByCid.get(cid); if (!e) return null;
  const v = withName ? net.vaults.get(e.owner)?.get(cid) : null;
  return { ...e, first: v?.first || "", last: v?.last || "" };
};
const myName = () => (st.viewer === "me" ? "You" : nameOf(st.viewer));

function render() {
  const s = net.shared;
  $("stats").innerHTML = `<b>${s.students - (st.mine ? 1 : 0)}</b> batchmates${st.mine ? " + you" : ""} · <b>${s.connections.toLocaleString()}</b> connections · <b>${s.companies.size.toLocaleString()}</b> companies`;
  $("want").value = st.want;
  viewerSelect(); results(); cov(); reqs(); jobsPanel();
}

function viewerSelect() {
  const me = st.mine ? "me" : PERSONA;
  const incoming = new Map();
  for (const r of st.requests) if (r.status === "pending") incoming.set(r.to, (incoming.get(r.to) || 0) + 1);
  const ids = [me, ...[...new Set(st.requests.map((r) => r.to))].filter((x) => x !== me)];
  if (!ids.includes(st.viewer)) ids.push(st.viewer);
  $("viewer").innerHTML = ids.map((id) => `<option value="${id}"${id === st.viewer ? " selected" : ""}>${esc(id === me ? `${nameOf(id)} (you)` : `${nameOf(id)}${incoming.get(id) ? ` · ${incoming.get(id)} request${incoming.get(id) > 1 ? "s" : ""}` : ""}`)}</option>`).join("");
}

function results() {
  const q = st.query?.trim();
  if (!q) { $("rh").textContent = "Search a company to start"; $("rsub").textContent = ""; $("cards").innerHTML = ""; return; }
  const jobHere = st.job && companyKey(st.job.company) === findCompanies(net.shared, q, 1)[0]?.key ? st.job : null;
  // working on a specific opening? rank people in that opening's function first
  const want = st.want !== "any" ? st.want : jobHere ? classifyRole(jobHere.title).fn : "any";
  const r = search(net.shared, q, { want, me: st.viewer });
  $("forjob").innerHTML = st.job && r && companyKey(st.job.company) === r.key
    ? `<div class="forjob">Finding a way in for <b>${esc(st.job.title)}</b> <button id="bNoJob">Clear</button></div>` : "";
  if ($("bNoJob")) $("bNoJob").onclick = () => { st.job = null; save(); results(); };
  const job = st.job && r && companyKey(st.job.company) === r.key ? st.job : null;
  $("direct").innerHTML = r && r.direct.length ? `<div class="direct"><h3>You know ${r.direct.length} ${r.direct.length > 1 ? "people" : "person"} here yourself</h3>
    <p class="sub" style="margin:0 0 4px">Your own connections: no intro needed. Start here.</p>` + r.direct.slice(0, 4).map((c) => {
      const v = net.vaults.get(st.viewer)?.get(c.cid);
      return `<div class="ct">${okSvg}<div><span class="who">${esc(v ? `${v.first} ${v.last}` : "")}</span><span class="role">${esc(c.position)}</span>${c.fn === "recruiting" ? '<span class="pill">Hiring</span>' : ""}<span class="meta">${esc(FN_LABEL[c.fn] || "Other")}${c.year ? ` · you connected in ${c.year}` : ""}</span></div><button class="solid" data-msg="${esc(c.cid)}">Write to ${esc(v ? v.first : "them")}</button></div>`;
    }).join("") + `</div>` : "";
  if (!r || !r.batchmates.length) {
    $("rh").innerHTML = `Nobody in your batch knows anyone at <em>${esc(r ? r.company : q)}</em> yet`;
    $("rsub").textContent = "That changes every time a batchmate adds their export.";
    $("cards").innerHTML = ""; return;
  }
  const n = r.batchmates.length;
  $("rh").innerHTML = `${n} batchmate${n > 1 ? "s" : ""} know${n > 1 ? "" : "s"} ${r.people} ${r.people > 1 ? "people" : "person"} at <em>${esc(r.company)}</em>`;
  $("rsub").textContent = "Names stay hidden until your batchmate says yes. Recruiters and people in the role you want are listed first.";
  const shown = st.showAll ? r.batchmates : r.batchmates.slice(0, 5);
  $("cards").innerHTML = shown.map((b) => {
    const list = b.contacts.slice(0, 3).map((c) => contactRow(b, c, r)).join("");
    const more = b.contacts.length > 3 ? `<div class="more sub">+ ${b.contacts.length - 3} more at ${esc(r.company)}</div>` : "";
    return `<div class="mate"><div class="mh">${avatar(b.owner)}<div><b>${esc(b.name)}</b><br><span>knows ${b.contacts.length} ${b.contacts.length > 1 ? "people" : "person"} here</span></div></div>${list}${more}</div>`;
  }).join("") + (r.batchmates.length > 5 ? `<button class="ghost more" id="bAll">${st.showAll ? "Show fewer" : `Show all ${r.batchmates.length} batchmates`}</button>` : "");
  const all = $("bAll"); if (all) all.onclick = () => { st.showAll = !st.showAll; results(); };
}

function contactRow(b, c, r) {
  const req = st.requests.find((x) => x.from === st.viewer && x.cid === c.cid && x.status !== "declined") ||
    st.requests.find((x) => x.from === st.viewer && x.cid === c.cid);
  const shown = req && req.status === "approved" ? reveal(net.vaults, st.requests, req.id, st.viewer) : null;
  const meta = `${FN_LABEL[c.fn] || "Other"}${c.year ? ` · connected ${c.year}` : ""}`;
  let action;
  if (!req) action = `<button class="ghost" data-ask="${esc(c.cid)}">Ask ${esc(first(b.name))}</button>`;
  else if (req.status === "pending") action = `<span class="state">Asked · waiting on ${esc(first(b.name))}</span>`;
  else if (req.status === "approved") action = `<button class="solid" data-intro="${esc(req.id)}">Intro email</button>`;
  else action = `<span class="state">${esc(first(b.name))} passed</span>`;
  return `<div class="ct">${shown ? okSvg : lockSvg}<div>${shown ? `<span class="who">${esc(shown.first)} ${esc(shown.last)}</span>` : ""}<span class="role">${esc(c.position)}</span>${c.fn === "recruiting" ? '<span class="pill">Hiring</span>' : ""}<span class="meta">${esc(meta)}</span></div>${action}</div>`;
}

function cov() {
  const c = coverage(net.shared, st.targets.split("\n"), st.viewer);
  $("covnum").textContent = `${c.reachable}/${c.total}`;
  $("covtxt").textContent = c.total ? "of your target companies have someone your batch knows." : "Add the companies you're applying to.";
  $("covbar").style.width = c.total ? `${(c.reachable / c.total) * 100}%` : "0";
  $("covlist").innerHTML = c.rows.map((r) => r.people
    ? `<button class="cr" data-q="${esc(r.company)}"><span>${esc(r.company)}</span><span>${r.batchmates} mate${r.batchmates > 1 ? "s" : ""} · ${r.people}</span></button>`
    : `<div class="cr none"><span>${esc(r.target)}</span><span>nobody yet</span></div>`).join("");
}

function reqs() {
  const mine = st.requests.filter((r) => r.from === st.viewer);
  const forMe = st.requests.filter((r) => r.to === st.viewer && r.status === "pending");
  let h = "";
  if (forMe.length) h += forMe.map((r) => {
    const who = reveal(net.vaults, st.requests, r.id, st.viewer); // your own contact: you can see the name
    return `<div class="req"><b>${esc(nameOf(r.from))}</b> wants an intro to <b>${esc(who ? `${who.first} ${who.last}` : "a contact")}</b>
      <div class="meta">${esc(r.position)} at ${esc(r.company)}</div>${r.message ? `<div class="meta">“${esc(r.message.slice(0, 140))}${r.message.length > 140 ? "…" : ""}”</div>` : ""}
      <div class="row"><button class="solid" data-yes="${esc(r.id)}">Approve and draft intro</button><button class="ghost" data-no="${esc(r.id)}">Not now</button></div></div>`;
  }).join("");
  h += mine.map((r) => {
    const who = reveal(net.vaults, st.requests, r.id, st.viewer);
    const status = r.status === "approved" ? `<span class="state ok">Approved: ${esc(who.first)} ${esc(who.last)}</span>` :
      r.status === "pending" ? `<span class="state">Waiting on ${esc(first(nameOf(r.to)))}</span>` : `<span class="state">${esc(first(nameOf(r.to)))} passed</span>`;
    return `<div class="req">${esc(r.position)} at <b>${esc(r.company)}</b>, via ${esc(nameOf(r.to))}<div class="row">${status}${r.status === "approved" ? `<button class="ghost" data-intro="${esc(r.id)}">Intro email</button>` : ""}</div></div>`;
  }).join("");
  $("reqs").innerHTML = h || `<p class="empty">No requests yet. Search a company and ask a batchmate.</p>`;
}

function go(q) { st.query = q; st.showAll = false; $("q").value = q; $("sugg").hidden = true; save(); render(); }

function toast(html, actions = {}) {
  document.querySelector(".toast")?.remove();
  const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html; document.body.append(t);
  for (const [sel, fn] of Object.entries(actions)) t.querySelector(sel).onclick = () => { fn(); t.remove(); };
  setTimeout(() => t.remove(), 7000);
}

// ---- events ----
let pendingAsk = null;
document.addEventListener("click", (e) => {
  const b = e.target.closest("button, .cr"); if (!b) return;
  if (b.dataset.q) return go(b.dataset.q);
  if (b.dataset.ask) return openAsk(b.dataset.ask, b.dataset.job ? JSON.parse(b.dataset.job) : currentJob(b.dataset.ask));
  if (b.dataset.msg) return openMsg(b.dataset.msg, b.dataset.job ? JSON.parse(b.dataset.job) : currentJob(b.dataset.msg));
  if (b.dataset.paths) { st.job = JSON.parse(b.dataset.paths); return go(st.job.company); }
  if (b.dataset.yes || b.dataset.no) {
    const r = decide(st.requests, b.dataset.yes || b.dataset.no, st.viewer, !!b.dataset.yes); save(); render();
    if (b.dataset.yes) {
      showIntro(r.id, true);
      toast(`Approved. ${esc(first(nameOf(r.from)))} can now see the name.`, {});
    }
    return;
  }
  if (b.dataset.intro) return showIntro(b.dataset.intro);
});
// the opening we're working on, if the contact is at that company
function currentJob(cid) { const c = entryByCid.get(cid); return st.job && c && companyKey(st.job.company) === companyKey(c.company) ? st.job : null; }
function openAsk(cid, job) {
  const c = contactFor(cid, false); if (!c) return;
  pendingAsk = { cid, job };
  const mate = nameOf(c.owner);
  $("askWho").textContent = `${mate} knows ${/^[aeiou]/i.test(c.position) ? "an" : "a"} ${c.position} at ${c.company}. They'll see your note and decide. If they say yes, you'll see the name and they'll get an intro email to send.`;
  $("askMsg").value = draft("ask", { me: myName(), mate, contact: c, job });
  $("askDlg").showModal();
}
function openMsg(cid, job) {
  const c = contactFor(cid, true); if (!c) return;
  $("mh").textContent = `Write to ${c.first}`;
  $("msgWho").textContent = `${c.first} ${c.last}, ${c.position} at ${c.company}. You connected ${c.year ? `in ${c.year}` : "on LinkedIn"}, so this goes straight from you.`;
  $("msgTxt").value = draft("direct", { me: myName(), contact: c, job });
  $("bCopyMsg").textContent = "Copy message";
  $("msgDlg").showModal();
}
$("bCopyMsg").onclick = async () => { try { await navigator.clipboard.writeText($("msgTxt").value); $("bCopyMsg").textContent = "Copied"; } catch (e) { $("msgTxt").select(); } };
$("bSend").onclick = (e) => {
  if (!pendingAsk) return;
  const c = entryByCid.get(pendingAsk.cid);
  const r = requestIntro(st.requests, { from: st.viewer, to: c.owner, cid: pendingAsk.cid, companyKey: companyKey(c.company),
    company: c.company, position: c.position, message: $("askMsg").value.trim() });
  r.job = pendingAsk.job || null;
  save(); render();
  const mate = nameOf(r.to);
  toast(`Request sent to ${esc(first(mate))}. <button id="tSwitch">See ${esc(first(mate))}'s side</button>`, { "#tSwitch": () => { st.viewer = r.to; save(); render(); } });
};

function showIntro(id, asOwner = false) {
  const r = st.requests.find((x) => x.id === id); if (!r) return;
  const contact = reveal(net.vaults, st.requests, id, st.viewer);
  $("ih").textContent = asOwner ? "Intro drafted for you to send" : "Intro approved";
  $("introWho").textContent = asOwner
    ? `You approved ${nameOf(r.from)}'s request. Here's an intro to ${contact.first} ${contact.last} you can send.`
    : `${nameOf(r.to)} said yes. Your contact is ${contact.first} ${contact.last}, ${r.position} at ${r.company}. ${first(nameOf(r.to))} has this draft to send:`;
  const c = { ...entryByCid.get(r.cid), first: contact.first, last: contact.last };
  $("introTxt").value = draft("intro", { me: nameOf(r.from) === "You" ? "a batchmate" : nameOf(r.from), mate: nameOf(r.to), contact: c, job: r.job || null });
  $("introDlg").showModal();
}
$("bCopyIntro").onclick = async () => { try { await navigator.clipboard.writeText($("introTxt").value); $("bCopyIntro").textContent = "Copied"; } catch (e) { $("introTxt").select(); } };
$("viewer").onchange = (e) => { st.viewer = e.target.value; save(); render(); };
$("want").onchange = (e) => { st.want = e.target.value; save(); results(); };
$("targets").oninput = (e) => { st.targets = e.target.value; save(); cov(); };
$("bWhy").onclick = () => $("whyDlg").showModal();
$("internOnly").checked = st.internOnly !== false;
$("internOnly").onchange = (e) => { st.internOnly = e.target.checked; save(); jobsPanel(); };

function jobsPanel() {
  const list = warmJobs(net.shared, net.vaults, jobs, { me: st.viewer, want: st.want, internshipsOnly: st.internOnly });
  const pool = st.internOnly ? jobs.filter((j) => /\bintern(ship)?\b|summer analyst|summer associate|scholar/i.test(j.title)) : jobs;
  const cov = jobCoverage(net.shared, pool);
  $("jsub").textContent = `${cov.warm} of ${cov.total} openings are at companies where you or a batchmate knows someone. Sample postings.`;
  const fmt = (d) => d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
  const row = (w) => {
    const j = w.job, jobJson = esc(JSON.stringify({ title: j.title, company: j.company, location: j.location }));
    const path = w.direct.length
      ? `<span class="tag d">You know ${w.direct.length} here</span><div class="meta">best: ${esc(w.direct[0].position)}${w.viaBatch.length ? ` · +${w.batchmates} batchmate${w.batchmates > 1 ? "s" : ""}` : ""}</div>`
      : `<span class="tag b">${w.batchmates} batchmate${w.batchmates > 1 ? "s" : ""} can intro you</span><div class="meta">best: ${esc(w.best.position)} via ${esc(first(nameOf(w.best.owner)))}</div>`;
    const act = w.direct.length ? `<button class="solid" data-msg="${esc(w.direct[0].cid)}" data-job="${jobJson}">Write to them</button>`
      : `<button class="solid" data-ask="${esc(w.best.cid)}" data-job="${jobJson}">Ask ${esc(first(nameOf(w.best.owner)))}</button>`;
    return `<div class="job"><div><b>${esc(j.title)}</b><span class="meta">${esc(w.companyName)} · ${esc(j.location)} · posted ${esc(fmt(j.posted))}</span></div>
      <div class="path">${path}</div><div class="acts">${act}<button class="ghost" data-paths="${jobJson}">All paths</button></div></div>`;
  };
  const mine = list.filter((w) => w.direct.length), viaMates = list.filter((w) => !w.direct.length);
  $("jobs").innerHTML = (mine.length ? `<h3 class="jg">You can write to someone yourself</h3>${mine.slice(0, 5).map(row).join("")}` : "") +
    (viaMates.length ? `<h3 class="jg">A batchmate can introduce you</h3>${viaMates.slice(0, 5).map(row).join("")}` : "") ||
    `<p class="empty">No openings with a warm path yet.</p>`;
}

// search box with suggestions
let sel = -1;
$("q").addEventListener("input", () => {
  const list = findCompanies(net.shared, $("q").value, 6);
  sel = -1;
  $("sugg").innerHTML = list.map((c, i) => `<div role="option" id="sg${i}" data-q="${esc(c.name)}">${esc(c.name)}<small>${c.entries.length} ${c.entries.length > 1 ? "people" : "person"} · ${c.batchmates} batchmate${c.batchmates > 1 ? "s" : ""}</small></div>`).join("");
  $("sugg").hidden = !list.length || !$("q").value.trim();
});
$("q").addEventListener("keydown", (e) => {
  const opts = [...$("sugg").children];
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!opts.length) return;
    sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length; opts.forEach((o, i) => o.setAttribute("aria-selected", i === sel)); }
  if (e.key === "Enter") { e.preventDefault(); go(sel >= 0 && opts[sel] ? opts[sel].dataset.q : $("q").value); }
  if (e.key === "Escape") $("sugg").hidden = true;
});
$("sugg").addEventListener("mousedown", (e) => { const o = e.target.closest("[data-q]"); if (o) { e.preventDefault(); go(o.dataset.q); } });
$("q").addEventListener("blur", () => setTimeout(() => ($("sugg").hidden = true), 150));

// upload your own export
let upload = null;
$("bUpload").onclick = () => { upload = null; $("upInfo").textContent = ""; $("bJoin").disabled = true; $("upDlg").showModal(); };
async function readFile(f) {
  try {
    const { connections } = parseConnections(await f.text());
    const keys = new Map();
    for (const c of connections) { const k = companyKey(c.company); if (k) keys.set(k, (keys.get(k) || 0) + 1); }
    upload = connections;
    $("upInfo").textContent = `Found ${connections.length.toLocaleString()} connections at ${keys.size.toLocaleString()} companies. Nothing has left your browser.`;
    $("bJoin").disabled = false;
  } catch (err) { $("upInfo").textContent = err.message; $("bJoin").disabled = true; }
}
$("file").onchange = (e) => e.target.files[0] && readFile(e.target.files[0]);
const drop = $("drop");
drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("on"); });
drop.addEventListener("dragleave", () => drop.classList.remove("on"));
drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("on"); e.dataTransfer.files[0] && readFile(e.dataTransfer.files[0]); });
$("bJoin").onclick = () => {
  if (!upload) return;
  st.mine = upload.map(({ first, last, url, email, company, position, connectedOn }) => ({ first, last, url, email, company, position, connectedOn }));
  students = students.filter((s) => s.id !== "me").concat({ id: "me", name: "You", connections: st.mine });
  rebuild(); st.viewer = "me"; save(); render();
  toast(`You're on the map. Your batch can now find ${upload.length.toLocaleString()} more people.`);
};

boot();
