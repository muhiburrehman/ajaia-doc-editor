# Submission — Muhib Ur Rehman

**Role:** Full Stack Product Engineer, Ajaia (Pakistan Remote)
**Assessment:** AI-Native Assessment — Collaborative Document Editor
**Candidate:** Muhib Ur Rehman · muhiburrehman5757@gmail.com · Lahore, Pakistan
**LinkedIn:** https://www.linkedin.com/in/muhib-ur-rehman-6860a0458/
**GitHub:** https://github.com/muhiburrehman

---

## 1. Links (complete before portal submission)

- **Live app:** _<paste deployed URL>_
- **Source code:** _<paste GitHub repository URL, or attach `ajaia-doc-editor.zip`>_
- **Walkthrough video (3–5 min):** _<paste unlisted Loom/YouTube URL>_
- **Drive folder (if required by portal):** _<paste Google Drive folder URL containing everything in §3>_

## 2. What I built

**Ajaia Docs** — a lightweight collaborative document editor inspired by
Google Docs, delivered as one self-contained `index.html` with no build
step, no dependencies, and no paid services. It runs by opening the file,
via a local static server, or on any static host.

Implemented against the brief:

| Brief requirement | Status | How |
|---|---|---|
| Create, rename, edit, save, reopen documents | ✅ | Document list + title editing + debounced autosave; refresh-safe |
| Rich text: bold, italic, underline, headings, lists | ✅ | Toolbar with H1/H2/paragraph, bulleted/numbered lists, undo/redo |
| File upload | ✅ | `.txt`/`.md` import as editable documents; types stated in UI; sample files included |
| Sharing with owner vs. shared distinction | ✅ | Seeded users, owner grants, badges, access list; unshared users see nothing |
| Persistence after refresh | ✅ | `localStorage` (documented; production path in `ARCHITECTURE.md`) |
| Setup/run instructions | ✅ | `README.md` §1 — open file, local server, or static deploy |
| Working deployment | ⏳ | Link in §1 once deployed; app is static-host ready as-is |
| Validation / error handling | ✅ | Import type/empty/size validation, visible errors, graceful storage failure |
| At least one meaningful automated test | ✅ | `node tests/app.test.mjs` — access control, import validation, regressions |
| Architecture note | ✅ | `ARCHITECTURE.md` — model, access control, trade-offs, production path |
| AI workflow note | ✅ | `AI-WORKFLOW.md` — AI use, corrections, verification, judgement calls |
| Walkthrough video | ⏳ | Link in §1 once recorded (script outline in §5) |

Additional quality work beyond the minimum: download-as-`.txt` with a
preview-proof fallback (open in new tab / copy text) for environments that
block blob downloads, two-step delete confirmation that works in sandboxed
previews, HTML-escaping of imported files, responsive layout, and clear
hover/active feedback on all controls.

## 3. Exactly what is included

```text
ajaia-doc-editor/
├── index.html          # Complete application (markup, CSS, vanilla JS)
├── README.md           # Setup, features, reviewer walkthrough, limitations
├── ARCHITECTURE.md     # Architecture note: model, access, trade-offs
├── AI-WORKFLOW.md      # AI-native workflow note, as requested
├── SUBMISSION.md       # This file
├── sample-upload.md    # Sample Markdown file for import testing
├── sample-notes.txt    # Sample plain-text file for import testing
└── tests/
    └── app.test.mjs    # Automated tests: node tests/app.test.mjs
```

## 4. How to run and test

```bash
# Option A — no server: open index.html in a browser.

# Option B — local server:
python3 -m http.server 8000
# then open http://localhost:8000

# Tests (Node.js, no dependencies to install):
node tests/app.test.mjs
```

**Seeded test accounts** (switcher at top right; no passwords — demo identity
for evaluating sharing):

| User | Email | Access |
|---|---|---|
| Muhib Ur Rehman | muhiburrehman5757@gmail.com | Owns “Welcome to Ajaia Docs” |
| Sara Khan | sara@example.com | Shared editor; owns “Shared planning notes” |
| Ali Ahmed | ali@example.com | No access until granted — proves unshared invisibility |

Suggested 5-minute review: edit + refresh for persistence → switch
Sara/Ali/Muhib to prove sharing → import `sample-upload.md` → try an
unsupported file for validation → download (or its fallback) → delete as
owner. Full script: `README.md` §3.

## 5. Walkthrough video outline (3–5 minutes)

1. **Flow (0:00–1:30):** create a document, format with bold/H1/lists,
   autosave indicator, refresh to prove persistence.
2. **Sharing (1:30–2:30):** switch to Sara (can edit), Ali (sees nothing),
   back to Muhib, grant Ali, switch to Ali (now editable).
3. **Files (2:30–3:30):** import `sample-upload.md`, show validation on an
   unsupported file, download `.txt` and mention the preview fallback.
4. **Decisions (3:30–4:30):** what was prioritised and deliberately cut,
   single-file delivery rationale, honest limitations.
5. **AI workflow (4:30–5:00):** how AI was used, bugs found in my own
   testing and fixed, and how correctness was verified.

## 6. Assumptions

- Browser-local persistence (`localStorage`) is acceptable for this scope,
  as the brief permits a documented local store; the API/database
  replacement is designed in `ARCHITECTURE.md` §8.
- Seeded demo users stand in for authentication so the sharing model can be
  evaluated immediately without sign-up; this is a model of access control,
  not a security boundary, and is labelled as such.
- Basic Markdown import (headings, lists, paragraphs) satisfies the upload
  requirement; `.docx` is documented future work.
- Reviewers may open the app inside a sandboxed preview, so download and
  delete were specifically hardened for blocked downloads and blocked
  `confirm()` dialogs.

## 7. What is incomplete, and next steps

Honestly incomplete for production (complete for the assessment slice):

- No server, real authentication, or multi-device sync — state is
  browser-local and resets if site data is cleared.
- No real-time co-editing, presence, comments, or version history.
- Rich text via `contenteditable`/`execCommand`; export is plain text only.
- Markdown import is basic; no `.docx`, attachments, or PDF export.

With another 2–4 hours, in order: (1) REST API + SQLite/Postgres with
server-side authorisation using the same access predicate; (2) real auth;
(3) TipTap/ProseMirror structured editor enabling Markdown/PDF export and
version history; (4) `.docx` import and per-document attachments;
(5) viewer/editor roles with revoke and audit log; (6) Playwright
end-to-end tests in CI.

## 8. Prioritisation statement

Within the 240-minute timebox I prioritised a complete, verifiable core
loop — editing, sharing, import, persistence — and reviewer-proof delivery
over breadth. Every deliberate cut is documented with its production
replacement in `ARCHITECTURE.md`, and AI use is disclosed and evaluated in
`AI-WORKFLOW.md`, as the brief requests.
