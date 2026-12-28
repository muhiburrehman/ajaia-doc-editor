# AI Workflow Note — Ajaia Docs

**Candidate:** Muhib Ur Rehman · **Assessment:** Ajaia AI-Native Assessment

The brief asks candidates to use AI tools intentionally, show their thought
process, and ensure the submission reflects their own independent work. This
note does that plainly: what AI did, what I decided, what I checked myself,
what I corrected, and where the limits are. It does not claim AI was absent,
and it does not claim AI output was accepted unverified.

---

## 1. My approach before any AI output

I treated the assessment as a prioritisation problem first and a coding
problem second. Before implementation, the decisions I fixed were:

- **Scope:** a coherent slice, not a Docs clone — create/edit with the
  required rich text, one import path, one sharing model, persistence after
  refresh. Real-time collaboration, comments, and version history were cut
  up front, as the brief's stretch list invites.
- **Delivery constraint:** the reviewer must run this with zero install and
  no paid services. That ruled out anything needing a build pipeline,
  accounts, or a hosted backend I could not guarantee inside the timebox.
- **Architecture constraint:** one self-contained `index.html`, vanilla
  JavaScript, `localStorage` persistence, seeded users. My primary stack is
  React/Next.js/TypeScript, but I judged delivery risk — install, build,
  hosting configuration — as the dominant failure mode in 240 minutes, not
  component complexity.
- **Verification constraint:** nothing ships on trust. Every feature gets a
  manual check against the brief, and the rules that matter (access control,
  import validation) get automated tests.

AI was then used inside those constraints, not to set them.

## 2. Where AI materially sped up the work

- **Implementation drafting.** An AI assistant (Muse) drafted the
  single-file app — markup, styling, state handling, editor wiring, sharing
  UI — from my constraints. This compressed hours of boilerplate into a
  reviewable first version.
- **Documentation drafting.** README, architecture note, and this workflow
  note were drafted with AI assistance from my decisions, then edited for
  accuracy against the actual code (including removing any claim the code
  does not support).
- **Test scaffolding.** The Node test suite's structure — mirroring the
  access predicate and import rules, plus feature-presence checks — was
  AI-drafted and then extended with regression tests for real bugs (below).
- **UI polish iterations.** Professional styling for the file picker,
  signed-in header, document cards, and button hover/active states was
  produced through directed AI iterations against my visual feedback.

The speed gain was real: the core app existed early enough that most of the
timebox went to verification, correction, and documentation quality instead
of first-draft typing.

## 3. What I directed, changed, or rejected

AI output was treated as a draft from a fast junior pair, not as truth:

- **Scope discipline.** I kept the build to the prioritised slice and did
  not add stretch features (real-time sync, comments, `.docx`) that would
  have diluted the core loop. Depth over shallow coverage was my call,
  following the brief.
- **Honesty in documentation.** Limitations — browser-local persistence,
  seeded users instead of auth, `execCommand` deprecation, basic Markdown —
  are stated explicitly. Any wording implying a backend, real accounts, or
  real-time collaboration was rejected.
- **Bugs found by my own manual testing, then fixed:**
  1. **Import appeared broken:** the imported document became active but the
     old content stayed on screen, because background re-renders skipped the
     focused editor. Fixed with forced renders on navigation actions
     (import, switch, delete) while preserving focus during typing.
  2. **Download did nothing in preview:** the blob object URL was revoked
     immediately after the click and the anchor was not attached to the
     DOM, which cancels downloads in some browsers/previews. Fixed by
     attaching the anchor and delaying revocation — and later hardened
     further (see §4).
  3. **Delete did nothing in preview:** it relied on `confirm()`, which
     sandboxed previews block. Replaced with an inline two-step
     confirmation that works everywhere and is clearer UX.
  4. **Unsupported-file confusion:** importing anything other than
     `.txt`/`.md` correctly errored, but I had no sample file to test the
     success path — so sample `.md` and `.txt` files were added to the
     package for reviewers.
- **Visual direction.** Button states were specified from my own product
  work: primary actions turn solid blue on hover/click, destructive actions
  highlight light red, every control gives clear press feedback. AI applied
  the styling; the interaction language was mine.

## 4. How correctness was verified

- **Automated tests:** `node tests/app.test.mjs` covers the access-control
  predicate (owner / shared / unshared), import validation (type, empty,
  1 MB limit), required-feature presence, and regression guards for each
  bug in §3. The download fallback added after review — open-in-new-tab
  link, Clipboard API path, legacy copy path, data-URI fallback, and the
  explanatory message — is also asserted.
- **Manual walkthrough against the brief:** create/rename/edit with each
  formatting control; refresh and confirm persistence; switch through all
  three seeded users to prove owner, shared, and unshared behaviour; grant
  access and re-check; import both sample files; import an unsupported and
  an empty file to see validation; download; delete as owner and confirm
  non-owners cannot.
- **Security check:** imported text is HTML-escaped before any Markdown
  conversion, so a file containing markup imports as visible text. I
  verified the escape-then-convert ordering in code, since reversing it
  would be an injection hole.
- **Download hardening:** because some previews silently block blob
  downloads even when the code is correct, the app now always shows a
  visible fallback beside the button — *Open text copy in new tab* or
  *Copy text* — with a message explaining the likely block. A dead button
  with no explanation is a product failure even when the platform caused it.

What verification does **not** cover, honestly: automated browser rendering
tests, download behaviour in every browser/preview combination, and
multi-tab concurrency. Those are named as next steps rather than implied.

## 5. Judgement calls AI did not make

- Choosing the scope slice and the cut list.
- Choosing delivery safety (single file, no dependencies) over showcasing
  my usual React/Next.js stack.
- Deciding that seeded users plus a switcher demonstrate sharing better
  inside the timebox than real auth gating the demo.
- Deciding that honest limitations in writing score better than implied
  completeness — the brief evaluates decision-making and communication,
  not only code.
- Accepting or rejecting each AI-drafted change after testing it.

## 6. What I would do next, and how AI would be used then

With another 2–4 hours: extract a small REST API with SQLite/Postgres and
server-side authorisation, replace seeded users with real auth, move the
editor to TipTap/ProseMirror, add `.docx` import, role-based sharing with
revoke, and Playwright end-to-end tests. AI would draft boilerplate and test
cases inside those decisions; architecture, security boundaries, and final
verification would remain mine, with the same rule applied throughout this
assessment: **AI accelerates implementation; it does not outsource
judgement.**

## 7. Independent work statement

This submission reflects my own decisions on scope, architecture,
trade-offs, and quality bar. AI tools were used intentionally, as the brief
requests, to implement and document those decisions faster. Every feature
was reviewed and tested before submission, bugs found in review were fixed
and regression-tested, and all limitations are disclosed in `README.md` and
`ARCHITECTURE.md`.
