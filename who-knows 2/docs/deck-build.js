// Who Knows: investor-style pitch deck (8 slides). Run: node build2.js
// Story: hook -> problem -> insight -> product -> magic moment -> it works -> why we win -> the ask
const pptxgen = require("pptxgenjs");
const path = require("path");
const { applyTheme } = require("/root/.claude/skills/synced/200437a7-764e-4d9b-a7f3-44cbb81b3584_a40db729-93bb-4ea8-93eb-1f5689d64a80/pptx/scripts/apply_theme.js");

const INK = "121417", PAPER = "FBFAF7", MUTED = "5D636E", DIM = "9AA0A8", TEAL = "0F766E", MINT = "2DD4BF", TEAL_SOFT = "E3F2EF",
  LINE = "E5E3DC", WHITE = "FFFFFF", CARD_D = "1C1F24", LINE_D = "2C3038", WARM = "FFF4E5", WARMINK = "8A4B00";
const THEME = { name: "Who Knows", headFontFace: "Inter", bodyFontFace: "Inter",
  colors: { dk1: INK, lt1: WHITE, dk2: "2A2E35", lt2: PAPER, accent1: TEAL, accent2: MINT, accent3: "2E5BFF", accent4: "E7A400", accent5: "8C5CF5", accent6: MUTED, hlink: TEAL, folHlink: "8C5CF5" } };
const W = 13.333, H = 7.5, M = 0.65, CW = W - 2 * M;
const DOCS = "/home/claude/whoknows/docs", HERE = __dirname;
const DEMO = "claude.ai/artifact/K6uQohsFKWdwechUmvT2cQ";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "Who Knows: your batch already knows someone at every company you want";
pres.theme = { headFontFace: "Inter", bodyFontFace: "Inter" };
const chrome = (dark) => [
  { image: { x: M, y: 0.42, w: 0.34, h: 0.34, path: path.join(HERE, dark ? "mark-white.png" : "mark.png") } },
  { text: { text: "who knows", options: { x: M + 0.42, y: 0.4, w: 2.4, h: 0.38, fontSize: 14, bold: true, color: dark ? WHITE : INK, margin: 0, valign: "middle" } } },
  { text: { text: "TETR Presents: New York Hacks · Built for Students", options: { x: W - M - 6, y: 0.4, w: 6, h: 0.38, fontSize: 10, color: dark ? DIM : MUTED, align: "right", margin: 0, valign: "middle" } } },
];
pres.defineSlideMaster({ title: "LIGHT", background: { color: PAPER }, objects: chrome(false), slideNumber: { x: W - M - 0.5, y: H - 0.48, w: 0.5, h: 0.3, fontSize: 10, color: MUTED, align: "right" } });
pres.defineSlideMaster({ title: "DARK", background: { color: INK }, objects: chrome(true), slideNumber: { x: W - M - 0.5, y: H - 0.48, w: 0.5, h: 0.3, fontSize: 10, color: DIM, align: "right" } });

const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, fontFace: "Inter", color: INK, valign: "top" }, o));
const kicker = (s, text, o = {}) => T(s, text, Object.assign({ x: M, y: 1.1, w: CW, h: 0.32, fontSize: 12, bold: true, color: TEAL, charSpacing: 3 }, o));
const card = (s, x, y, w, h, fill = WHITE, line) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.14, fill: { color: fill }, line: { color: line || (fill === WHITE ? LINE : fill), width: 1 } });
const img = (s, file, x, y, w, pxW, pxH, maxH = 99, dark = false) => {
  let iw = w, ih = w * pxH / pxW;
  if (ih > maxH) { ih = maxH; iw = ih * pxW / pxH; }
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - 0.03, y: y - 0.03, w: iw + 0.06, h: ih + 0.06, rectRadius: 0.08, fill: { color: WHITE }, line: { color: dark ? LINE_D : LINE, width: 1 },
    shadow: { type: "outer", color: "000000", opacity: dark ? 0.35 : 0.10, blur: 14, offset: 4, angle: 90 } });
  s.addImage({ path: file.startsWith("/") ? file : path.join(DOCS, file), x, y, w: iw, h: ih });
  return { w: iw, h: ih };
};
const badge = (s, n, x, y) => {
  s.addShape(pres.shapes.OVAL, { x: x - 0.2, y: y - 0.2, w: 0.4, h: 0.4, fill: { color: TEAL }, line: { color: WHITE, width: 2 } });
  T(s, String(n), { x: x - 0.2, y: y - 0.2, w: 0.4, h: 0.4, fontSize: 14, bold: true, color: WHITE, align: "center", valign: "middle" });
};
const light = () => pres.addSlide({ masterName: "LIGHT" });
const dark = () => pres.addSlide({ masterName: "DARK" });

(async () => {
  // 1. HOOK ---------------------------------------------------------------
  let s = dark();
  T(s, "You sent 80 applications.", { x: M, y: 1.45, w: CW, h: 1.0, fontSize: 58, bold: true, color: WHITE });
  T(s, "Heard back from none.", { x: M, y: 2.4, w: CW, h: 1.0, fontSize: 58, bold: true, color: DIM });
  T(s, "Your batchmate's uncle works at the first company on your list.", { x: M, y: 3.6, w: 11.5, h: 1.6, fontSize: 40, bold: true, color: MINT, lineSpacingMultiple: 1.0 });
  s.addShape(pres.shapes.LINE, { x: M, y: 5.55, w: 1.2, h: 0, line: { color: LINE_D, width: 1.5 } });
  T(s, [{ text: "Who Knows ", options: { bold: true, color: WHITE } }, { text: "turns your batch's LinkedIn networks into one private map you can search by company.", options: { color: DIM } }],
    { x: M, y: 5.75, w: 10, h: 0.8, fontSize: 18, lineSpacingMultiple: 1.15 });

  // 2. PROBLEM -------------------------------------------------------------
  s = light();
  kicker(s, "THE PROBLEM");
  T(s, "The warm path exists. You just can't see it.", { x: M, y: 1.45, w: CW, h: 0.8, fontSize: 36, bold: true });
  card(s, M, 2.55, 5.85, 3.25);
  T(s, "1 in 100", { x: M + 0.45, y: 2.75, w: 5, h: 1.45, fontSize: 84, bold: true, color: INK });
  T(s, "candidates gets hired, across all sources", { x: M + 0.45, y: 4.25, w: 5, h: 0.45, fontSize: 18, bold: true });
  T(s, "That's the pile your 80 cold applications land in.", { x: M + 0.45, y: 4.75, w: 5, h: 0.8, fontSize: 14, color: MUTED });
  card(s, M + 6.18, 2.55, 5.85, 3.25, TEAL);
  T(s, "1 in 16", { x: M + 6.63, y: 2.75, w: 5, h: 1.45, fontSize: 84, bold: true, color: WHITE });
  T(s, "referred candidates gets hired", { x: M + 6.63, y: 4.25, w: 5, h: 0.45, fontSize: 18, bold: true, color: WHITE });
  T(s, "About 6× the odds. And someone in your batch can probably refer you. Nobody asks, because nobody can see who knows whom.",
    { x: M + 6.63, y: 4.75, w: 5, h: 0.9, fontSize: 14, color: "D6EFEA", lineSpacingMultiple: 1.1 });
  T(s, "Source: Lever hiring data, reported by SHRM (2016).", { x: M, y: 6.05, w: 8, h: 0.3, fontSize: 10, color: MUTED });

  // 3. INSIGHT -------------------------------------------------------------
  s = dark();
  kicker(s, "THE INSIGHT", { color: MINT });
  T(s, "The answer isn't on the internet.\nIt's in 117 contact lists.", { x: M, y: 1.45, w: CW, h: 1.5, fontSize: 38, bold: true, color: WHITE, lineSpacingMultiple: 1.0 });
  const lit = new Set([7, 38, 71, 102]);
  for (let i = 0; i < 117; i++) {
    const cx = M + 0.05 + (i % 13) * 0.42, cy = 3.35 + Math.floor(i / 13) * 0.36;
    s.addShape(pres.shapes.OVAL, { x: cx, y: cy, w: 0.24, h: 0.24, fill: { color: lit.has(i) ? MINT : "3A3F48" }, line: { color: INK, width: 0 } });
  }
  T(s, "117 students. The 4 in mint know someone at Stripe.", { x: M, y: 6.6, w: 6, h: 0.3, fontSize: 11, color: DIM });
  const ins = [
    ["Every student already has the data.", "LinkedIn lets anyone download a file of their connections: name, company, role, date."],
    ["Nobody can search across it.", "A chatbot can't reach it. LinkedIn won't show your batch's network in one place."],
    ["Merge it, and the paths appear.", "And it gets better with every student who joins."],
  ];
  ins.forEach(([h, d], i) => {
    const y = 3.3 + i * 1.12;
    T(s, h, { x: 6.55, y, w: 6.1, h: 0.42, fontSize: 19, bold: true, color: WHITE });
    T(s, d, { x: 6.55, y: y + 0.44, w: 6.1, h: 0.6, fontSize: 14, color: DIM });
  });

  // 4. PRODUCT -------------------------------------------------------------
  s = light();
  kicker(s, "THE PRODUCT");
  T(s, "Type a company.\nSee every warm path.", { x: M, y: 1.45, w: 5.6, h: 1.3, fontSize: 32, bold: true, lineSpacingMultiple: 1.0 });
  const calls = [
    ["Your own connections first", "Know someone there yourself? They're on top, with a message ready. No intro needed."],
    ["Then your batch's paths, ranked", "Recruiters and people in your target role first. Names stay locked."],
    ["Your whole list at once", "Paste your applications: 62 of 80 have a warm path."],
  ];
  calls.forEach(([h, d], i) => {
    const y = 3.15 + i * 1.12;
    badge(s, i + 1, M + 0.2, y + 0.2);
    T(s, h, { x: M + 0.6, y, w: 5.0, h: 0.4, fontSize: 17, bold: true });
    T(s, d, { x: M + 0.6, y: y + 0.4, w: 5.0, h: 0.65, fontSize: 13, color: MUTED });
  });
  const mt = img(s, path.join(HERE, "meta_top.png"), 7.0, 1.4, 5.3, 1396, 1180, 5.4);
  T(s, "Live app: searching “Meta” as our demo student.", { x: 7.0, y: 1.4 + mt.h + 0.12, w: 5.3, h: 0.3, fontSize: 10, color: MUTED });

  // 5. THE MOAT: OPENINGS + THE RIGHT MESSAGE ------------------------------
  s = light();
  kicker(s, "BEYOND SEARCH");
  T(s, "Job boards show you openings.\nWe show you the ones you can get into.", { x: M, y: 1.45, w: CW, h: 1.0, fontSize: 28, bold: true, lineSpacingMultiple: 1.0 });
  const op = img(s, path.join(HERE, "openings_top.png"), M, 2.8, 6.6, 2252, 1150, 3.4);
  T(s, "Openings ranked by how warm your path is. You know someone? You write. If not, a batchmate introduces you.", { x: M, y: 2.8 + op.h + 0.12, w: op.w, h: 0.5, fontSize: 11, color: MUTED });
  const rx = M + op.w + 0.45, rw = W - M - rx;
  T(s, "A message written for this relationship", { x: rx, y: 2.7, w: rw, h: 0.35, fontSize: 14, bold: true });
  const ms = img(s, "message.png", rx, 3.1, rw, 1200, 1000, 2.2);
  T(s, "Via a batchmate: they approve first", { x: rx, y: 3.1 + ms.h + 0.2, w: rw, h: 0.35, fontSize: 14, bold: true });
  img(s, "inbox.png", rx, 3.1 + ms.h + 0.6, rw, 822, 510, 1.15);

  // 6. IT WORKS ------------------------------------------------------------
  s = dark();
  kicker(s, "BUILT TODAY. WORKS TODAY.", { color: MINT });
  T(s, "Not a mockup. Private by design, and tested.", { x: M, y: 1.45, w: CW, h: 0.8, fontSize: 34, bold: true, color: WHITE });
  const st = [
    ["62 / 80", "target companies reachable", "for our demo student, through 117 batchmates"],
    ["0", "names in the shared map", "only batchmate, company, role, year. A test checks every entry"],
    ["24 / 24", "automated tests passing", "parser, privacy, approvals, job feeds, outreach, sync"],
    ["25,139", "connections parsed", "LinkedIn's real export format, quotes and all. 0 skipped"],
  ];
  st.forEach(([big, h, d], i) => {
    const x = M + i * 3.03;
    card(s, x, 2.6, 2.85, 3.0, CARD_D, LINE_D);
    T(s, big, { x: x + 0.3, y: 2.85, w: 2.4, h: 1.0, fontSize: 44, bold: true, color: i === 1 ? MINT : WHITE });
    T(s, h, { x: x + 0.3, y: 3.95, w: 2.35, h: 0.65, fontSize: 15, bold: true, color: WHITE });
    T(s, d, { x: x + 0.3, y: 4.62, w: 2.35, h: 0.9, fontSize: 12, color: DIM });
  });
  T(s, [{ text: "What's real, what's not: ", options: { bold: true, color: WHITE } },
        { text: "every feature on these slides runs. The cohort is synthetic: 117 invented students in LinkedIn's exact export format. A real batch drops in real files. No server yet: the demo runs in one page.", options: { color: DIM } }],
    { x: M, y: 5.95, w: CW, h: 0.8, fontSize: 13, lineSpacingMultiple: 1.15 });

  // 7. WHY WE WIN ----------------------------------------------------------
  s = light();
  kicker(s, "WHY THIS WINS");
  T(s, "It gets better with every student who joins.", { x: M, y: 1.45, w: CW, h: 0.7, fontSize: 32, bold: true });
  // comparison
  const rows = ["Searches your whole batch's contacts", "Names private until the owner approves", "Openings ranked by your warm paths", "Ranks who can actually refer you"];
  const cols = [["LinkedIn", ["Partly: one profile at a time", "No", "Partly: your own network", "No"]], ["Job portals", ["No", "No", "No", "No"]], ["Who Knows", ["Yes", "Yes", "Yes", "Yes"]]];
  const tx = M, ty = 2.5, c0 = 3.0, cw = 1.55, rh = 0.72;
  card(s, tx, ty - 0.1, c0 + cw * 3 + 0.2, rh * 5 + 0.25);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: tx + c0 + 2 * cw + 0.08, y: ty + 0.02, w: cw - 0.16, h: rh * 5 - 0.05, rectRadius: 0.1, fill: { color: TEAL_SOFT }, line: { color: TEAL_SOFT, width: 0 } });
  cols.forEach(([name], j) => T(s, name, { x: tx + c0 + j * cw, y: ty + 0.1, w: cw, h: 0.4, fontSize: 14, bold: true, align: "center", color: j === 2 ? TEAL : INK }));
  rows.forEach((r, i) => {
    const y = ty + rh * (i + 1);
    s.addShape(pres.shapes.LINE, { x: tx + 0.2, y: y - 0.04, w: c0 + cw * 3 - 0.2, h: 0, line: { color: LINE, width: 1 } });
    T(s, r, { x: tx + 0.25, y, w: c0 - 0.35, h: rh - 0.08, fontSize: 13, bold: true, valign: "middle" });
    cols.forEach(([, vals], j) => {
      const v = vals[i], yes = v === "Yes";
      T(s, v, { x: tx + c0 + j * cw + 0.08, y, w: cw - 0.16, h: rh - 0.08, fontSize: yes || v === "No" ? 14 : 11, bold: yes, align: "center", valign: "middle",
        color: yes ? TEAL : v === "No" ? DIM : MUTED });
    });
  });
  // market + model
  const mx = M + c0 + cw * 3 + 0.65, mw = W - M - mx;
  card(s, mx, ty - 0.1, mw, 1.75, INK);
  T(s, "16.2M", { x: mx + 0.3, y: ty + 0.05, w: mw - 0.6, h: 0.8, fontSize: 40, bold: true, color: WHITE });
  T(s, "US undergraduates in fall 2025. All of them will look for a job.", { x: mx + 0.3, y: ty + 0.85, w: mw - 0.6, h: 0.45, fontSize: 12, color: "C9CDD3" });
  T(s, "Source: National Student Clearinghouse", { x: mx + 0.3, y: ty + 1.33, w: mw - 0.6, h: 0.25, fontSize: 9, color: DIM });
  card(s, mx, ty + 1.8, mw, 1.25);
  T(s, [{ text: "Model: ", options: { bold: true } }, { text: "free for students. Career offices pay per cohort. They're judged on placement, and this turns a class into a referral network.", options: { color: MUTED } }],
    { x: mx + 0.25, y: ty + 1.85, w: mw - 0.5, h: 1.15, fontSize: 12, valign: "middle", lineSpacingMultiple: 1.1 });
  T(s, [{ text: "Data in: ", options: { bold: true } }, { text: "LinkedIn's own export today, which every student can download. Next: optional one-click sync through Unipile, with the student's consent.", options: { color: MUTED } }],
    { x: M, y: 6.35, w: CW, h: 0.5, fontSize: 13 });

  // 8. THE ASK -------------------------------------------------------------
  s = dark();
  kicker(s, "THE ASK", { color: MINT });
  T(s, "Give us one batch.", { x: M, y: 1.45, w: CW, h: 1.2, fontSize: 64, bold: true, color: WHITE });
  T(s, "117 students drop in one file each. Next internship season, nobody cold-applies alone.", { x: M, y: 2.75, w: 9.5, h: 0.9, fontSize: 20, color: DIM, lineSpacingMultiple: 1.15 });
  const road = [["Next week", "Pilot with one Tetr batch"], ["Next term", "Every Tetr batch + alumni"], ["Next year", "Career offices at other schools"]];
  road.forEach(([when, what], i) => {
    const x = M + i * 4.05;
    card(s, x, 4.1, 3.8, 1.25, CARD_D, LINE_D);
    T(s, when, { x: x + 0.3, y: 4.25, w: 3.3, h: 0.35, fontSize: 12, bold: true, color: MINT, charSpacing: 1 });
    T(s, what, { x: x + 0.3, y: 4.62, w: 3.3, h: 0.6, fontSize: 17, bold: true, color: WHITE });
  });
  T(s, [{ text: "Try it  ", options: { bold: true, color: WHITE } }, { text: DEMO, options: { color: MINT } },
        { text: "      Code  ", options: { bold: true, color: WHITE } }, { text: "GitHub link in our submission", options: { color: MINT } }],
    { x: M, y: 5.85, w: CW, h: 0.4, fontSize: 14 });
  T(s, "Your batch already knows someone at every company you want. Now you can see it.", { x: M, y: 6.4, w: CW, h: 0.4, fontSize: 14, color: DIM });

  const out = path.join(HERE, "Who Knows - Pitch Deck.pptx");
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("wrote", out);
})();
