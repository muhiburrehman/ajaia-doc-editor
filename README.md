# Ajaia Docs — Collaborative Document Editor

**Candidate:** Muhib Ur Rehman
**Role:** Full Stack Product Engineer, Ajaia (Pakistan Remote)
**Assessment:** AI-Native Assessment — lightweight collaborative document editor

Ajaia Docs is a deliberately scoped, working slice of a Google Docs–inspired
editor: document creation and rich-text editing, file import, owner-based
sharing, and persistence that survives refresh — delivered as one
self-contained file with **no build step, no dependencies, and no paid
services**, so a reviewer can run it in under a minute.

---

## 1. Quick start

| Method | Steps |
|---|---|
| **Open directly (fastest)** | Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari). |
| **Local server (recommended)** | In this folder run `python3 -m http.server 8000`, then open <http://localhost:8000>. |
| **Static deployment** | Upload this folder to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages). `index.html` is the entry point; no environment variables, build command, or backend are required. |

> **Reviewer note:** state is stored in the browser's `localStorage`, so each
> browser profile has its own workspace. Use the seeded-user switcher (top
> right) to evaluate sharing — no sign-up is needed.

## 2. What is implemented

### Documents and editing
- Create, rename, edit, and delete documents (delete uses an inline two-step
  confirmation, so it also works in sandboxed previews where `confirm()` is
  blocked).
- Rich text: **bold**, *italic*, underline, H1, H2, paragraph, bulleted and
  numbered lists, undo/redo.
- Debounced autosave (350 ms) with a visible *Saving… / Saved* status.
- Documents persist in `localStorage` and reopen with formatting after refresh.
- Document list sorted by last update, with owner/shared badges and timestamps.

### File handling
- Import `.txt` and `.md` files as new, editable documents.
  - Markdown `#` / `##` headings and `-` / `*` list items are converted.
  - Supported types are stated in the UI next to the file picker.
  - Sample files are included for instant testing: `sample-upload.md` and
    `sample-notes.txt`.
- Validation before reading: unsupported type, empty file, and files over
  1 MB are rejected with a visible, specific error message.
- Imported text is HTML-escaped before insertion, so a crafted file cannot
  inject markup into the editor.
- Download the current document as `.txt` (title + plain-text body, sanitised
  filename). If a sandboxed preview silently blocks blob downloads, the app
  shows a visible fallback next to the button: **Open text copy in new tab**
  or **Copy text** (Clipboard API, with a legacy copy path for restricted
  previews).

### Sharing and access control
- Seeded users demonstrate the model without real authentication:

  | User | Email | Role in the demo |
  |---|---|---|
  | Muhib Ur Rehman | muhiburrehman5757@gmail.com | Owner of “Welcome to Ajaia Docs” |
  | Sara Khan | sara@example.com | Shared editor on Muhib's document; owner of “Shared planning notes” |
  | Ali Ahmed | ali@example.com | No access initially — used to prove unshared users see nothing |

- A document is visible only to its owner and users the owner has granted.
  Unshared users cannot see that the document exists.
- Only the owner can grant access or delete; this is enforced in the UI
  (disabled controls) **and** in the action handlers, not by hiding buttons
  alone.
- The access list on each document shows exactly who can open it.

### Quality basics
- Responsive layout (sidebar collapses on narrow screens), keyboard-focusable
  document cards, labelled controls, visible focus rings, and clear
  hover/active feedback on every button.
- Graceful degradation: if `localStorage` is unavailable (restricted
  preview), the app keeps working in memory instead of crashing.
- Automated tests (see §4).

## 3. Five-minute reviewer walkthrough

1. **Edit:** open “Welcome to Ajaia Docs”, change the title and body, apply
   bold/H1/list formatting, wait for *Saved*, then refresh — content and
   formatting are still there.
2. **Sharing:** switch the signed-in user to **Sara Khan** — she can open and
   edit the document. Switch to **Ali Ahmed** — the document is not listed.
   Switch back to **Muhib Ur Rehman**, grant Ali access, then switch to Ali —
   the document now appears and is editable.
3. **Import:** import `sample-upload.md` — a new document opens immediately
   with converted headings and lists. Try importing a `.pdf` or an empty
   file to see validation errors.
4. **Download:** click **Download .txt**. If your preview blocks downloads,
   use the **Open text copy in new tab** / **Copy text** fallback that
   appears beside the button.
5. **Delete:** as the owner, click **Delete document**, then click again to
   confirm. As a non-owner, delete and grant controls are disabled.

## 4. Tests

```bash
node tests/app.test.mjs
```

Expected output:

```text
All tests passed (access control, import validation, feature presence).
Regression tests passed (upload, download, delete).
```

Coverage: the access-control predicate (owner / shared / unshared), import
validation rules (type, empty, size), presence of required editor features,
and regression guards for the three bugs found during manual review —
import not refreshing the editor, download being cancelled by immediate
object-URL revocation, and delete relying on blocked `confirm()` — plus the
download fallback (new-tab link, clipboard paths, data-URI fallback).

## 5. Project structure

```text
ajaia-doc-editor/
├── index.html          # Complete app: markup, CSS, vanilla JavaScript
├── README.md           # This file — setup, features, walkthrough, limits
├── ARCHITECTURE.md     # Data model, access control, trade-offs, production path
├── AI-WORKFLOW.md      # Honest note on AI use, verification, and corrections
├── SUBMISSION.md       # Deliverables checklist and submission summary
├── sample-upload.md    # Sample Markdown file for import testing
├── sample-notes.txt    # Sample plain-text file for import testing
└── tests/
    └── app.test.mjs    # Node test suite (no dependencies)
```

## 6. Priorities and deliberate scope cuts

Within a 240-minute timebox, depth on the core loop beat shallow coverage of
every Docs feature. Prioritised, in order:

1. **A coherent, working editing loop** — create → edit → autosave → reopen.
2. **A demonstrable sharing model** — owner vs. shared vs. no access, provable
   in seconds with the user switcher.
3. **File import with validation and escaping** — the product-relevant upload
   path, safe by default.
4. **Reviewer-proof delivery** — zero install, zero paid services, tests, and
   honest documentation.

Intentionally deprioritised (see `ARCHITECTURE.md` for the production path):
real authentication, a server database, real-time co-editing, comments,
version history, `.docx` import, and PDF export.

## 7. Known limitations (honest list)

- **Persistence is browser-local.** Documents live in one browser profile's
  `localStorage`; there is no server database, account sync, or multi-device
  access. Clearing site data resets the workspace to the seed documents.
- **Users are seeded demo accounts**, not real authentication. Anyone with
  the page can switch users — acceptable for evaluating the sharing model,
  not a security boundary.
- **Rich text uses `contenteditable` + `execCommand`.** It covers the brief's
  formatting set reliably, but `execCommand` is deprecated and its HTML
  output varies slightly by browser. Production would use a structured
  editor model (TipTap/ProseMirror).
- **Markdown import is basic** (H1/H2, lists, paragraphs). Links, tables,
  code blocks, and `.docx` are not supported; unsupported syntax imports as
  plain text rather than failing.
- **Download is plain text.** Formatting is not preserved in the `.txt`
  export, by design for this scope.
- **No real-time collaboration.** Two tabs can diverge; the last autosave
  wins. Presence, cursors, and conflict resolution are future work.

## 8. Next steps with another 2–4 hours

1. Extract state behind a small REST API (documents, users, grants) with
   SQLite/Postgres, keeping the same access predicate server-side.
2. Replace seeded users with real auth (email link or OAuth) and per-user
   workspaces.
3. Swap `execCommand` for TipTap/ProseMirror with a JSON document model,
   enabling reliable export (Markdown/PDF) and version history.
4. Add `.docx` import (e.g. Mammoth) and attachment support per document.
5. Add role-based sharing (viewer vs. editor), revoke access, and an audit
   trail of grants.
6. Browser-level end-to-end tests (Playwright) for the sharing and import
   flows, plus CI on every push.
