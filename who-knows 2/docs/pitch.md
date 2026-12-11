# Who Knows: 3-minute pitch script

Slide numbers match the PDF deck. The rubric map below shows where each criterion is won.

## How the deck maps to the rubric

| Criterion (weight) | Where it's won | What judges should leave believing |
|---|---|---|
| Theme fit & impact (30%) | Slides 1–3 | Every student in this room has sent cold applications; referrals are the way in. |
| Execution (30%) | Slides 4–6 | It works today: direct-first search, ranking, coverage, warm-path openings, tailored drafts, ask → approve → reveal, privacy tested. Honest about what's synthetic. |
| Originality (20%) | Slides 3, 5 and 7 | Nobody merges a cohort's own exports; a chatbot can't reach this data; job openings filtered by who can get you in. |
| Pitch & Q&A (20%) | The arc + Q&A below | Hook, problem, insight, product, proof, why it wins, one clear ask. |

## Script

About 420 spoken words, roughly 2:45 at a brisk pace. Slide numbers match the PDF deck. The pitch stops at 3:00.

**1. Hook (0:00–0:22)**
Raise your hand if you've sent an application and never heard back. *(pause)* Keep it up if you sent more than twenty.
Picture a student, Yara. She sends 80 applications. Zero replies. What she doesn't know: a classmate's uncle works at the first company on her list. She'll never find out.

**2. Problem (0:22–0:40)**
Apply cold, and about 1 in 100 people get hired. Get recommended by someone inside, and it's 1 in 16. Same student, six times the chance. And the person who could recommend you is usually already in your class. You just can't see them.

**3. Insight (0:40–0:57)**
No search engine or chatbot can find them, because that information isn't on the internet. It's sitting in 117 contact lists, one for each of us. And LinkedIn already lets every one of us download ours as a file. So we put them together.

**4. Product (0:57–1:20)**
This is Who Knows. Yara types "Meta." First, it checks her own list. She already knows a recruiter there, from 2022. Message already written. Then it shows who in her class knows someone there, sorted: recruiters first, then people doing the job she wants. Names stay hidden. She pastes her 80 companies. 62 of them have someone.

**5. Openings and messages (1:20–1:52)**
Job sites show you every opening on earth. We show you the ones you have a way into, best first. Pick one, and it writes the message. Someone you met this year gets a different note from someone you met five years ago. A recruiter gets asked how hiring works. A manager gets asked for a referral. If it's a classmate's contact, the classmate decides. Only if they say yes do you see the name, and their intro is already written.

**6. It works (1:52–2:11)**
Everything you just saw works right now. 25,000 connections, read in LinkedIn's real format. 24 tests passing, including one that checks the shared map holds zero names. And to be straight with you: the 117 students are made up. We weren't going to upload our classmates' contacts without asking.

**7. Why it wins (2:11–2:35)**
LinkedIn shows you one profile at a time, and only your own circle. Who Knows searches your whole class at once, keeps every name private until its owner says yes, and sorts jobs by who can get you in. Every student who joins opens doors for everyone else. Free for students. Career offices pay, because they're judged on how many students get hired.

**8. The ask (2:35–2:48)**
So give us one batch. Next week, one Tetr batch. Next term, every batch, plus alumni. Your class already knows someone at every company you want. Now you can see who.

If running long, cut in this order: "Keep it up if you sent more than twenty"; "25,000 connections, read in LinkedIn's real format"; the recruiter/manager lines on slide 5; "Same student, six times the chance."

## Delivery notes

- Wait for hands on the opening question: the room proves the problem for you.
- Say "1 in 100" and "1 in 16" slowly; point at the screen on 1 in 16.
- Say the honesty line on slide 6 calmly, looking at the judges.
- Stop after the last line. Don't add "any questions?"

## Likely questions

**How do you get the data? You're not scraping LinkedIn?**
No. Today every student downloads their own connections file from LinkedIn's settings and drops it in. Next we're adding optional one-click sync through Unipile, which connects a student's own LinkedIn account with their consent. We've built and tested that adapter against Unipile's documented format. The file export stays the default, because sync tools carry a risk of LinkedIn restricting the account, and that risk shouldn't be forced on a student.

**Where do the job openings come from?**
Most companies publish openings through public job-board feeds like Greenhouse, Lever and Ashby. We built an adapter for each. The demo uses invented sample postings in those formats.

**Is the outreach AI-written?**
It's built from facts we actually have: whether it's your contact or a batchmate's, how long they've been connected, their role, and the opening. That keeps every draft accurate and never invents a shared history. An AI rewrite for tone could sit on top later.

**Is the data real?**
No. The demo cohort is 117 invented students with 25,139 invented connections, generated in LinkedIn's exact export format. Company names are real employers. A real batch drops in real files; the parser is tested on that format, including messy edge cases.

**What's built vs. mocked?**
Built: the file parser, employer matching (Facebook → Meta), the name-free shared map, direct-first ranking, search, target-list coverage, warm-path openings, relationship-aware drafts, the full ask → approve → reveal flow, and the Unipile adapter (tested with a mocked API). Not built yet: a server, and live job feeds (sample postings for now). The whole cohort runs in one page, so you can switch who you're viewing as and play both sides.

**Would students actually share their contacts?**
They don't share names. The shared map only says "Dina knows a Product Manager at Stripe." The name stays with Dina until she approves. Joining is opt-in. In the real version, leaving would delete your entries from the map.

**So Unipile makes you not liable if LinkedIn flags it?**
No, and we don't claim that. Unipile's terms put following LinkedIn's rules on the app that uses it, and sync tools can get a user's account restricted. That's why sync is opt-in and the file download is the default.

**Is this allowed by LinkedIn?**
The export is the student's own data, downloaded by them through LinkedIn's own settings. No scraping, no LinkedIn login, no API.

**Why won't LinkedIn just do this?**
LinkedIn shows second-degree connections one profile at a time, with names public. It doesn't give a closed group one private search with an ask-and-approve step. The cohort is the unit that already trusts each other.

**How does ranking work?**
Recruiters first (they're the door), then people in the role you want, then seniority, then how recently your batchmate connected with them.

**What's the moat?**
The network effect inside each school: every student who joins adds paths for everyone, and alumni batches compound it every year.

**How do you make money?**
Free for students. Career offices pay per cohort. Placement is how they're measured, and this turns a class into a referral network. Pricing is the next thing to test with the pilot.

**Where does 1 in 16 come from?**
Lever's hiring data, reported by SHRM in 2016. The exact ratio varies, but referrals consistently convert better than cold applications.

**What would you do with one more day?**
A small server for the shared map with school sign-in, so a real batch could start next week.
