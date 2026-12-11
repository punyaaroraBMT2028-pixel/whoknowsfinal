// Intro requests. A contact's name is shown to the requester only after the batchmate who knows them says yes.

export function requestIntro(requests, { from, to, cid, companyKey, company, position, message, now = Date.now() }) {
  if (from === to) throw new Error("You can't ask yourself for an intro.");
  if (!cid.startsWith(to + ":")) throw new Error("That contact doesn't belong to this batchmate.");
  const open = requests.find((r) => r.from === from && r.cid === cid && r.status === "pending");
  if (open) return open; // no duplicate asks
  const req = { id: `r${now.toString(36)}${requests.length}`, from, to, cid, companyKey, company, position, message, status: "pending", createdAt: now };
  requests.push(req);
  return req;
}

export function decide(requests, id, actor, approve, now = Date.now()) {
  const r = requests.find((x) => x.id === id);
  if (!r) throw new Error("No such request.");
  if (r.to !== actor) throw new Error("Only the batchmate who knows this person can decide.");
  if (r.status !== "pending") return r;
  r.status = approve ? "approved" : "declined";
  r.decidedAt = now;
  return r;
}

// The only way to read a name out of a vault.
export function reveal(vaults, requests, id, viewer) {
  const r = requests.find((x) => x.id === id);
  if (!r) return null;
  const owner = r.cid.split(":")[0];
  if (viewer === owner) return vaults.get(owner)?.get(r.cid) || null; // your own contacts
  if (viewer !== r.from || r.status !== "approved") return null;
  return vaults.get(owner)?.get(r.cid) || null;
}

export function introDraft({ fromName, toName, contact, company, position }) {
  const first = contact?.first || "there";
  return `Hi ${first},\n\nHope you're well! I'd like to introduce you to ${fromName}, a batchmate of mine at Tetr. ` +
    `${fromName.split(" ")[0]} is applying for internships at ${company} and would love 15 minutes to hear about your work as ${/^[aeiou]/i.test(position) ? "an" : "a"} ${position}.\n\n` +
    `No pressure at all. I've copied them here so you two can take it from here if it works.\n\nThanks,\n${toName.split(" ")[0]}`;
}
