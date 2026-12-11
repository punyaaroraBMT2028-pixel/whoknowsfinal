// Generates a SYNTHETIC cohort: 117 students, each with a Connections.csv in LinkedIn's export format.
// Every person here is invented. Company names are real employers, used only as places people work.
// Deterministic: same seed, same files.  Run: node scripts/make-cohort.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
let seed = 20261211;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const wpick = (pairs) => { const tot = pairs.reduce((s, p) => s + p[1], 0); let r = rnd() * tot; for (const p of pairs) { r -= p[1]; if (r <= 0) return p[0]; } return pairs[0][0]; };

const FIRST = "Aarav Aditi Ahmed Aisha Alejandro Amara Ananya Andre Arjun Ayesha Beatriz Bilal Camila Chen Chidi Daniel Diego Dina Elena Emeka Fatima Felix Gabriel Hana Hassan Ines Isabel Ishaan Jae Javier Jia Joon Kabir Kai Karan Kenji Khalid Kofi Lara Leila Liam Lina Lucas Maya Mei Mira Mohammed Nadia Naledi Nikhil Nina Noah Nour Olu Omar Priya Rafael Rania Ravi Rohan Sara Sebastian Sofia Tariq Thandiwe Tomas Valentina Vikram Wei Yara Yuki Zain Zara Zoe".split(" ");
const LAST = "Abara Adeyemi Ahmed Alvarez Bakr Banerjee Bauer Castillo Chen Costa Das Diallo Duarte Eze Farouk Fernandes Garcia Gupta Haddad Han Hossain Ibrahim Iyer Jansen Kapoor Kato Khan Kim Koh Kumar Lee Lim Lopez Mahmoud Mendes Mensah Mishra Moreau Mwangi Nair Nakamura Ng Novak Obi Okafor Oliveira Osei Park Patel Pereira Petrov Qureshi Rahman Rao Reyes Rossi Saleh Santos Sato Shah Silva Singh Suzuki Tan Torres Tran Vargas Verma Wang Wong Yadav Yilmaz Zhang".split(" ");

// [display name variants, weight, industry]
const BIG = [
  [["Google", "Google LLC"], 30, "tech"], [["Microsoft"], 24, "tech"], [["Amazon", "Amazon Web Services (AWS)"], 26, "tech"],
  [["Meta", "Facebook"], 14, "tech"], [["Apple"], 12, "tech"], [["Stripe", "Stripe, Inc."], 2.2, "fintech"], [["Revolut"], 5, "fintech"],
  [["Airbnb"], 5, "tech"], [["Uber"], 7, "tech"], [["Spotify"], 5, "tech"], [["Shopify"], 5, "tech"], [["Notion"], 2, "tech"],
  [["Figma"], 2, "tech"], [["OpenAI"], 2, "ai"], [["Anthropic"], 1.5, "ai"], [["NVIDIA"], 4, "tech"], [["Salesforce"], 7, "tech"],
  [["Adobe"], 5, "tech"], [["Netflix"], 3, "tech"], [["Canva"], 4, "tech"], [["Grab"], 6, "tech"], [["Flipkart"], 6, "tech"],
  [["Careem"], 3, "tech"], [["Zomato"], 4, "tech"], [["Swiggy"], 4, "tech"], [["Razorpay"], 4, "fintech"], [["Wise"], 3, "fintech"],
  [["Klarna"], 3, "fintech"], [["Plaid"], 1.5, "fintech"], [["Ramp"], 1.5, "fintech"], [["Brex"], 1, "fintech"], [["Coinbase"], 2, "fintech"],
  [["McKinsey & Company", "McKinsey"], 12, "consulting"], [["Boston Consulting Group (BCG)", "BCG"], 10, "consulting"],
  [["Bain & Company"], 8, "consulting"], [["Deloitte"], 22, "consulting"], [["PwC"], 18, "consulting"], [["EY"], 16, "consulting"],
  [["KPMG"], 14, "consulting"], [["Accenture"], 18, "consulting"], [["Goldman Sachs"], 9, "finance"], [["J.P. Morgan", "JPMorgan Chase & Co."], 12, "finance"],
  [["Morgan Stanley"], 7, "finance"], [["BlackRock"], 5, "finance"], [["Citi"], 7, "finance"], [["HSBC"], 8, "finance"], [["Barclays"], 6, "finance"],
  [["Sequoia Capital"], 1, "vc"], [["Andreessen Horowitz"], 1, "vc"], [["Y Combinator"], 1.5, "vc"], [["Tiger Global Management"], 1, "vc"],
  [["Unilever"], 8, "consumer"], [["Procter & Gamble", "P&G"], 7, "consumer"], [["L'Oréal"], 5, "consumer"], [["Nike"], 4, "consumer"],
  [["Red Bull"], 3, "consumer"], [["Tesla"], 4, "tech"], [["SpaceX"], 1.5, "tech"], [["Bloomberg"], 4, "media"], [["The New York Times"], 2, "media"],
  [["LinkedIn"], 5, "tech"], [["Duolingo"], 2, "tech"], [["Databricks"], 2, "ai"], [["Snowflake"], 2, "tech"], [["Palantir Technologies"], 2, "tech"],
  [["Tetr College of Business"], 6, "education"],
];
// a long tail of invented small companies
const SYL = "lum ora kes trel vant ix nov ari quil bry sol tera mint ash fen zo rik pal ume cor vex lo dra hel ion yar";
const SUF = ["Labs", "AI", "Health", "Studio", "Pay", "Robotics", "Capital", "Ventures", "Foods", "Logistics", "Systems", "Bio", ""];
const tail = []; const syl = SYL.split(" ");
for (let i = 0; i < 1600; i++) {
  const nm = pick(syl) + pick(syl) + (rnd() < 0.5 ? pick(syl) : "");
  tail.push([[(nm[0].toUpperCase() + nm.slice(1) + " " + pick(SUF)).trim()], 0.15, pick(["tech", "fintech", "consumer", "ai", "health"])]);
}
const UNIS = ["Tetr College of Business", "New York University", "Columbia University", "National University of Singapore", "University of Toronto",
  "London School of Economics", "University of Lagos", "Ashoka University", "American University of Dubai", "Universidad de los Andes", "Bocconi University"];

const ROLES = {
  tech: ["Software Engineer", "Senior Software Engineer", "Product Manager", "Product Designer", "Data Scientist", "Engineering Manager", "Technical Recruiter", "University Recruiter", "Product Marketing Manager", "Solutions Engineer", "Staff Engineer", "Software Engineering Intern", "Business Operations Associate", "Director of Product"],
  ai: ["Research Engineer", "Member of Technical Staff", "Product Manager", "Recruiter", "Software Engineer", "Go-to-Market Lead"],
  fintech: ["Software Engineer", "Product Manager", "Risk Analyst", "Strategy & Operations Associate", "Talent Acquisition Partner", "Growth Marketing Manager", "Data Analyst", "Head of Partnerships"],
  consulting: ["Business Analyst", "Associate", "Consultant", "Senior Consultant", "Engagement Manager", "Manager", "Partner", "Campus Recruiting Lead", "Strategy Analyst"],
  finance: ["Investment Banking Analyst", "Investment Banking Associate", "Vice President", "Quantitative Analyst", "Campus Recruiter", "Private Wealth Associate", "Equity Research Associate", "Summer Analyst"],
  vc: ["Investor", "Associate", "Partner", "Platform Lead", "Analyst"],
  consumer: ["Brand Manager", "Assistant Brand Manager", "Marketing Associate", "Supply Chain Analyst", "Talent Acquisition Specialist", "Sales Manager", "Management Trainee"],
  media: ["Reporter", "Data Journalist", "Product Manager", "Software Engineer", "Editor"],
  health: ["Product Manager", "Clinical Data Scientist", "Operations Lead", "Software Engineer"],
  education: ["Student", "Student Ambassador", "Program Manager", "Admissions Counselor"],
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const q = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const NOTE = 'Notes:\n"When exporting your connection data, you may notice that some of the email addresses are missing. You will only see email addresses for connections who have allowed their connections to see or download their email address."\n\n';

const used = new Set();
const person = () => { let n; do { n = [pick(FIRST), pick(LAST)]; } while (used.has(n.join(" ")) && used.size < 5000); used.add(n.join(" ")); return n; };

export function makeCohort(size = 117) {
  const students = [];
  for (let s = 0; s < size; s++) {
    const [f, l] = person();
    const n = Math.round(60 + Math.pow(rnd(), 2.0) * 420); // most students have 40-150, a few have 400+
    const rows = [];
    for (let k = 0; k < n; k++) {
      const [cf, cl] = person();
      // Who students actually know: mostly other students, then small companies, then a few at big employers.
      const r = rnd();
      let company, position;
      if (r < 0.50) { company = pick(UNIS); position = pick(["Student", "Student", "BBA Candidate", "Teaching Assistant", "Student Ambassador"]); }
      else if (r < 0.54) { company = ""; position = pick(["Open to work", "Freelancer", "Student"]); }
      else {
        const [variants, , ind] = r < 0.94 ? pick(tail) : wpick(BIG.map((c) => [c, c[1]]));
        company = pick(variants); position = pick(ROLES[ind] || ROLES.tech);
      }
      const y = 2019 + Math.floor(Math.pow(rnd(), 0.6) * 8), m = Math.floor(rnd() * 12), d = 1 + Math.floor(rnd() * 28);
      const yy = Math.min(y, 2026), mm = yy === 2026 && m > 10 ? 10 : m; // nothing after Nov 2026
      const when = `${String(d).padStart(2, "0")} ${MONTHS[mm]} ${yy}`;
      const slug = `synthetic-${cf}-${cl}-${s}-${k}`.toLowerCase();
      const email = rnd() < 0.08 ? `${cf}.${cl}@example.com`.toLowerCase() : "";
      rows.push([cf, cl, `https://www.linkedin.com/in/${slug}`, email, company, position, when].map(q).join(","));
    }
    const csv = NOTE + "First Name,Last Name,URL,Email Address,Company,Position,Connected On\n" + rows.join("\n") + "\n";
    students.push({ id: `s${String(s + 1).padStart(3, "0")}`, name: `${f} ${l}`, csv });
  }
  return students;
}

if (process.argv[1] && process.argv[1].endsWith("make-cohort.mjs")) {
  const cohort = makeCohort();
  const dir = path.join(root, "samples", "cohort");
  fs.mkdirSync(dir, { recursive: true });
  for (const st of cohort) fs.writeFileSync(path.join(dir, `${st.id}-Connections.csv`), st.csv);
  fs.writeFileSync(path.join(root, "samples", "cohort.json"), JSON.stringify({ synthetic: true, note: "Invented people. Generated by scripts/make-cohort.mjs.", students: cohort }));
  const total = cohort.reduce((s, c) => s + c.csv.split("\n").length - 6, 0);
  console.log(`wrote ${cohort.length} students, ~${total} connections`);
}
