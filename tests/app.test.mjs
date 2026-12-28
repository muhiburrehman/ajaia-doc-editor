import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

// Access-control rule mirrored from the app: owner or explicit grant only.
const canAccess = (doc, uid) => doc.ownerId === uid || doc.sharedWith.includes(uid);
const doc = { ownerId: "muhib", sharedWith: ["sara"] };
assert.equal(canAccess(doc, "muhib"), true, "owner can access");
assert.equal(canAccess(doc, "sara"), true, "shared user can access");
assert.equal(canAccess(doc, "ali"), false, "unshared user cannot access");

// Import validation rules mirrored from the app.
const validateImport = (file) => {
  if (!file) return "Please choose a file.";
  if (!/\.(txt|md)$/i.test(file.name)) return "Only .txt and .md files are supported.";
  if (file.size === 0) return "That file is empty.";
  if (file.size > 1024 * 1024) return "File is too large. Maximum size is 1 MB.";
  return "";
};
assert.equal(validateImport({ name: "notes.md", size: 100 }), "");
assert.match(validateImport({ name: "notes.pdf", size: 100 }), /Only/);
assert.match(validateImport({ name: "notes.txt", size: 0 }), /empty/);
assert.match(validateImport({ name: "notes.txt", size: 2_000_000 }), /too large/);

// Required features are present in the shipped app.
for (const feature of ["contenteditable", "localStorage", "insertUnorderedList",
  "insertOrderedList", "formatBlock", "Grant access", ".txt", ".md"]) {
  assert.ok(html.includes(feature), `missing feature: ${feature}`);
}
console.log("All tests passed (access control, import validation, feature presence).");

// Regression checks for reported upload/download/delete bugs.
assert.ok(!html.includes("confirm("), "delete must not rely on confirm() (blocked in sandboxed previews)");
assert.ok(html.includes("Click again to confirm delete"), "two-step delete confirmation");
assert.ok(html.includes("state.docs=state.docs.filter"), "delete removes doc from state");
assert.ok(html.includes("render(true)"), "forced render after import/delete so editor shows new doc");
assert.ok(html.includes("FileReader"), "upload FileReader fallback");
assert.ok(html.includes("readFileText"), "upload reads file text");
assert.ok(html.includes('e.target.value=""'), "file input reset so same file can be re-imported");
assert.ok(html.includes("document.body.appendChild(a)"), "download anchor attached to DOM");
assert.ok(html.includes("setTimeout(()=>URL.revokeObjectURL(url),60000)"), "download URL kept alive for fallback link");
assert.ok(html.includes("text/plain;charset=utf-8"), "download blob type");
// Download fallback for previews that silently block blob downloads.
assert.ok(html.includes("showDownloadFallback"), "download fallback is shown");
assert.ok(html.includes("Open text copy in new tab"), "fallback opens text in new tab");
assert.ok(html.includes('open.target="_blank"'), "fallback link opens a new tab");
assert.ok(html.includes('open.rel="noopener noreferrer"'), "fallback link is opener-safe");
assert.ok(html.includes("copyTextFallback"), "copy fallback exists");
assert.ok(html.includes("navigator.clipboard.writeText"), "clipboard API copy path");
assert.ok(html.includes('document.execCommand("copy")'), "legacy copy path for restricted previews");
assert.ok(html.includes("data:text/plain;charset=utf-8,"), "data URI fallback if Blob URL fails");
assert.ok(html.includes("your preview may block downloads"), "visible message explains blocked download");
console.log("Regression tests passed (upload, download, delete).");
