// Outreach drafts that fit the actual relationship, not one template for everyone.
// Inputs are facts we have: who you are, who the batchmate is, the contact's role and function,
// how long the connection is, and (optionally) the opening you're going for.
// Three kinds of message:
//   direct : you know this person yourself (1st-degree), so you write to them
//   ask    : you ask a batchmate to introduce you
//   intro  : the batchmate's forwardable intro to their contact

const firstName = (n) => (n || "").trim().split(/\s+/)[0] || "there";
const article = (w) => (/^[aeiou]/i.test(w) ? "an" : "a");

// How well do they know each other? We only know how long ago they connected.
export function tie(year, thisYear = 2026) {
  if (!year) return { label: "unknown", years: null };
  const years = thisYear - year;
  if (years <= 1) return { label: "recent", years };
  if (years <= 3) return { label: "established", years };
  return { label: "long-standing", years };
}

function ask(contact, job) {
  const role = contact.position;
  if (contact.fn === "recruiting") return job
    ? `Would you have 10 minutes to tell me what the team looks for in this role, or point me to the right person?`
    : `Would you have 10 minutes to tell me how internship hiring works at ${contact.company}?`;
  if (contact.level === "exec" || contact.level === "lead") return job
    ? `If you think I'd be a fit, would you be open to referring me? Happy to send my resume first.`
    : `Would you be open to a 15-minute chat about how you got to ${role}?`;
  return job
    ? `Would you have 15 minutes to tell me what the work is really like day to day?`
    : `Would you be up for a 15-minute chat about your work as ${article(role)} ${role}?`;
}

export function draft(kind, { me, mate, contact, job = null, thisYear = 2026 }) {
  const t = tie(contact.year, thisYear);
  const where = contact.company;
  const about = job ? `I'm a student at Tetr, and I'm applying for the ${job.title} opening at ${where}${job.location ? ` (${job.location})` : ""}.`
    : `I'm a student at Tetr and I'm really interested in ${where}.`;

  if (kind === "direct") {
    const opener = t.label === "long-standing" ? `It's been a while since we connected back in ${contact.year}, so I hope this finds you well!`
      : t.label === "recent" ? `Great to have connected recently.` : `Hope you've been well since we connected in ${contact.year}.`;
    return `Hi ${firstName(contact.first)},\n\n${opener} ${about}\n\n${ask(contact, job)}\n\nThanks so much,\n${firstName(me)}`;
  }

  if (kind === "ask") {
    const who = `${article(contact.position)} ${contact.position} there`;
    const how = t.label === "long-standing" ? `you've been connected with ${who} since ${contact.year}` : t.label === "recent" ? `you recently connected with ${who}` : `you're connected with ${who} (since ${contact.year})`;
    return `Hey ${firstName(mate)}! I'm applying to ${where}${job ? ` for the ${job.title} role` : ""}, and I saw ${how}.\n\n` +
      `Would you be up for introducing me? I'll send you a 3-line blurb about me so it's zero work to forward. No worries at all if it's not a good fit.`;
  }

  // intro: written for the batchmate to send to their contact
  const warmth = t.label === "long-standing" ? "Hope you're doing well, it's been a while!" : "Hope you're well!";
  const why = contact.fn === "recruiting" ? "you'd know exactly what the team looks for"
    : `your work as ${article(contact.position)} ${contact.position} is exactly what ${firstName(me)} wants to learn about`;
  return `Hi ${firstName(contact.first)},\n\n${warmth} I'd like to introduce ${me}, a batchmate of mine at Tetr. ` +
    `${firstName(me)} is applying to ${where}${job ? ` for the ${job.title} role` : ""}, and I thought of you because ${why}.\n\n` +
    `Would you be open to a quick chat? I've copied ${firstName(me)} here so you two can take it from here.\n\nThanks,\n${firstName(mate)}`;
}
