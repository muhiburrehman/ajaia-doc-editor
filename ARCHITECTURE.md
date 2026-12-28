# Architecture Note — Ajaia Docs

**Candidate:** Muhib Ur Rehman · **Assessment:** Ajaia AI-Native Assessment
**Companion docs:** `README.md` (setup and walkthrough) · `AI-WORKFLOW.md` ·
`SUBMISSION.md`

This note explains what was built, why it is shaped this way, where the
boundaries are, and how it would evolve into a production system. Limitations
are stated plainly; nothing below claims a backend, real authentication, or
real-time collaboration that does not exist.

---

## 1. Design goals, in priority order

1. **Reviewer-proof delivery.** A reviewer must be able to open the product
   with zero install, zero accounts, and zero paid services. Any dependency
   or build failure would cost more than any feature it enabled.
2. **A complete core loop.** Create → edit with rich text → autosave →
   refresh → reopen, with formatting intact. A partial loop fails the brief
   no matter how polished the shell is.
3. **Provable access control.** Owner / shared / unshared must be
   demonstrable in under a minute, without sign-up friction.
4. **Safe file handling.** Import must validate and escape; export must work
   even in restricted preview environments.
5. **Honest scope.** Every cut is documented with its production replacement,
   so the trade-offs can be evaluated rather than discovered.

## 2. System shape

```text
┌──────────────────────────────────────────────────────────────┐
│ index.html (single file, no dependencies)                    │
│                                                              │
│  Markup + CSS ──► render(state) ──► DOM                      │
│       ▲                              │                       │
│       │                              ▼                       │
│  Event handlers ──► mutate state ──► persist()               │
│  (edit, share,        (single        │                       │
│   import, delete)      source of     ▼                       │
│                        truth)   localStorage                 │
│                                 "ajaia-docs-v1"              │
└──────────────────────────────────────────────────────────────┘
        ▲                                        │
        └── File import (.txt/.md)     Download .txt (Blob,
            validated + escaped         with new-tab/copy fallback)
```

- **One static file** (`index.html`) containing markup, CSS, and vanilla
  JavaScript. No framework, bundler, package install, or server.
- **Unidirectional flow:** user events mutate one `state` object, then
  `persist()` serialises it and `render()` repaints from it. There is no
  second copy of document data hidden in the DOM — the editor surface is
  written back into state on every autosave.
- **Why not React/Next.js here?** They are my primary stack, but for a
  240-minute assessment the dominant risk is delivery friction (install,
  build, hosting configuration), not component complexity. A single file
  deploys to any static host unchanged and cannot break because of a
  dependency. The state shape and access predicate below are deliberately
  framework-agnostic and port directly.

## 3. Data model

```js
state = {
  currentUserId: "muhib",
  docs: [
    {
      id: "doc-welcome",          // stable unique id
      title: "Welcome to Ajaia Docs",
      ownerId: "muhib",           // exactly one owner
      sharedWith: ["sara"],       // explicit grants, user ids
      content: "<h1>Welcome</h1>…", // editor HTML
      updatedAt: 1735689600000    // epoch ms, drives list ordering
    }
  ]
}

USERS = [
  { id: "muhib", name: "Muhib Ur Rehman", email: "muhiburrehman5757@gmail.com" },
  { id: "sara",  name: "Sara Khan",       email: "sara@example.com" },
  { id: "ali",   name: "Ali Ahmed",       email: "ali@example.com" }
]
```

- The whole state is serialised to `localStorage` under one versioned key,
  `ajaia-docs-v1`. The version suffix is the migration hook: a future schema
  change ships as `ajaia-docs-v2` with a one-time transform instead of
  corrupting existing workspaces.
- On first load (or if stored data is unreadable), seed data is created: two
  documents chosen so both directions of sharing are visible immediately —
  one owned by Muhib and shared with Sara, one owned by Sara and shared with
  Muhib.
- `persist()` is wrapped in `try/catch`: if `localStorage` is unavailable
  (some sandboxed previews), the app continues in memory rather than
  crashing. The trade-off — data loss on refresh in that environment — is
  preferable to a blank page, and the UI still states where saving happens.

## 4. Access control

One predicate is the single authority for visibility and editing:

```js
canAccess(doc, uid) = doc.ownerId === uid || doc.sharedWith.includes(uid)
```

Enforcement is layered, not cosmetic:

| Action | Rule | Enforced where |
|---|---|---|
| See document in list | `canAccess` | List renders only passing documents; unshared users cannot learn a document exists |
| Open / edit | `canAccess` | `activeDoc()` re-checks access; switching users clears the active document |
| Grant access | Owner only | Button disabled for non-owners **and** handler re-checks `doc.ownerId === currentUserId` |
| Delete | Owner only | Same dual enforcement, plus inline two-step confirmation |

This mirrors how a server would authorise: the UI hint (disabled control) is
never the security decision; the handler check is. In production the same
predicate moves server-side (see §8) — the client check remains only as UX.

**Honest boundary:** with seeded users and client-side state, this is a
*model* of access control for evaluation, not a security boundary. Anyone
with the page can switch users or read `localStorage`. That is stated in the
README so reviewers evaluate the model, not a false claim.

## 5. Editing and autosave

- The editor is a `contenteditable` region. Toolbar actions use
  `document.execCommand` (`bold`, `italic`, `underline`,
  `insertUnorderedList`, `insertOrderedList`, `undo`, `redo`) and
  `formatBlock` (`h1`, `h2`, `p`) — exactly the brief's formatting set, with
  no editor library to load or license.
- Title and body input share one debounced save path (350 ms): write title +
  editor HTML + `updatedAt` into state, persist, show *Saved <time>*, and
  re-render the list. Debouncing keeps typing responsive while bounding
  `localStorage` writes.
- `render(force)` distinguishes background re-renders (which must not steal
  focus or overwrite the field being typed in) from navigation renders
  (document switch, import, delete, user switch), which force title and
  editor to the newly active document. This distinction was a real bug
  found in manual testing — an imported document became active while the old
  content stayed on screen — and is now covered by regression tests.
- **Trade-off:** `execCommand` is deprecated and produces slightly different
  HTML across browsers. For this scope it is dependable and dependency-free;
  the production replacement is a structured document model
  (TipTap/ProseMirror JSON), which also unlocks reliable export, comments,
  and operational-transform/CRDT collaboration.

## 6. File import and export

### Import (`.txt` / `.md`, max 1 MB)
1. **Validate before reading:** file present, extension in {`.txt`, `.md`},
   non-empty, ≤ 1 MB. Each failure has a specific, visible message
   (“Only .txt and .md files are supported.”, “That file is empty.”,
   “File is too large. Maximum size is 1 MB.”).
2. **Read** via `file.text()`, falling back to `FileReader` where needed.
   Whitespace-only content is rejected as unreadable.
3. **Escape, then convert:** every line is HTML-escaped *before* Markdown
   conversion (`#`/`##` → headings, `-`/`*` → list items, otherwise
   paragraphs). A crafted file containing `<script>` imports as visible
   text, never as markup. This ordering — escape first, generate only
   known-safe tags — is the security-critical detail.
4. **Open immediately:** the imported document becomes active with a forced
   render and a success message; the file input is always reset so the same
   file can be re-imported.

### Export (Download `.txt`)
- Standard path: build a `text/plain;charset=utf-8` Blob (title + plain-text
  body), attach a temporary anchor with a sanitised filename, click it.
- **Preview-proofing:** some sandboxed iframes silently block blob
  downloads, and revoking the object URL immediately can cancel a download
  that did start. The object URL is therefore kept alive for 60 seconds and
  a visible fallback is always shown beside the button:
  **Open text copy in new tab** (`target="_blank"`, `rel="noopener
  noreferrer"`) and **Copy text** (Clipboard API, falling back to a legacy
  textarea copy for restricted contexts). If Blob creation itself fails, a
  `data:` URI fallback is used. The user is never left with a dead button
  and no explanation.

## 7. Priorities, trade-offs, and what was cut

| Decision | Chosen | Alternative | Why |
|---|---|---|---|
| Delivery | Single static file | React/Next.js app + API | Zero install/hosting risk inside 240 minutes; state model ports unchanged |
| Persistence | `localStorage` | SQLite/Postgres + server | Brief allows documented local storage; server adds deploy/auth failure modes |
| Identity | Seeded users + switcher | Real auth | Sharing model must be evaluable instantly; auth would gate the demo |
| Editor | `contenteditable`/`execCommand` | TipTap/ProseMirror | No dependency or licence; covers required formatting; model upgrade documented |
| Import | `.txt`/`.md`, basic Markdown | `.docx` (Mammoth) | Product-relevant, safe escaping story, sample files included |
| Sharing roles | Owner vs. editor grant | Viewer/editor/admin roles | One clear rule, provable; roles are the first extension (§8) |
| Collaboration | None (last save wins) | Yjs/CRDT real-time | Explicitly stretch in the brief; core loop first |

Cut entirely, deliberately: comments/suggestions, version history, presence
indicators, PDF export, attachments, search, folders, and notifications.
Each is listed in the README's next steps rather than half-built.

## 8. Production path

The architecture is shaped so each local stand-in has a named replacement:

1. **API + database.** `state.docs` becomes `documents` and `grants` tables;
   `persist()` becomes `PATCH /documents/:id`; the `canAccess` predicate
   becomes a server-side authorisation check on every read/write. Client
   checks remain as UX only.
2. **Real authentication.** Seeded `USERS` become accounts (email link or
   OAuth); `currentUserId` comes from a session, never from a switcher.
3. **Structured editor.** TipTap/ProseMirror JSON replaces stored HTML,
   enabling schema-validated content, Markdown/PDF export, comments, and
   version history.
4. **Real-time collaboration.** Yjs (CRDT) over WebSockets with presence;
   autosave becomes continuous sync with conflict-free merging.
5. **Richer sharing.** Viewer/editor roles, revoke, expiring links, and an
   audit log of grants — the current `sharedWith` array generalises to a
   grants table with a `role` column.
6. **Hardening.** Server-side HTML sanitisation on write, rate limits,
   upload scanning for `.docx`/attachments, Playwright end-to-end tests in
   CI, and error reporting.

## 9. Testing strategy

`node tests/app.test.mjs` (no dependencies) verifies:

- The access predicate for owner, shared, and unshared users.
- Import validation: valid `.md` accepted; wrong type, empty, and oversized
  files rejected with the right messages.
- Presence of required features in the shipped file (editor, lists, heading
  blocks, sharing, persistence).
- Regression guards for bugs found by manual review: forced render after
  import, two-step delete without `confirm()`, DOM-attached download anchor,
  delayed object-URL revocation, and the full download fallback chain
  (new-tab link, clipboard paths, data-URI fallback, explanatory message).

What tests do **not** cover, honestly: real browser rendering, actual file
download behaviour in each browser/preview, and multi-tab behaviour. Those
were checked manually; Playwright coverage is the documented next step.
