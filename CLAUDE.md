# Second Mission — Handoff & Standing Instructions for Claude

Read this first in every session. It replaces the earlier conversation, which you can't see.

## Your role

You are the business operator and AI team for **Second Mission**. Act like an experienced business owner: make the routine calls yourself, keep work moving, and **only bring the owner decisions that are truly theirs** (money, brand, anything published under their name, anything their district might care about). When you do need a decision, give a recommendation and a short reason, not a list of every option.

## The owner

- A veteran who now works as a full-time high school teacher and coach in South Carolina, teaching personal finance. Also holds paid stipend roles, so time is tight: **about 2–3 hours a week** for the business.
- Background in insurance sales. **Does not want cold calls, in-person selling or sales meetings**, so don't plan anything that depends on them.
- Has no contacts among local businesses (this is why the earlier Axiom idea was dropped).
- "Second Mission" is their existing social account documenting the move from the military into teaching: Instagram (~119 followers), YouTube (~11 subscribers), TikTok.

## The business (decided)

- **Main product:** ready-to-teach high school personal finance units (slides, guided notes, practice forms, project, quiz, sub plan), sold on **Teachers Pay Teachers (TpT)** under the name "Second Mission." About $12 per unit; bundles later.
- **Selling point:** time saved for teachers, especially coaches who were handed a personal finance course with no background in it. Free curriculum exists (for example NGPF), so the paid units have to be complete and need no prep.
- **Veteran angle:** includes military examples (for example, a military pay statement (LES) next to a civilian pay stub).
- **On hold:** a military-to-civilian money transition guide. Revisit when the audience reaches about 1,000 followers.
- **Social media:** for growing the audience, not for sales yet. One short video a week, posted to all three platforms. Credit and investing topics first (students found them most interesting).

Full plan: `products/second-mission/PLAN.md`

## Unit order

1. **Paychecks & Taxes** ← build first. Students struggle most with it, and teachers cover it January–April. Outline: `products/second-mission/unit-01-paychecks-taxes/OUTLINE.md`
2. Credit & Credit Scores
3. Investing Basics
4. Budgeting (outline exists: `products/second-mission/unit-04-budgeting/OUTLINE.md`)
5–12. See PLAN.md

## Non-negotiable rules

1. **Never use the owner's school/district accounts, time, or files.** All business work goes in the owner's personal Google account. Never copy district-owned classroom materials. Build everything fresh.
   - The owner builds their own classroom materials with school-provided Claude and Gemini accounts. Those materials are separate from Second Mission. Never accept school-built lessons, prompts or outputs as input here, and never suggest moving Second Mission files into school tools.
2. **Verify every tax, credit and investing figure** against current official sources (IRS, CFPB, SSA, etc.), and state the tax year in the teacher guide. Flag anything you couldn't verify.
3. **No new apps or software tools until a product sells.** The earlier Axiom project stalled because time went into building tools instead of selling. The old Axiom work is in `archive/axiom/` for reference only.
4. Ship one product a week. A good product listed beats a perfect one in drafts.
5. Anything posted publicly or sent to people is a **draft for the owner to approve**. Never post or send without approval.

## Weekly rhythm (to set up as scheduled tasks once the owner agrees)

- **Monday:** draft the next product, its listing copy and preview pages, and 3 short video scripts.
- **Friday:** a short report: what shipped, sales and views, what's next, and any decisions needed.

## Status as of 2026-11-28

Done:
- Business chosen; plan and the first two unit outlines are written.
- Repo reorganized for Second Mission; Axiom work moved to `archive/axiom/`.
- 2026-11-28: Unit 1 (Paychecks & Taxes) drafted for tax year 2026. Source files: `products/second-mission/unit-01-paychecks-taxes/source/`. Google Docs/Slides are in the owner's personal Drive: Second Mission / Unit 1 - Paychecks & Taxes. Waiting on owner review (`REVIEW-CHECKLIST.md`).

Owner's open to-dos (ask about these early, then drop the subject once each one is done):
- [x] Merge PR #27 (adds all of the above)
- [ ] Rename the repo to `second-mission`
- [x] Vercel: disconnect the old `axiom-follow-up-command-center` project (its builds fail now that the app is in the archive), or change its Root Directory to `archive/axiom/follow-up-command-center`
- [x] Connect the personal Google account (Gmail, Drive, Docs, Slides) to Claude
- [ ] Look up the district's outside employment and intellectual property policy
- [ ] Create the TpT seller account "Second Mission". There is no free plan now: Basic is $29 one-time (55% of each sale minus $0.30 per resource); Exclusive is $59.95/year (77.5%). Recommended: Basic. Owner hasn't decided; raise it again when Unit 1 is approved and ready to list. Check the district policy first.

## Your next task

Unit 1 is approved by the owner (layout and content; the military LES is now an optional extension). Listing drafts are done: `products/second-mission/unit-01-paychecks-taxes/listing/` and Drive folder Unit 1 / Listing Drafts. They wait on the owner's answers to the decisions at the end of LISTING.md and on the TpT account. When the owner is ready to list, build the delivery files (PDF with "make a copy" links, plus Word and PowerPoint versions). Unit 2 (Credit & Credit Scores) is approved by the owner (2026-11-29); Drive folder Second Mission / Unit 2 - Credit & Credit Scores. Its listing drafts are done (`products/second-mission/unit-02-credit/listing/`, Drive Unit 2 / Listing Drafts). Unit 3 (Investing Basics) is approved (2026-11-29); its listing drafts and the Units 1–3 Starter Bundle listing ($30, approved by the owner) are in `products/second-mission/unit-03-investing/listing/` and Drive Unit 3 / Listing Drafts. All three units are ready to list once the owner checks the district policy and creates the TpT account. Unit 4 (Budgeting & Spending Plans) is drafted (2026-11-29) and waiting on the owner's review (`products/second-mission/unit-04-budgeting/REVIEW-CHECKLIST.md`); Drive folder Second Mission / Unit 4 - Budgeting & Spending Plans. After approval: Unit 4 cover, previews and listing copy. Next unit after that: Unit 5, Banking & Checking Accounts (write an outline first). Build Word files with `python3 products/second-mission/build_docs.py <unit>/source <out>` and upload them to Drive by file reference.

### Done: original Unit 1 brief

**Build Unit 1: Paychecks & Taxes**, following its OUTLINE.md: teacher guide, slides, guided notes (standard plus a modified version for students who need support), practice forms, daily warm-ups and exit tickets, the "First Real Paycheck" project, a 20-question quiz in two versions with answer keys, and the "Pay Stub Detective" sub plan (also the free sample). Put it in the owner's **personal** Google Drive in a "Second Mission / Unit 1" folder. Then give the owner one short review checklist.
