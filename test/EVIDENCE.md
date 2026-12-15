# Smoke evidence

Completed browser-level smoke results, newest first. The selftest suite proves
rule CONSTRUCTION; this file is the record of what was observed on the WIRE.

A run is only evidence if it names the build and the browser. "Tested on
Chrome" is a claim. The tables below are the format: environment, procedure
reference, per-step observation, and the raw timestamps the observation came
from.

---

# AR-06b — a Grant for a public suffix on Chrome 158 (2026-12-15)

What Chrome does when HeaderWright's Grant button asks for `com` or `co.uk`.
Predictions frozen in `test/RUNBOOK-2026-12-14-ar06b-observation.md` at
`820592c` before Chrome opened; verdicts in its Outcomes section. This entry is
what was observed. No code changed.

### Environment

| | |
|---|---|
| Build | main's `extension/` at `820592c` (code as at `0de9321`, the published v0.4.0), loaded UNPACKED from `~/headerwright/extension`; all 19 files hash-identical to the tag |
| Extension ID | `khjeofpciphjaclledledepfppaiicnf` |
| Also installed | nothing; Google Docs Offline removed first |
| Profile | `hw-ar06b`, `Profile 28`, new, signed out |
| Chrome | **158.0.8127.108** (arm64); a Chrome update was pending and not applied |
| OS | macOS 27.0.1 (26A434) |
| Tree | `820592c`, `728 checks, 273 mutation scenarios, 7 gates` |
| When | 2026-12-15 11:10–11:45 CT, no breaks |

### What was seen

| step | observed |
| --- | --- |
| Save of a profile on `com` | accepted (AR-06); no dialog; *Access needed for com (and its subdomains)…*, **Grant access to com** |
| Grant for `com` | Chrome's dialog: **Read and change all your data on all websites** |
| Allow | `getAll()` = `*://*.com/*`, `*://com/*`, exactly as asked: no refusal, no widening |
| Site access | **On all sites** |
| Save of a profile on `co.uk`, Grant | a second dialog, the same all-websites line, though Site access already read On all sites |
| Allow | the four origins asked for, exactly |
| Delete both profiles | grants `[]`, rules `[]` |
| Site access afterwards | **still On all sites** |

**No counted prediction was wrong:** all nine held.

### What it settles

- **Chrome does not guard a public-suffix grant.** It warns "all websites"
  and grants as asked, through `optional_host_permissions: ["*://*/*"]`.
- **HeaderWright's words understate it.** The button names `com`, the card
  says *(and its subdomains)*, and the store Description says the prompt is
  for *that domain and its subdomains only*. Only Chrome's dialog tells the
  truth (FINDING-057).
- **After the extension releases the grant, Chrome still shows On all
  sites,** and its granted set keeps the origins (FINDING-056). By sitting C's
  rule a later Grant for `com` would be silent; not tried.

### Not read

- Whether a registered rule on `com` changes requests: the toggle stayed Off
  (AB4), and HeaderWright does not inspect traffic.
- A second Grant for `com` after the release.

---

# The v0.4.0 sitting — the Grant control on Chrome 158 (2026-12-12 to 2026-12-14)

AR-04's Grant control and AR-13a, run in a real browser. The predictions
were frozen in `test/RUNBOOK-2026-12-12-v040-sitting.md`, committed at
`90b20b5` before Chrome opened. Its Outcomes section gives a verdict per
prediction and every departure. This entry is what was observed.

### Environment

| | |
|---|---|
| Build | main's `extension/` at `90b20b5` (code as at `b4c95e0`), loaded UNPACKED from `~/headerwright/extension`; manifest `0.3.0`; all 19 files hash-identical to the runbook's list |
| Extension ID | `khjeofpciphjaclledledepfppaiicnf` (the unpacked ID for that path) |
| Also installed | nothing. Google Docs Offline, Chrome's default, was removed first |
| Profile | `hw-v040`, `Profile 27`, new for this sitting, signed out |
| Chrome | **158.0.8127.108**, read on `chrome://version` in this profile before any row. A Chrome update was waiting from Row D on and was not applied |
| OS | not re-read for this sitting; dark mode |
| Instruments | none (SV3): a grant shows as a registered rule in the card's table and in `getDynamicRules()` |
| Tree | `90b20b5`, `728 checks, 273 mutation scenarios, 7 gates` |
| When | 2026-12-12 15:30 CT to 2026-12-14 09:15 CT, breaks 16:19–17:17 CT and 18:01 CT (12-12) to 09:06 CT (12-14), Chrome left open throughout |

### What was seen

| step | observed |
| --- | --- |
| Save of `probe` on `hw.test`, no DevTools attached | **no dialog**; the popup stayed open; the card: `Off — nothing registered`, *Access needed for hw.test (and its subdomains). Header changes won't apply on that domain until you grant access.*, **Grant access to hw.test**, a gray chip; `0/1 domain granted` |
| Enter, straight after a Save | Chrome's dialog, *Read and change your data on all hw.test sites and hw.test*; the popup closed. On the first try Enter did nothing because the operator had left Chrome's window; on the redo (Edit, Save, Enter) it worked |
| After Allow | the line and button gone, the chip green, `1/1 domain granted`; toggle ON gave the Header rules table and `registered 1`, badge `ON`. Grants `*://*.hw.test/*`, `*://hw.test/*`; one rule for `["hw.test"]` |
| Adding `other.test` to a granted profile | no dialog; the table stays; the line and button for `other.test` alone; `1/2 domains granted · registered 1` |
| Grant for `other.test` | the dialog named `other.test` alone. Allow was clicked by mistake |
| `other.test` removed from the console, then Grant again | **no dialog: granted silently** (FINDING-056) |
| Grant for a never-approved `deny.test`, then Deny | the popup unchanged, the line and button still there, no notice: a decline is silent. Grants unchanged |
| Site access on `chrome://extensions` | `*://*.hw.test/*` and `*://*.other.test/*` listed alike; `other.test` revoked by the extension, `deny.test` absent |
| Import of `hw-v040-import.json`, Replace | an inline confirmation; no dialog; `imported` shows the access line and button for `import.test`; no grant added. Footer amber `… · 1 not registered`, badge `!` |
| Request for `stale.test` from the console, Allow | the dialog named `stale.test`; within two seconds the grant was gone, and the worker logged `HeaderWright: revoking 2 host grant(s) no profile references — *://*.stale.test/*, *://stale.test/*` |
| Delete both profiles | the empty list, no notice; grants `[]`, rules `[]` |

**No counted prediction was wrong:** all sixteen held. Two departures, the
A-3 redo and Row B's accidental Allow, are recorded in the Outcomes section.

### Observed, and not predicted

- **The soft revoke (FINDING-056).** `chrome.permissions.remove()` takes an
  origin out of the extension's active set only. A later
  `permissions.request()` for it is granted without a dialog, and Site
  access keeps listing it.
- **Focus.** After Save, the Grant button showed a focus ring in Row B's and
  the deny.test screenshots, but not in A-2's. Enter reaches the popup only
  while Chrome's window has focus.
- **The worker's log line shows in an extension page's console too:** the
  `stale.test` revoke line appeared in the popup tab's DevTools, attributed
  to `sw.js:428`, before the worker's own DevTools was opened, and it was
  in the worker's console when that was opened afterwards.
- **After Import, the footer turns amber** with `1 not registered`, and the
  badge shows an amber `!`: v0.3.0's warning for a profile with no
  registered rule.
- **The granted chip uses a monospace font;** the ungranted chip doesn't.

### Not read

- The failed-removal notice (SV9): container evidence only (C7, C8).
- The OS version for this sitting.
- The popup DevTools' Issues count read 1, then 5 with the editor filled.
  It was not opened.

---

# GATE-0e — the published v0.3.0 in a clean profile (2026-12-11)

The release gate for v0.3.0, a new row as GATE-0b to GATE-0d were (G1's
precedent). The predictions were frozen in
`test/RUNBOOK-2026-12-11-gate0e-v030.md`, committed at `ed13ca6` before
Chrome opened. Its Outcomes section gives a verdict per prediction and every
departure from the file. This entry is what was observed. The sitting ran on
2026-12-11 in UTC and in CT alike, and is the first HeaderWright sitting on
Chrome 158.

### Environment

| | |
|---|---|
| Build | the Chrome Web Store's v0.3.0, installed from the public listing. Its 14 code files are byte-identical to tag `v0.3.0` = `721e4e7`, its 4 icons pixel-identical, and its manifest equal by content (below) |
| Extension ID | `ooapgilielelobkkcdlnkenkflbnnmhi` (the STORE ID) |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.3.0`; no Errors button |
| Also installed | nothing. Google Docs Offline, Chrome's default, was removed before install |
| Profile | `hw-gate0-v030`, `Profile 25`, new for this sitting, signed out |
| Chrome | **158.0.8127.108** (Official Build) (arm64), revision `5ff9b21a37fbc784561076fb23670ae4694bb605-refs/branch-heads/8127@{#2964}`, read on `chrome://version` in `Default` before the runbook was written, and in this profile before any row and again after the first break |
| OS | macOS 27.0.1 (26A434) |
| Instruments | oracle pid 79409, build `c098c223e3b1`; initiator pid 79411, build `1e6dc8fd662c`; both started from `ed13ca6` in the background (L2), logs in `~/hw-gate0e-logs/`; PREFLIGHT PASSES, twice |
| Tree | `ed13ca6`, `tree: 700 checks, 270 mutation scenarios, 7 gates` |
| Developer mode | ON, for inspecting only |
| When | 2026-12-11 10:23 to 15:28 CT (16:23 to 21:28 UTC), with two breaks, 11:09 to 12:19 CT inside S-5 and 12:30 to 14:58 CT after it. Clock times are the send times of the operator's messages |

### Build identity: what Chrome actually runs

Every file was fetched from inside the popup (`chrome.runtime.getURL`) and
hashed with `crypto.subtle`. Identity is the E3 rule.

- **All 14 code files matched the tag byte for byte.** Three of them,
  `lib/readback.js`, `popup.html` and `popup.js`, differ from v0.2.4's, so
  this also rules out the previous release.
- **All 4 icons are pixel-identical to the tag's, and none byte-identical.**
  The tag's icons were fetched from GitHub at `721e4e7`, status 200, their
  bytes hash-checked. 0 differing pixels in all four, equal sizes. Chrome
  re-encodes icons at install, as it did for v0.2.1 to v0.2.4.
- **The installed manifest equals the tag's by content (Q4a).** The tag's
  `manifest.json` was fetched from GitHub at `721e4e7`, status 200,
  hash-checked. Every one of its keys has the same value in
  `chrome.runtime.getManifest()`, and the installed manifest's only extra
  keys are `key` and `update_url`. `minimum_chrome_version` reads `116`.
- **The worker's sync record cannot tell this release from the last.**
  `hw:sync` carried revision `69709b56` for both desired and applied, as
  v0.2.4's does; `lib/status.js` is unchanged.

### Starting state

Only `hw:sync` in storage, `state 'paused'`, `activeRuleCount 0`. No
origins, no rules. The master toggle OFF. *No profiles yet. Add one to start
setting headers on a site.*; footer `0 profiles · 0/0 domains granted ·
paused`; label and badge `OFF`. The footer line compared by its bytes.

### The row

| step | observed |
| --- | --- |
| Fill `probe` on `hw.test`: request `X-HW-Probe` set `present`, response `X-HW-Oracle` set `rewritten` | both names shown whole on their own lines; *Showing unsaved changes.* shown while typing; the form checked from the console. The stored draft: one, under `new`, version 2, no base, holding the form as checked |
| Close DevTools, reopen | the popup was closed by the operator before it was read, so whether 158 keeps it open when DevTools closes was not seen. Reopened, it showed the empty list with no marker |
| **Add profile** | *New profile*, *Showing unsaved changes.* with **Revert to saved**, and the form as checked |
| Save, with no DevTools attached | the permission dialog named `hw.test` (*Read and change your data on all hw.test sites and hw.test*), and **the popup closed**. Allowed |
| Card after Allow | `Off — nothing registered`, no table, green chip, `1 profile · 1/1 domain granted · paused` |
| Toggle ON | **a table captioned *Header rules***, heads *Type*, *Action*, *Header*, *Value*, rows `req` `set` `X-HW-Probe` `"present"` and `res` `set` `X-HW-Oracle` `"rewritten"`, neither cut; `registered 1`; badge `ON` |
| The table, footer and popup width, from the console | equal to the prediction byte for byte, by a direct comparison: width `480`, the caption, the heads, both rows, no old-style lines, the footer, hover text `""`, label `On` |
| `getDynamicRules()` | one rule, id 1, priority 1, `requestDomains ["hw.test"]`, 15 resource types, `modifyHeaders`, exactly those two entries. **Agrees with the table** |
| Grants | `*://*.hw.test/*`, `*://hw.test/*` |
| Drafts after Save | `{}` |
| Request wire, same-origin `http://hw.test:8790/` | `SAME-ORIGIN`; **`x-hw-probe: "present"`** |
| Response wire, `http://hw.test:8787/` plain case, no service worker registered | **`MODIFIED — 1 changed, 0 removed, 0 added`**; `x-hw-oracle` `baseline` → `rewritten`; `x-hw-removable` and `x-hw-second` unchanged |
| Initiator negative control, `http://nothw.test:8790/` | fetch succeeded (`servedBy` `hw.test`); `CROSS-ORIGIN`, initiator `http://nothw.test:8790`; **`x-hw-probe` ABSENT**, not in `allReceivedNames` |
| Close-out | the same rule and grants: nothing in the wire rows wrote anything |

**No counted prediction was wrong:** all fifteen held. A-P0b was not run, and
A-P6b's comparison line as written read `false` because `$_` no longer held
the block's result; its value held by a direct comparison.

**Chrome 158 behaves as 154 did** wherever it was seen: the install dialog,
the auto-pin, Site access word for word, the permission dialog word for
word, and the popup closing when that dialog opens.

**The fifth store release with wire evidence.** Both sides apply, and the
initiator requirement (HW-V6-01) behaves on the v0.3.0 store build exactly
as on v0.2.1's to v0.2.4's.

### Observed, and not predicted

- **Chrome 158 pins a newly installed extension by itself,** with *Pin new
  extensions to Toolbar* on in a new profile, as 154 did.
- **The paste into DevTools needed no `allow pasting`** in this new profile.
- **A new profile's draft notice shows while typing:** *Showing unsaved
  changes.* and **Revert to saved** appeared before the popup was ever
  closed.
- **A comparison line depends on nothing being run, and the console not
  being cleared, between it and its block.** A direct comparison of the
  expression does not.

### Not read

- The popup's DevTools Issues count read 1, and 9 with the editor filled;
  the oracle tab's DevTools showed 1 error and 4 warnings. None was opened.
- Chrome's "has been added" note after install was not in the screenshot.
- Whether the console was cleared before A-P6b's comparison line, and
  whether S-5's console was cleared or reopened across the first break.

---

# The UI-05a sitting — v0.3.0's browser rows on Chrome 154 (2026-10-14 to 2026-10-16)

The browser rows UI-05a's code left `fixed-unverified`: UI-05a, the header
rules table in a 480 px popup, and UI-09, FINDING-054's collapsed spaces. The
predictions were frozen in `test/RUNBOOK-2026-10-14-ui05a.md`, committed at
`1ef5f9d` before Chrome opened for the sitting. Its Outcomes section gives a
verdict per prediction and every departure from the file. This entry is what
was observed. The sitting ran from 2026-10-14 to 2026-10-16 in UTC and in CT
alike; every counted reading was taken on 2026-10-15 in UTC.

### Environment

| | |
|---|---|
| Build | main's `extension/` at `e248dbc` (unchanged at `1ef5f9d`), loaded UNPACKED from `~/headerwright/extension`. All 19 files byte-identical to `e248dbc`, hashed from inside the popup. Not a release: the manifest reads `0.2.4` |
| Extension ID | `khjeofpciphjaclledledepfppaiicnf`, derived from the folder's path, as predicted. A first load from another folder, `~/Downloads/headerwright-main/extension`, read `ddgomchkggjoehcoeibmmnfaakjanmce`, that path's ID, and was removed before its popup opened (UV11) |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.2.4`; no Errors button; `minimum_chrome_version` read as `116` |
| Also installed | nothing. Google Docs Offline was removed before the load |
| Profile | `hw-ui05a`, `Profile 22`, new for this sitting, signed out |
| Chrome | **154.0.8037.98** (Official Build) (arm64), revision `b859317bf11f6be47f9b7799ec690a0a42a1fb33-refs/branch-heads/8037@{#1674}`, read on `chrome://version` in `Default` before the runbook was written, in `hw-ui05a` before any row, and again after each long pause. An update was downloaded during the sitting and not applied |
| OS | macOS 26.5.2 (25F84) |
| Fonts and scrollbars | measured on the Mac before the runbook was frozen (UV5): SF Mono advances 6.924 px a character at 11.5 px, as DejaVu Sans Mono does in the container; overlay scrollbars (0 px), in `Default` and in the popup |
| Instruments | none (UV3): no row reads the wire |
| Tree | `1ef5f9d`, `tree: 700 checks, 270 mutation scenarios, 7 gates`, in 166 seconds |
| When | 2026-10-14 15:16 CT (20:16 UTC) to 2026-10-15 09:25 CT (14:25 UTC), with pauses of about 3¼ hours (16:16 to 19:33) and 12 hours (20:03 to 07:59); END-1 reported on 2026-10-16 at 16:10 CT. Clock times are the send times of the operator's messages, or a block's `read at` line |

### The fixtures

`probe` on `hw.test`, response `Access-Control-Allow-Origin` set `*`, typed by
hand, checked from the console (the first check caught the name typed into the
value field) and saved through the permission dialog: *Read and change your
data on all hw.test sites and hw.test*. Then, written from the popup's console
and each rule read back with `getDynamicRules()` before any card was read:
"Billing sandbox", the design's mock card (request `Authorization` set
`Bearer eyJhbGciOiJIUzI1NiJ9.dXJl`, request `X-Forwarded-For` append
`203.0.113.7`, request `Cookie` remove, response `Cache-Control` set
`no-store, max-age=0`, response `X-Frame-Options` remove); "Long name", request
`X-HeaderWright-A-Very-Long-Custom-Header-Name-For-Testing` set `v`; "Spaces",
request `X-Pad` set `  padded  ` and `X-Gap` set `a  b`; and "Ungranted" on
`ui05a-ungranted.test`, never granted. Chrome registered four rules, the
append's name as `x-forwarded-for` (AR-23), and skipped "Ungranted": footer
`5 profiles · 1/2 domains granted · registered 4 · 1 not registered`, hover
`Not registered: profile 5`.

### UI-05a: the header rules table in a 480 px popup

Every text below was compared in the popup's console by its bytes, with a
`` $_ === String.raw`…` `` line that read `true`, not read from a screenshot.

| claim | observed |
| --- | --- |
| the frame | the popup 480 px wide |
| the mock card's table | caption `Header rules`; heads `Type`, `Action`, `Header`, `Value`, each `th` with `scope` `col`; rows `req set Authorization "Bearer eyJhbGciOiJIUzI1NiJ9.dXJl"`, `req append x-forwarded-for "203.0.113.7"`, `req remove Cookie —`, `res set Cache-Control "no-store, max-age=0"`, `res remove X-Frame-Options —`; the table 422 px |
| the widths, in the Mac's fonts | columns 37.8, 52.5, 114.9 and 215.8 px; the Value cell 205 px of room, 29 characters; the card 251.3 px; the footer one line. Equal to the `about:blank` measurement taken before the runbook was frozen |
| names never cut | all nine names on the cards whole in their cells; the 57-character name in a 200 px block on 3 lines (48.3 px), its column 211.0 px |
| one cut value | Authorization's value alone wider than its cell, carrying `cut` and `tabindex="0"`, ending in a painted `…` (screenshot); every value that fits with neither, and no `…` on any other card |
| hover | pointing at the cut value opened the popover with the cell's exact text, `"Bearer eyJhbGciOiJIUzI1NiJ9.dXJl"`, its top at the cell's bottom and its left at the table's, within 1 px |
| Tab | from the title to Add profile: the toggle, then each card's Edit and Delete, with one more stop, the cut value, between "Billing sandbox"'s Delete and "Long name"'s Edit, then the ungranted chip and Add profile; the popover open with the cell's exact text on that stop and closed at every other |
| the notes | toggle off: every card `Off — nothing registered`, no table; on again, in the same page: the four tables back with no note, and "Ungranted" `No rule registered for this profile` with no table |

`probe`'s card carried `Access-Control-Allow-Origin` whole in its Header
column (`SMOKE.md` row 16.5). Rows 16.9 and 16.10 were run in substance on the
mock card's value rather than on 16.9's `X-HW-Long`.

### UI-09: FINDING-054, the spaces painted

On "Spaces", each Value cell's `innerText` equalled its `textContent`:
`"  padded  "` and `"a  b"`, two spaces at each edge and two between. A
screenshot showed the gaps.

### Observed, and not predicted

- **The popover opened and closed ten times during the hover step,** each time
  with the cell's exact text and placement, while the list scrolled about 75 px
  under the pointer (UI05A-P6b, recorded, was wrong as worded; it predicted one
  pair).
- **With DevTools attached, the popup stayed open behind the permission
  dialog** and showed the partial footer `1 profile · 0/1 domain granted ·
  registered 0 · 1 not registered`, as in the s5 sitting.
- **Clearing the console empties `$_`:** a `$_ ===` line run after a clear
  read `false` (PRE-6's first run). Shown in Chromium 141 through the protocol;
  the clear button is taken to do the same.
- On an unpacked load in this profile, Details showed *Allow access to file
  URLs* and *Collect errors* on.

### Read, not counted

- **DevTools' Issues panel**, with the list showing and after the popover had
  opened and closed: one kind, *No label associated with a form field*, 1
  affected resource; 0 errors, 0 warnings. The same kind as the s5 sitting's
  list view: AR-19's Issues did not change with the table (UA7).

**Every counted prediction held:** all twelve. UI-05a and UI-09 move to
`verified`.

---

# GATE-0d — the published v0.2.4 in a clean profile (2026-10-13)

The release gate for v0.2.4, a new row as GATE-0b and GATE-0c were (G1's
precedent). The predictions were frozen in
`test/RUNBOOK-2026-10-13-gate0d-v024.md`, committed at `b34cc00` before
Chrome opened. Its Outcomes section gives a verdict per prediction and every
departure from the file. This entry is what was observed. The sitting ran on
2026-10-13 in UTC and in CT alike.

### Environment

| | |
|---|---|
| Build | the Chrome Web Store's v0.2.4, installed from the public listing. Its 14 code files are byte-identical to tag `v0.2.4` = `f86f18b`, its 4 icons pixel-identical, and its manifest equal by content (below) |
| Extension ID | `ooapgilielelobkkcdlnkenkflbnnmhi` (the STORE ID) |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.2.4`; no Errors button; Source *Chrome Web Store* |
| Also installed | nothing. Google Docs Offline, Chrome's default, was removed before install |
| Profile | `hw-gate0-v024`, `Profile 21`, new for this sitting, signed out |
| Chrome | **154.0.8037.98** (Official Build) (arm64), revision `b859317bf11f6be47f9b7799ec690a0a42a1fb33-refs/branch-heads/8037@{#1674}`, read on `chrome://version` in `Default` before the runbook was written, and in this profile before any row and again after the pause |
| OS | macOS 26.5.2 (25F84) |
| Instruments | oracle pid 67813, build `c098c223e3b1`; initiator pid 67814, build `1e6dc8fd662c`; both started from `b34cc00` in the background (L2), logs in `~/hw-gate0d-logs/`; PREFLIGHT PASSES, twice |
| Tree | `b34cc00`, `tree: 668 checks, 239 mutation scenarios, 7 gates`, in about 148 seconds |
| Developer mode | ON, for inspecting only |
| When | 2026-10-13 13:07 to 18:24 CT (18:07 to 23:24 UTC), with one pause, 13:57 to 17:28 CT, before the install. Clock times are the send times of the operator's messages |

### Build identity: what Chrome actually runs

Every file was fetched from inside the popup (`chrome.runtime.getURL`) and
hashed with `crypto.subtle`. Identity is the E3 rule, planned from the start.

- **All 14 code files matched the tag byte for byte:** the worker, the
  eleven `lib/` files, `popup.html` and `popup.js`. Eight of them differ from
  v0.2.3's, one of them, `lib/budget.js`, new in v0.2.4, so this also rules
  out the previous release.
- **All 4 icons are pixel-identical to the tag's, and none byte-identical.**
  The tag's icons were fetched from GitHub at `f86f18b`, status 200, with
  their bytes hash-checked. 0 differing pixels in all four, equal sizes.
  Chrome re-encodes icons at install, as it did for v0.2.1 to v0.2.3.
- **The installed manifest equals the tag's by content (Q4a).** The tag's
  `manifest.json` was fetched from GitHub at `f86f18b`, status 200,
  hash-checked. Every one of its keys has the same value in
  `chrome.runtime.getManifest()`, permissions included, and the installed
  manifest's only extra keys are `key` and `update_url`.
  **`minimum_chrome_version` reads `116`** (S5-D4), where v0.2.3's read
  `101`.
- **The worker's sync record agrees and cannot tell this release from the
  last.** On first install `hw:sync` carried revision `69709b56` for both
  desired and applied. `lib/status.js` changed in v0.2.4 only in its strings
  and comments, so v0.2.3 writes the same value. The stored draft's
  `version` 2 is also v0.2.3's.

### Starting state

Only `hw:sync` in storage, `state 'paused'`, `activeRuleCount 0`. No
origins, no rules. **A fresh install's master toggle is OFF.** *No profiles
yet. Add one to start setting headers on a site.*; footer `0 profiles · 0/0
domains granted · paused`; label and badge `OFF`.

### The row

| step | observed |
| --- | --- |
| Fill `probe` on `hw.test`: request `X-HW-Probe` set `present`, response `X-HW-Oracle` set `rewritten` | both names shown whole on their own lines (UI-03); one typing slip (`rewwritten`) seen and corrected before the check; the form checked from the console. The stored draft: one, under `new`, version 2, no base, holding the form as checked |
| Close DevTools, close the popup, reopen (L1 as restated, Q1) | **the popup stayed open when its DevTools closed**, and closed on a click on the page. Reopened, it showed the empty list with no marker |
| **Add profile** | *New profile*, *Showing unsaved changes.* with **Revert to saved**, and the form as checked |
| Save, with no DevTools attached | the permission dialog named `hw.test` (*Read and change your data on all hw.test sites and hw.test*), and **the popup closed**. Allowed |
| Card after Allow | `Off — nothing registered`, green chip, `1 profile · 1/1 domain granted · paused` |
| Toggle ON | `req · set · X-HW-Probe → "present"`, `res · set · X-HW-Oracle → "rewritten"`; **`registered 1`** (GATE-0c read `applying 1`); badge `ON` |
| The card and footer, from the console | equal to the prediction byte for byte: the two lines, `1 profile · 1/1 domain granted · registered 1`, hover text `""`, label `On` |
| `getDynamicRules()` | one rule, id 1, priority 1, `requestDomains ["hw.test"]`, 15 resource types, `modifyHeaders`, exactly those two entries. **Agrees with the card** |
| Grants | `*://*.hw.test/*`, `*://hw.test/*` |
| Drafts after Save | `{}` |
| Request wire, same-origin `http://hw.test:8790/` | `SAME-ORIGIN`; **`x-hw-probe: "present"`** |
| Response wire, `http://hw.test:8787/` plain case, no service worker registered | **`MODIFIED — 1 changed, 0 removed, 0 added`**; `x-hw-oracle` `baseline` → `rewritten`; `x-hw-removable` and `x-hw-second` unchanged |
| Initiator negative control, `http://nothw.test:8790/` | fetch succeeded (`servedBy` `hw.test`); `CROSS-ORIGIN`, initiator `http://nothw.test:8790`; **`x-hw-probe` ABSENT**, not in `allReceivedNames` |
| Close-out | the same rule and grants: nothing in the wire rows wrote anything |

**No prediction was wrong:** all fifteen counted predictions held, and every
recorded one.

**The popup closed on the permission dialog again,** with no DevTools
attached, as in GATE-0c: the second store gate on Chrome 154 to see it.

**The fourth store release with wire evidence.** Both sides apply, and the
initiator requirement (HW-V6-01) behaves on the v0.2.4 store build exactly
as on v0.2.1's, v0.2.2's and v0.2.3's.

### Observed, and not predicted

- **Chrome 154 still pins a newly installed extension by itself,** with
  *Pin new extensions to Toolbar* on in a new profile.
- **The paste into DevTools needed no `allow pasting`** in this new profile.
- **`lsof` exits 1 whenever any port it is asked about has no listener,**
  even with another port listening (shown in the container before the port
  check was handed over); the port check reads the absence of output.

### Not read

- The popup's DevTools Issues count read 1, and 9 with the editor open; the
  oracle tab showed 1 error. Neither was opened.
- Chrome's "has been added" note after install was not in the screenshot.

---

# The s5 sitting — v0.2.4's browser rows on Chrome 154 (2026-10-10 to 2026-10-12)

The browser rows S5-D9 left `fixed-unverified`: UI-04, UI-03, DR-02, AR-16
(DR-01b with it) and F-045. The predictions were frozen in
`test/RUNBOOK-2026-10-10-s5.md`, committed at `4b9c28a` before Chrome opened.
Its Outcomes section gives a verdict per prediction and every departure from
the file. This entry is what was observed. The sitting ran from 2026-10-10 to
2026-10-12 in UTC and in CT alike.

### Environment

| | |
|---|---|
| Build | main's `extension/` at `bcebae3` (unchanged at `4b9c28a`), loaded UNPACKED from `~/headerwright/extension`. All 19 files byte-identical to `bcebae3`, hashed from inside the popup. Not a release: the manifest reads `0.2.3` |
| Extension ID | `khjeofpciphjaclledledepfppaiicnf`, derived from the folder's path, as predicted |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.2.3`; no Errors button; `minimum_chrome_version` read as `116` |
| Also installed | nothing. Google Docs Offline was removed before the load |
| Profile | `hw-s5`, `Profile 19`, new for this sitting, signed out |
| Chrome | **154.0.8037.98** (Official Build) (arm64), revision `b859317bf11f6be47f9b7799ec690a0a42a1fb33-refs/branch-heads/8037@{#1674}`, read on `chrome://version` in `Default` before the runbook was written and again in `hw-s5` |
| OS | macOS 26.5.2 (25F84) |
| Instruments | oracle pid 44972, build `c098c223e3b1` (new at `bcebae3`); initiator pid 44973, build `1e6dc8fd662c`; started from `4b9c28a` in the background, logs in `~/hw-s5-logs/`; PREFLIGHT PASSES |
| Tree | `4b9c28a`, `tree: 668 checks, 239 mutation scenarios, 7 gates`, in 146 seconds |
| When | 2026-10-10 13:23 CT (18:23 UTC) to 2026-10-12 08:39 CT (13:39 UTC), with pauses of about 1¼, 4½ and 35½ hours, none inside the stretch that could not pause. Clock times are the send times of the operator's messages |

### UI-04: the footer says "registered"

| state | footer (text, then hover text) |
| --- | --- |
| toggle ON, no profiles | `0 profiles · 0/0 domains granted · nothing registered`, `""`; two lines |
| `probe` saved, before the grant (not predicted) | `1 profile · 0/1 domain granted · registered 0 · 1 not registered`, amber |
| `probe` granted | `1 profile · 1/1 domain granted · registered 1`, `""` |
| `probe` plus a colliding pair, `Alpha` and `Beta`, written from the console | `3 profiles · 1/1 domain granted · registered 1 · 2 not registered`, **`Not registered: profile 2; profile 3`**; Chrome's tooltip showed the same; badge `!` |

The card's `Not applying:` collision marker is unchanged, on purpose (S5-D5).

### UI-03: the editor's row on two lines

A new profile's editor with three header rows, the names typed by hand:
`X-Forwarded-For`, `Access-Control-Allow-Origin`, `Content-Security-Policy`.
Every name field 293 px and value field 174 px; each name fits its field
(`scrollWidth <= clientWidth`), measuring 104, 175 and 146 px of text in a
275 px field in the Mac's `system-ui` 13 px. The popup is 380 by 592 and the
form does not scroll, as in Chromium 141. The screenshot shows each name
whole. Before the read, the second name was seen typed as
`Access-Control-Allow`, and the slip was visible at a glance in the wider
field: the case FINDING-043 describes, caught by the fix.

### F-045: row 15.5 through the CORS case

`http://hw.test:8787/`, no service worker registered. `probe` sets response
`X-HW-Oracle` to `rewritten` and removes `X-HW-Removable`; its rule's remove
entry has no `value` key.

| row | verdict | table |
| --- | --- | --- |
| 15.4, plain case (control) | `MODIFIED — 1 changed, 1 removed, 0 added.` | `x-hw-oracle` `baseline` → `rewritten`; `x-hw-removable` `present` → `—`; `x-hw-second` unchanged |
| **15.5, CORS case** | **`MODIFIED — 1 changed, 1 removed, 0 added.`** | the three `access-control-*` headers unchanged; `x-hw-oracle` `baseline` → `rewritten`; **`x-hw-removable` `present` → `—`** |

The first observation of a response `remove` beside the CORS family.

### AR-16 (and DR-01b): Export refuses what Import refuses

With `Alpha` and `Beta` both writing `X-H` on `hw.test`, one click on Export
showed `Export failed: "Alpha" and "Beta" both write header "x-h" on
overlapping domains — refusing to export a set that cannot be re-imported.
Change the header or the domains in one of them, then export.`, as an error,
with nothing written to storage. `chrome://downloads` stayed empty, and
`~/Downloads` held no `headerwright-profiles` file before or after. The
control: with `Beta` deleted, Export downloaded `headerwright-profiles.json`
(685 bytes), listed on `chrome://downloads` as from the extension; it was
deleted at the end.

### DR-02: HeaderWright's own budgets, refused on screen

| state | observed |
| --- | --- |
| a filler profile on an ungranted domain, set 60 bytes under the budget | Chrome 154's `getBytesInUse("hw:profiles")` **4,194,244**, equal to `storedBytes` |
| Save of a small new profile | `Not saved: your profiles would be 1 KB over HeaderWright's 4 MB storage limit. Shorten a header value or delete a profile, then save.`; the editor open; nothing written; the count unchanged |
| a file 599,989 bytes over, handed to the import input | `Import failed: this file's profiles are 586 KB over HeaderWright's 4 MB storage limit. Remove profiles or shorten header values in the file and try again.`; **no Replace offered**; nothing written |
| a draft `1234567`, then a value of 140,000 characters | `These edits are too large to keep if the popup closes. Save the profile to keep them.`; the stored draft still `1234567`; typing `short` stored it and hid the notice |
| session storage filled to 1,008 bytes free, then 4,000 characters | the same notice, the console line `HeaderWright: could not persist the draft — Error: Session storage quota bytes exceeded. Values were not stored.`, and the stored draft still `short` |

Session storage's quota read 10,485,760, and with the filler removed
10,485,024 bytes were free, as in Chromium 141.

### Observed, and not predicted

- **With DevTools attached, the popup stayed open behind the permission
  dialog** and showed the pre-grant partial footer (above).
- The worker's FINDING-021 warning appeared in the popup's console when the
  colliding pair was written.
- An *Import failed* message stays in the list view until the next Export or
  Import.
- **Deleting the last profile on `hw.test` released its grant:** origins `[]`
  at the end.

### Read, not counted

- **DevTools' Issues panel, read for the first time**, with a three-row
  editor open: *A form field element should have an id or name attribute*, 12
  affected resources, and *No label associated with a form field*, 1; 13 in
  all, none an error or a warning. The counter read 1 on the list, 5, 9 and 13
  with one, two and three header rows. AR-19's ground; no row moves.
- The oracle tab's DevTools showed 1 error, not read.

**No prediction was wrong:** all 23 counted predictions held, and every
recorded one. UI-04, UI-03, DR-02, AR-16, DR-01b and F-045 move to
`verified`.

---

# GATE-0c — the published v0.2.3 in a clean profile (2026-10-05)

The release gate for v0.2.3, a new row as GATE-0b was (G1's precedent). The
predictions were frozen in `test/RUNBOOK-2026-10-05-gate0-v023.md`,
committed at `34ed3fc` before Chrome opened. Its Outcomes section gives a
verdict per prediction and every departure from the file. This entry is what
was observed. The date is CT; the sitting ended on 2026-10-06 UTC.

### Environment

| | |
|---|---|
| Build | the Chrome Web Store's v0.2.3, installed from the public listing. Its 13 non-image files are byte-identical to tag `v0.2.3` = `0faede2`, its 4 icons pixel-identical, and its manifest equal by content (below) |
| Extension ID | `ooapgilielelobkkcdlnkenkflbnnmhi` (the STORE ID) |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.2.3`; no Errors button |
| Also installed | nothing. Google Docs Offline, Chrome's default, was removed before install |
| Profile | `hw-gate0-v023`, `Profile 18`, new for this sitting, signed out |
| Chrome | **154.0.8037.95** (Official Build) (arm64), revision `05d469856e75794131cc2e5d9b2f6b6f10a70388-refs/branch-heads/8037@{#1592}`, read on `chrome://version` in this profile before any row. The first store gate on Chrome 154 |
| OS | macOS 26.5.2 (25F84) |
| Instruments | oracle pid 12410, build `bbf78ddbddf8`; initiator pid 12411, build `1e6dc8fd662c`; both started from `34ed3fc` in the background (L2), logs in `~/hw-gate0c-logs/`; PREFLIGHT PASSES, twice |
| Tree | `34ed3fc`, `tree: 606 checks, 171 mutation scenarios, 7 gates` |
| Developer mode | ON, for inspecting only |
| When | 2026-10-05 16:05 to 20:34 CT (2026-10-05 21:05 UTC to 2026-10-06 01:34 UTC), with one pause, 16:41 to 19:52 CT, before the install. Clock times are the send times of the operator's messages |

### Build identity: what Chrome actually runs

Every file was fetched from inside the popup (`chrome.runtime.getURL`) and
hashed with `crypto.subtle`. Identity is the E3 rule, planned from the start.

- **All 13 non-image files matched the tag byte for byte:** the worker, the
  ten `lib/` files, `popup.html` and `popup.js`. Three of them, `draft.js`,
  `rules.js` and `popup.js`, differ from v0.2.2's, so this also rules out the
  previous release.
- **All 4 icons are pixel-identical to the tag's, and none byte-identical.**
  The tag's icons were fetched from GitHub at `0faede2`, status 200, with
  their bytes hash-checked. 0 differing pixels in all four, equal sizes.
  Chrome re-encodes icons at install, as it did for v0.2.1 and v0.2.2.
- **The installed manifest equals the tag's by content, a new check (Q4a).**
  The tag's `manifest.json` was fetched from GitHub at `0faede2`, status 200,
  hash-checked. Every one of its keys has the same value in
  `chrome.runtime.getManifest()`, permissions included, and the installed
  manifest's only extra keys are `key` and `update_url`. The store adds
  `update_url`; Chrome adds `key` at install. Its bytes were not compared,
  because Chrome rewrites the file.
- **The worker's sync record agrees and cannot tell this release from the
  last.** On first install `hw:sync` carried revision `69709b56` for both
  desired and applied. `lib/status.js` is byte-identical in v0.2.2 and
  v0.2.3, so v0.2.2 writes the same value.
- **The stored draft was version 2,** which only v0.2.3's `draft.js` writes
  (v0.2.2 writes 1).

### Starting state

Only `hw:sync` in storage, `state 'paused'`, `activeRuleCount 0`. No
origins, no rules. **A fresh install's master toggle is OFF.** *No profiles
yet. Add one to start setting headers on a site.*; footer `0 profiles · 0/0
domains granted · paused`; label and badge `OFF`.

### The row

| step | observed |
| --- | --- |
| Fill `probe` on `hw.test`: request `X-HW-Probe` set `present`, response `X-HW-Oracle` set `rewritten` | form checked from the console, right first time. The stored draft: one, under `new`, version 2, no base, holding the form as checked |
| Close DevTools, close the popup, reopen (L1 restated, Q1) | **the popup stayed open when its DevTools closed**, and closed on a click on the page. Reopened, it showed the empty list with no marker |
| **Add profile** | *New profile*, *Showing unsaved changes.* with **Revert to saved**, and the form as typed |
| Save, with no DevTools attached | the permission dialog named `hw.test` (*Read and change your data on all hw.test sites and hw.test*), and **the popup closed**. Allowed |
| Card after Allow | `Off — nothing registered`, green chip, `1 profile · 1/1 domain granted · paused` |
| Toggle ON | `req · set · X-HW-Probe → "present"`, `res · set · X-HW-Oracle → "rewritten"`; `applying 1`; badge `ON` |
| `getDynamicRules()` | one rule, id 1, priority 1, `requestDomains ["hw.test"]`, 15 resource types, `modifyHeaders`, exactly those two entries. **Agrees with the card** |
| Grants | `*://*.hw.test/*`, `*://hw.test/*` |
| Drafts after Save | `{}` |
| Request wire, same-origin `http://hw.test:8790/` | `SAME-ORIGIN`; **`x-hw-probe: "present"`** |
| Response wire, `http://hw.test:8787/` plain case, no service worker registered | **`MODIFIED — 1 changed, 0 removed, 0 added`**; `x-hw-oracle` `baseline` → `rewritten`; `x-hw-removable` and `x-hw-second` unchanged |
| Initiator negative control, `http://nothw.test:8790/` | fetch succeeded (`servedBy` `hw.test`); `CROSS-ORIGIN`, initiator `http://nothw.test:8790`; **`x-hw-probe` ABSENT**, not in `allReceivedNames` |
| Close-out | the same rule and grants: nothing in the wire rows wrote anything |

**No prediction was wrong:** all fifteen counted predictions held, and every
uncounted one.

**The popup closed on the permission dialog this time.** In GATE-0b it
stayed open, with DevTools attached, and A-P1 lost its closing clause
(W1–W2). Here Save was clicked in a reopened popup with no DevTools
attached, as L1 rules, and the popup closed. That is consistent with
GATE-0b's inferred cause; it is not a test of it, because the two sittings
also differ in Chrome's major version.

**The third store release with wire evidence, and the first on Chrome 154.**
Both sides apply, and the initiator requirement (HW-V6-01) behaves on the
v0.2.3 store build exactly as on v0.2.1's and v0.2.2's.

### Observed, and not predicted

- **Chrome 154 pins a newly installed extension by itself.**
  `chrome://extensions` shows a setting, *Pin new extensions to Toolbar*,
  on in a new profile, and the extension's **Pin to toolbar** was already on
  after install. On 153 it had to be switched on.
- **Site access reads the same on 154 as on 153,** word for word.
- **Closing the popup's DevTools did not close the popup on
  `154.0.8037.95`** either, twice in this sitting as the operator reported it; Sitting K saw
  it on `.58`.

### Not read

- The popup's DevTools Issues count read 1, and 9 with the editor open; the
  oracle tab showed 1 error. Neither was opened.
- Chrome's "has been added" note after install was not in the screenshot.
- The toolbar badge was cut off in the screenshots taken at Save and at the
  toggle; it was seen whole, `OFF` after install and green `ON` later.

---

# Sitting K — v0.2.3/s3, AR-02 (2026-09-30 to 2026-10-02)

The first browser evidence for s3. AR-02 was `fixed-unverified`. The
predictions were frozen in `test/RUNBOOK-2026-09-29-s3.md`, committed at
`d4965b7` before Chrome opened. Its Outcomes section gives a verdict per
prediction, the one ruling made in the sitting (K5), and every departure
from the file. This entry is what was observed.

### Environment

| | |
|---|---|
| Build | `d4965b7`, unpacked. `extension/` is byte-identical to `6764f19`; all 18 files hashed in the popup matched |
| Extension ID | `khjeofpciphjaclledledepfppaiicnf` (unpacked-dev, NOT the store ID) |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.2.2` before Reload and after. s3 bumps no version, so only the hashes tell it from v0.2.2 |
| Also installed | a DISABLED `0.1.7`, ID `nabejgoljpkiimpodnbejocdkdagpcch`; Google Docs Offline 1.110.1, Chrome's default, enabled |
| Profile | `hw-test`, `Profile 15` |
| Chrome | **154.0.8037.58** (Official Build) (arm64), revision `a654841425914cbb703a2931e07b70a83aedbafd-refs/branch-heads/8037@{#1294}`, read on `chrome://version` in this profile before any row. Chrome was not restarted during the sitting: draft storage and the popup page's load time were read across each pause |
| OS | macOS 26.5.2 (25F84) |
| Oracle, initiator | not used; `preflight.mjs` not run, as registered |
| When | 2026-09-30 08:08 CT (13:08 UTC) to 2026-10-02 14:59 CT (19:59 UTC), with three pauses |

**Method.** No file in `extension/` changed. Drafts were left the way a user
leaves them, by typing in the editor and closing the popup, and read from
`chrome.storage.session` in the popup's own DevTools console. The other
writer was that console: it rewrote `hw:profiles` through the saved original
of `chrome.storage.local.set`, while a wrapper around `set` counted only the
popup's writes, and for Row E it changed one field of a stored draft. Row
I's file was built in the console from what was stored, with the product's
own `serializeProfiles`, checked against the drafts' bases, and set on the
real `#import-file` input; Replace was clicked in the popup. Bases and
digests are shown as their first 8 hex digits, computed by the product's own
`profileDigest`. Two throwaway profiles on `hw.test` were the fixtures:
`s3-a` (`X-HW-S3A`) and `s3-b` (saved with header `X-HW-C3B`, see K5 in the
runbook).

### Rows

| row | set up | action | drafts afterwards | on screen |
| --- | --- | --- | --- | --- |
| S | a draft on `s3-a` (`a2`, base `3f083916`), popup closed; the console then set the stored value to `a9` (digest `29c2bfe4`) | Edit, then Save | unchanged; **written: `[]`** | the draft restored with *Showing unsaved changes.*; Save refused with `Not saved: this profile was changed after you opened it. Your edits are still in the form. Use Revert to saved to load the current version.` Storage kept `a9` |
| S, Revert to saved | — | Revert to saved | `{}` | error and notice gone; form `a9` |
| S, typing after Revert | — | value → `a8` | `3: [2, 3, '29c2bfe4', 's3-a', …:set:a8]` | the session had reopened, on the new base |
| I | drafts on `s3-a` (`a8`, base `29c2bfe4`) and `s3-b` (`b2`, base `0e36d489`); a file holding `s3-a` unchanged (`29c2bfe4`) and `s3-b` changed to `b9` (`f8be23b3`) | Replace | **`s3-a`'s only**; written: `['hw:profiles']` | `Replace your 4 profiles with 4 profiles from "s3-import.json"?`; afterwards the marker on `s3-a` only |
| D | drafts on `s3-a` (`a8`) and `s3-b` (`b3`, base `f8be23b3`) | Delete `s3-a`, confirmed | **`s3-b`'s only** | `Delete "s3-a" and its 1 domain? This cannot be undone.`; afterwards the marker on `s3-b` only |
| D, the id reused | — | Add profile `s3-n`, Save | `s3-b`'s only | `s3-n` took id 3, the deleted profile's, and its card had **no marker** |
| E | `s3-b`'s typed draft (`b3`) marked its card; the console changed only its operation, `set` → `delete` | reopen, then Edit | still stored, with the `delete` row | **no marker**; Edit showed the saved profile, `X-HW-C3B` / `request` / `set` / `b9`, with no notice |
| R, uncounted | a valid draft on `s3-b` (`b4`, base `f8be23b3`) | Reload on `chrome://extensions` | `{}` | no marker |

**On v0.2.2, every row would have gone the other way.** S's Save would have
written `a2` over the other writer's `a9` and returned to the list. I's
Replace would have kept both drafts and both markers. D's Delete would have
left `s3-a`'s draft, which would then have marked `s3-n`. E's draft would
have kept its marker, and Edit would have painted `delete` as `set` with
`b3`. The runbook's console blocks were run against v0.2.2 in the container
before the sitting, and failed there in those ways.

### Closing state

Profiles `1 legacy`, `2 probe`, as before the sitting. Drafts `{}`. Origins
`*://*.hw.test/*`, `*://hw.test/*`. Footer `2 profiles · 1/1 domain granted ·
applying 2`. No permission dialog opened at any point.

### Observed, and not predicted

- **On Chrome 154, closing the popup's DevTools did not close the popup.**
  The runbook's Reopen procedure, and L1 for the gate runbooks, say it does.
  The operator closed the popup by clicking on the page outside it. Each
  reopened popup that a reading depended on was a new page: it came back on
  the list after an editor had been left open, or its load time was read.
- The editor's header-name field shows about eight characters, and a slip
  in `s3-b`'s header name went unseen there (FINDING-043, UI-03). The card's
  readback line showed it in full.

### Not read

- The popup's DevTools Issues count: 1 in a newly opened DevTools, and up to
  13 in one window, about 4 per editor open, as in Sittings I and J.

---

# GATE-0b — the published v0.2.2 in a clean profile (2026-09-28)

The release gate for v0.2.2, a new row rather than a retarget of GATE-0
(ruled 2026-09-28). The predictions were frozen in
`test/RUNBOOK-2026-09-28-gate0-v022.md`, committed at `8b48a7c` before
Chrome opened. Its Outcomes section gives a verdict per prediction, and the
two rulings made at A-P1. This entry is what was observed.

### Environment

| | |
|---|---|
| Build | the Chrome Web Store's v0.2.2, installed from the public listing. Its 13 non-image files are byte-identical to tag `v0.2.2` = `2ee97ae`, and its 4 icons pixel-identical (below) |
| Extension ID | `ooapgilielelobkkcdlnkenkflbnnmhi` (the STORE ID) |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.2.2` |
| Also installed | nothing. Google Docs Offline, Chrome's default, was removed before install |
| Profile | `hw-gate0-v022`, `Profile 17`, new for this sitting, signed out |
| Chrome | **153.0.8010.48** (Official Build) (arm64). An update was pending and not applied |
| OS | macOS 26.5.2 (25F84) |
| Instruments | oracle pid 72989, build `bbf78ddbddf8`; initiator pid 72992, build `1e6dc8fd662c`; both started from `8b48a7c`, in the background from one terminal (a stated deviation); PREFLIGHT PASSES |
| Tree | `8b48a7c`, `tree: 556 checks, 131 mutation scenarios, 7 gates` |
| Developer mode | ON, for inspecting only |

### Build identity: what Chrome actually runs

Every file was fetched from inside the popup (`chrome.runtime.getURL`) and
hashed with `crypto.subtle`. Identity is the E3 rule, planned from the start.

- **All 13 non-image files matched the tag byte for byte:** the worker, the
  ten `lib/` files, `popup.html` and `popup.js`.
- **All 4 icons are pixel-identical to the tag's, and none byte-identical.**
  The tag's icons were fetched from GitHub at `2ee97ae`, status 200, with
  their bytes hash-checked. 0 differing pixels in all four, equal sizes.
  Chrome re-encodes icons at install, as it did for v0.2.1.
- **The worker's own sync record confirms the build independently, as
  predicted this time.** On first install `hw:sync` carried revision
  `69709b56` for both desired and applied: s2's `configRevision` for no
  profiles with the toggle off. v0.2.1 wrote `ab3a8a0a`.

### Starting state

Only `hw:sync` in storage, `state 'paused'`, `activeRuleCount 0`. No
origins, no rules. **A fresh install's master toggle is OFF.** *No profiles
yet. Add one to start setting headers on a site.*; footer `0 profiles · 0/0
domains granted · paused`; label and badge `OFF`.

### The row

| step | observed |
| --- | --- |
| Save `probe` on `hw.test`: request `X-HW-Probe` set `present`, response `X-HW-Oracle` set `rewritten` | form checked from the console first. The permission dialog named `hw.test` (*Read and change your data on all hw.test sites and hw.test*). **The popup stayed open**, with DevTools attached (see below). Allowed |
| Card before Allow | `Off — nothing registered`, GREY chip, `1 profile · 0/1 domain granted · paused` |
| Card after Allow, then reopened without DevTools | GREEN chip; `1 profile · 1/1 domain granted · paused`; badge `OFF` |
| Toggle ON | `req · set · X-HW-Probe → "present"`, `res · set · X-HW-Oracle → "rewritten"`; `applying 1`; badge `ON` |
| `getDynamicRules()` | one rule, id 1, priority 1, `requestDomains ["hw.test"]`, 15 resource types, `modifyHeaders`, exactly those two entries. **Agrees with the card** |
| Grants | `*://*.hw.test/*`, `*://hw.test/*` |
| Request wire, same-origin `http://hw.test:8790/` | `SAME-ORIGIN`; **`x-hw-probe: "present"`** |
| Response wire, `http://hw.test:8787/` plain case, no service worker registered | **`MODIFIED — 1 changed, 0 removed, 0 added`**; `x-hw-oracle` `baseline` → `rewritten`; `x-hw-removable` and `x-hw-second` unchanged |
| Initiator negative control, `http://nothw.test:8790/` | fetch succeeded (`servedBy` `hw.test`); `CROSS-ORIGIN`, initiator `http://nothw.test:8790`; **`x-hw-probe` ABSENT**, not in `allReceivedNames` |
| Close-out | the same rule and grants: nothing in the wire rows wrote anything |

**The popup did not close on the permission dialog.** It was predicted to,
as it did on v0.2.1. DevTools, opened on the popup for the form check, was
still attached; Chrome keeps an inspected popup open. That cause is an
inference and was not tested further. Ruled W1 and W2 before Allow: the
sitting continued, and A-P1 counted on its dialog half only. Nothing about
the build turns on it.

**The second store release with wire evidence.** Both sides apply, and the
initiator requirement (HW-V6-01) behaves on the v0.2.2 store build exactly
as on v0.2.1's.

### Not read

- The popup's DevTools Issues count read 1, then 9 after the editor opened;
  the oracle tab showed 1 error. Neither was opened.

---

# Sitting J — v0.2.2/s2, AR-01b (2026-09-27)

The first browser evidence for s2. AR-01b was `fixed-unverified`, and AR-01
is `verified` on lib-level evidence, so it has no row here. The predictions
were frozen in `test/RUNBOOK-2026-09-27-s2.md`, committed at `4f6fe81` before
Chrome opened. Its Outcomes section gives a verdict per prediction. This
entry is what was observed.

### Environment

| | |
|---|---|
| Build | `4f6fe81`, unpacked. `extension/` is byte-identical to `dec61a3`; all 18 files hashed in the popup matched |
| Extension ID | `khjeofpciphjaclledledepfppaiicnf` (unpacked-dev, NOT the store ID) |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.2.0` before Reload (FINDING-041), `0.2.1` after |
| Also installed | a DISABLED `0.1.7`, ID `nabejgoljpkiimpodnbejocdkdagpcch` |
| Profile | `hw-test`, `Profile 15` |
| Chrome | 153.0.8010.48 (arm64), as read at 17:10 the same evening; not re-read in this profile |
| OS | macOS 26.5.2 (25F84) |
| Oracle, initiator | not used; `preflight.mjs` not run, as registered |

**Method.** A second writer was simulated from the popup's own DevTools
console. It rewrote `hw:profiles` in `chrome.storage.local` while the editor
was open, through the saved original of `set()`. A wrapper around
`chrome.storage.local.set` counted only the popup's writes. No file in
`extension/` changed. A storage change re-rendered the hidden list, and the
footer's count visibly moved, while the open editor was left exactly as it
was.

### Rows

| row | the other writer, while the editor was open | Save | written | on screen |
| --- | --- | --- | --- | --- |
| N | changed a DIFFERENT profile (`s2-v` → `vee2`) | saved | `['hw:profiles']` | back to the list; both changes kept |
| V | deleted the target (`s2-v`) | refused | `[]` | `Not saved: this profile was deleted after you opened it. Your edits are still in the form; Cancel discards them and returns to the list.` No notice |
| C | changed the target (`s2-c` → `two`) | refused | `[]` | `Not saved: this profile was changed after you opened it. Your edits are still in the form. Use Revert to saved to load the current version.` Draft notice shown; form kept `s2-c s2` / `uno` |
| C, after Revert to saved | — | — | — | error and notice gone; form `s2-c` / `two` |
| C, edited and saved again | — | saved | `['hw:profiles']` | `s2-c s2` with `two`: the other writer's change kept |

**On v0.2.1, rows V and C would have written.** V's Save would have written
the unchanged set and returned to the list as if it had saved. C's would have
overwritten `two` with `uno`. Neither would have said anything.

### Closing state

Profiles `1 legacy`, `2 probe`, as before the sitting. Origins
`*://*.hw.test/*`, `*://hw.test/*`. No permission dialog opened at any point.

### Not read

- The popup's DevTools Issues count rose `1 → 29` over the sitting, about 4
  per editor open, as in Sitting I.

---

# GATE-0 — the published v0.2.1 in a clean profile (2026-09-27)

The release gate for v0.2.1, re-scoped the same day to run on the published
store install. The predictions were frozen in
`test/RUNBOOK-2026-09-27-gate0.md`, committed at `5ecdd3d` before Chrome
opened. Its Outcomes section gives a verdict per prediction, and the three
rulings made at the S-P4 stop. This entry is what was observed.

### Environment

| | |
|---|---|
| Build | the Chrome Web Store's v0.2.1, installed from the public listing. Its 13 non-image files are byte-identical to tag `v0.2.1` = `bd4e5df`, and its 4 icons pixel-identical (below) |
| Extension ID | `ooapgilielelobkkcdlnkenkflbnnmhi` (the STORE ID) |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.2.1` |
| Also installed | nothing. Google Docs Offline, Chrome's default, was removed before install |
| Profile | `hw-gate0-v021`, `Profile 16`, new for this sitting, signed out |
| Chrome | **153.0.8010.48** (Official Build) (arm64) |
| OS | macOS 26.5.2 (25F84) |
| Instruments | oracle pid 63946, build `bbf78ddbddf8`; initiator pid 63950, build `1e6dc8fd662c`; both started from `5ecdd3d`; PREFLIGHT PASSES |
| Tree | `5ecdd3d`, `tree: 556 checks, 131 mutation scenarios, 7 gates` |
| Developer mode | ON, for inspecting only |

### Build identity: what Chrome actually runs

Every file was fetched from inside the popup (`chrome.runtime.getURL`) and
hashed with `crypto.subtle`.

- **All 13 non-image files matched the tag byte for byte:** the worker, the
  ten `lib/` files, `popup.html` and `popup.js`.
- **The four icons did not match byte for byte, and are pixel-identical.**
  Chrome's install-time image sanitizer decodes each image and re-encodes it
  as PNG in place (`extensions/browser/image_sanitizer.cc`). A pixel
  comparison against the tag's icons, fetched from GitHub at `bd4e5df` with
  their bytes hash-checked, found **0 differing pixels** in all four.
- **The worker's own sync record confirms the build independently.** On first
  install `hw:sync` carried revision `ab3a8a0a`, which is v0.2.1's
  `configRevision` for no profiles with the toggle off. Main's s2 encoding
  would give `69709b56`.

### Starting state

Only `hw:sync` in storage, `state 'paused'`. No origins, no rules. **A fresh
install's master toggle is OFF**, as the v0.2.1 source says. Footer
`0 profiles · 0/0 domains granted · paused`; badge `OFF`.

### The row

| step | observed |
| --- | --- |
| Save `probe` on `hw.test`: request `X-HW-Probe` set `present`, response `X-HW-Oracle` set `rewritten` | the permission dialog named `hw.test` (*Read and change your data on all hw.test sites and hw.test*). Allowed |
| Card, toggle OFF | `Off — nothing registered`, green chip; `1 profile · 1/1 domain granted · paused` |
| Toggle ON | `req · set · X-HW-Probe → "present"`, `res · set · X-HW-Oracle → "rewritten"`; `applying 1`; badge `ON` |
| `getDynamicRules()` | one rule, id 1, priority 1, `requestDomains ["hw.test"]`, 15 resource types, `modifyHeaders`, exactly those two entries. **Agrees with the card** |
| Grants | `*://*.hw.test/*`, `*://hw.test/*` |
| Request wire, same-origin `http://hw.test:8790/` | `SAME-ORIGIN`; **`x-hw-probe: "present"`** |
| Response wire, `http://hw.test:8787/` plain case, no service worker registered | **`MODIFIED — 1 changed, 0 removed, 0 added`**; `x-hw-oracle` `baseline` → `rewritten`; `x-hw-removable` and `x-hw-second` unchanged |
| Initiator negative control, `http://nothw.test:8790/` | fetch succeeded (`servedBy` `hw.test`); `CROSS-ORIGIN`, initiator `http://nothw.test:8790`; **`x-hw-probe` ABSENT**, not in `allReceivedNames` |
| Close-out | the same rule and grants: nothing in the wire rows wrote anything |

**The first wire evidence taken on a store install.** Both the request and the
response side apply, and the initiator requirement (HW-V6-01) behaves on the
store build exactly as it did unpacked on 2026-09-19.

### Not read

- The popup's DevTools Issues count read 9, and the oracle tab showed 1
  error and 6 warnings. Neither was opened.

---

# Sitting I — v0.2.1/s1, AR-05 and AR-07a (2026-09-27)

The first browser evidence for s1. Both rows were `fixed-unverified`. The
predictions, and the two decisions made before them, were frozen in
`test/RUNBOOK-2026-09-27-s1.md`, committed at `9443044` before Chrome opened.
Its Outcomes section gives a verdict per prediction. This entry is what was
observed.

### Environment

| | |
|---|---|
| Build | `944304481b4ec8dd7881e80c6e101e3eced6b9a1`, unpacked. `extension/` is byte-identical to `6b01119` and `e2f2905` |
| Extension ID | `khjeofpciphjaclledledepfppaiicnf` (unpacked-dev, NOT the store ID) |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.2.0`. The version is the store build's too, so it identifies nothing; see below |
| Also installed | a DISABLED `0.1.7`, ID `nabejgoljpkiimpodnbejocdkdagpcch` |
| Profile | `hw-test`, `Profile 15` |
| Chrome | **153.0.8010.48** (Official Build) (arm64) |
| OS | macOS 26.5.2 (25F84) |
| Oracle, initiator | not used; `preflight.mjs` not run, as registered |
| DevTools console | "Treat code evaluation as user action" ON; "Keep log" ON |

**The loaded popup is s1's.** The manifest version did not move in s1, so the
card cannot tell s1 from the store build. The popup's stylesheet was checked
instead: a rule with selector `body.mutating button.domain` exists, and only
`e2f2905` adds it. Reload was pressed before the check.

**Method.** Every reading was taken in the POPUP's DevTools console, never the
service worker's. Faults and counters were installed by replacing
`chrome.storage.local.get` or `.set` on the popup page, and each was discarded
by closing the popup. No file in `extension/` changed.

### Starting state

| id | name | domains |
| --- | --- | --- |
| 1 | `legacy` | `hw.test` |
| 2 | `probe` | `hw.test` |
| 3 | `api-staging` | `api.example.com` |

Origins: `*://*.api.example.com/*`, `*://*.hw.test/*`, `*://api.example.com/*`,
`*://hw.test/*`. Toggle ON. Footer `3 profiles · 2/2 domains granted ·
applying 3`.

### Row A — AR-05, a render failure forced during a delete

A read of `hw:sync` was made to reject, and only that read. The check before
the action returned `'HW-S1 forced render failure'` for `hw:sync` and
`['hw:profiles']` for an ordinary read. Then `api-staging` was deleted with
two mouse clicks.

The console, in order:

```text
HeaderWright: popup render failed — Error: HW-S1 forced render failure     popup.js:462
    at chrome.storage.local.get (<anonymous>:3:20)
    at getSyncState (popup.js:178:45)
    at renderListNow (popup.js:420:19)
HeaderWright: popup render failed — Error: HW-S1 forced render failure     popup.js:462
    (same stack)
Uncaught (in promise) AggregateError: both steps failed                    queue.js:95
    at runThenAlways (queue.js:95:11)
    at async deleteProfile (popup.js:786:3)
    at async confirmDelete (popup.js:775:3)
HeaderWright: popup render failed — Error: HW-S1 forced render failure     popup.js:462
    (same stack)
HeaderWright: re-render after a storage change failed — Error: HW-S1 forced render failure   popup.js:1286
    (same stack)
```

Read immediately afterwards, in the same popup:

| reading | value |
| --- | --- |
| origins containing `api.example.com` | `[]` |
| `api-staging` still stored | `false` |
| gate reopened (six controls enabled, no `body.mutating`) | `true` |

The list area was blank, and the footer still read `3 profiles · 2/2 domains
granted · applying 3`. Every render failed at `getSyncState`, after clearing
the list and before `updateStatusLine()`. The unpacked card on
`chrome://extensions` gained an **Errors** button. After the popup was
reopened without the fault, it read two cards and `2 profiles · 1/1 domain
granted · applying 2`.

**What this shows.** The revoke ran after a failed render, and a caller now
sees the failure. The build before s1 would also have revoked, because its
queue swallowed the error, but it would have printed no `Uncaught` line. The
queue-fixed, wiring-reverted build would have printed the error and kept both
`api.example.com` origins. **Only the delete path ran.** Save and import share
the wiring and were not run under the fault.

### Setup — `s1-chip` on `hw-s1-chip.net`

Added through the form and saved with the mouse. The permission dialog opened
and the popup closed:

> "HeaderWright — Modify HTTP Headers" has requested additional permissions.
> It could: Read and change your data on all hw-s1-chip.net sites and
> hw-s1-chip.net

It was denied. The card then showed a grey, dashed chip and "No rule
registered for this profile". The footer read `3 profiles · 1/2 domains
granted · applying 2 · 1 not applied`, and the toolbar badge showed an amber
`!`.

### Row B — a save held at two breakpoints

The breakpoints were set on `popup.js:1131` (`await setProfiles(nextProfiles);`)
and `:1142` (`await runThenAlways(renderList, () =>`), after both lines were
read and matched. `legacy` was renamed `legacy s1` and saved with the mouse.

**At 1131.** The call stack was `saveProfile` ← `run` (`queue.js:141`) ←
`(anonymous)` (`popup.js:1342`). So the Save listener runs through the gate.

| reading | value |
| --- | --- |
| `disabled` on `f-save`, `delete-proceed`, `import-replace`, `master-toggle`, `f-cancel`, `draft-revert` | all `true` |
| `body.mutating` | `true` |
| Save's computed opacity | `"0.45"` |

**At 1142.** The list view was showing, with the pre-save cards.

| reading | value |
| --- | --- |
| `hw-s1-chip.net` chip: opacity, pointer-events | `"0.45"`, `"none"` |
| master toggle `disabled` | `true` |

**Two seconds after resuming.** Gate reopened `true`. The rebuilt chip read
`"1"`, `"auto"`. The card read `legacy s1`.

**The pause overlay tints the whole page.** At both pauses, Add profile, Edit
and Delete looked muted too, and none of them is gated. Save looked dimmed at
1131, and the grant chip was clearly fainter than the `hw.test` chips at 1142,
but only by comparison. The readings above are the evidence, not the
screenshots.

### Row D — overlapping clicks, counted by wrapping `chrome.storage.local.set`

| row | action | `set()` calls |
| --- | --- | --- |
| D1 | `f-save.click()` twice in one task, editing `legacy s1` → `legacy` | `['hw:profiles']`, length 1 |
| D2 | real mouse double-click on Save, `legacy` → `legacy s1` | `['hw:profiles']` |
| D3 | `f-save.click()`, then the grant chip's `click()`, in one task, `legacy s1` → `legacy` | `['hw:profiles']`; no dialog, no gesture error, no `Uncaught` |
| D4 | `delete-proceed.click()` twice in one task, on `s1-chip` | `['hw:profiles']`; the card was gone, no dialog |

**D1 and D3 discriminate. D2 and D4 do not,** for the reasons the runbook
gives. In D3, "Treat code evaluation as user action" was ON, so on the build
before s1 the chip's click would have carried a gesture and opened the dialog.
It opened nothing because the gate refused it.

### Row C — the grant chip's first real click

A real mouse click on the `hw-s1-chip.net` chip opened the dialog at once,
with the same wording as the setup's. Denied; the chip stayed grey.

### Closing state

Profiles `1 legacy hw.test` and `2 probe hw.test`. Origins `*://*.hw.test/*`
and `*://hw.test/*`. Footer `2 profiles · 1/1 domain granted · applying 2`.
The demo profile, its grant and the setup profile are gone.

### Not read

The DevTools issues count rose 1 → 5 → 9 → 13 → 17 as the editor was opened
within one DevTools session, and read 1 in a fresh one. The issues themselves
were not opened. They are probably the form's own warnings; FINDING-012's
unlabelled field is the obvious candidate, but that is unconfirmed.

---

# Sitting H — v0.2.0 candidate, `SMOKE.md` Parts 15 and 16 (2026-09-21)

Part 15 is response-header behaviour on the wire and had been unverified since
2026-09-20. Part 16 is the registered-rule readback on the card, and this is
its first sitting. Part 16's predictions were frozen in its table, committed
at `52071a6` before Chrome opened. Part 15's rows were committed earlier. The
tree was `7868752`, which is `52071a6` plus one `README.md` paragraph, and
`extension/` is byte-identical between them.

### Environment

| | |
|---|---|
| Build | `786875226c2dcfc0cfee68472971505f06b080ed`, unpacked |
| Extension ID | `khjeofpciphjaclledledepfppaiicnf` (unpacked-dev, NOT the store ID) |
| Card on `chrome://extensions` | `HeaderWright — Modify HTTP Headers`, `0.2.0` (FINDING-041: matches the tree) |
| Profile | `hw-test`, `Profile 15` |
| Chrome | **153.0.8010.48** (Official Build) (arm64) |
| OS | macOS 26.5.2 (25F84) |
| Oracle | `127.0.0.1:8787`, pid 25044, build `bbf78ddbddf8`, selftest 13/13 |
| Initiator | `127.0.0.1:8790`, pid 25060, build `1e6dc8fd662c`, selftest 12/12 |

**Preflight passed twice.** It passed once before Chrome opened. It passed
again after a gap of about nine hours between 15.4's build and its measurement,
and gave the same pids and start times, so every measurement came from the
processes the first preflight vouched for. The first preflight run FAILED
because the initiator was not running, and Chrome stayed closed until it
passed. At shutdown `lsof` showed exactly pids 25044 and 25060 on the two
ports, both were killed by pid, and `lsof` then exited 1.

**The loaded popup bytes are the new ones.** The first popup open showed the
readback lines. Only `lib/readback.js` produces them, so the card itself is the
proof of what was loaded. The manifest did not move, so no reload was needed or
done.

**Method on every row.** Save, read the card with the popup still open, then
run the full-namespace `chrome.declarativeNetRequest.getDynamicRules()` in the
service worker console, then measure (Part 15 only). Nothing was edited
between the console read and the press.

### Unpredicted first observation

The popup was opened before any row was built, on the state left by the
2026-09-20 sittings. The cards read:

- **legacy:** `req · set · X-HW-Legacy → "1"`
- **probe:** `req · set · X-Forwarded-For → "alpha"`, then
  `req · append · X-Forwarded-For → "bravo"`

`getDynamicRules()` agreed entry for entry and in order. This is the first time
the card was rendered anywhere, and no gate renders it.

### Part 15 — response headers on the wire

| # | build | run | observed | verdict |
|---|---|---|---|---|
| 15.1 | no `responseHeaders` (control) | plain | `UNMODIFIED`; all three headers agree | **PASS** |
| 15.2 | `X-HW-Oracle` / set / `rewritten` | plain | `1 changed, 0 removed, 0 added`; `x-hw-oracle` `baseline` → `rewritten` | **PASS** |
| 15.4 | 15.2, then `X-HW-Removable` / remove | plain | `1 changed, 1 removed, 0 added`; both applied | **PASS** |
| 15.5 | as 15.4 | CORS | `1 changed, 0 removed, 0 added`; `x-hw-oracle` rewritten; `access-control-allow-origin`, `-headers`, `-methods` unchanged | **PASS for `set` and the CORS family; `remove` NOT OBSERVED** (FINDING-045) |
| 15.3 | `X-HW-Removable` / remove, alone | plain | `0 changed, 1 removed, 0 added`; `x-hw-removable` `present` → `—` | **PASS** |

**Run order was 15.1, 15.2, 15.4, 15.5, 15.3.** 15.4 adds one row to 15.2's
state and 15.5 measures the same state, so each build changed the rule by one
row.

**`remove` entries were stored with exactly two keys, `header` and
`operation`, and no `value` key.** That held in 15.4 and in 15.3.

**FINDING-035 stays withdrawn.** `remove` applied both alone and after a `set`
in the same rule, and both are positions the withdrawal covered.

**15.5's written expectation was wrong, not the product.** "Same as 15.4"
assumes the CORS case sends `X-HW-Removable`. `test/oracle/server.mjs` gives
the CORS case only the three `Access-Control-*` headers and `X-HW-Oracle`. The
row's wording is recorded here verbatim and the row is corrected in `SMOKE.md`.
The operator also restated the wrong expectation before pressing, without
checking the fixture.

### Part 16 — the registered-rule readback on the card

| # | build (profile `probe`) | card | console agrees | verdict |
|---|---|---|---|---|
| 16.1 | response `X-HW-Oracle` / set / `rewritten` | `res · set · X-HW-Oracle → "rewritten"` | yes | **PASS** |
| 16.2 | 16.1, then `X-HW-Removable`, dropdown left on `set`, value `remove` | `res · set · X-HW-Oracle → "rewritten"`, then `res · set · X-HW-Removable → "remove"` | yes | **PASS** (second attempt; see below) |
| 16.3 | 16.2's value changed to `present` | `res · set · X-HW-Oracle → "rewritten"`, then `res · set · X-HW-Removable → "present"`; `remove` appears on no line | yes | **PASS** |
| 16.4 | request `X-Forwarded-For` / append / `bravo`, then request `X-Forwarded` / set / `alpha` | `req · append · X-Forwarded-For → "bravo"`, then `req · set · X-Forwarded → "alpha"` | yes | **PASS** |
| 16.5 | add response `Access-Control-Allow-Origin` / set / `*` | the full name on one line, with no `…` | yes | **PASS; wrapping NOT exercised** |
| 16.8 | add request `X-Hw-CaseProbe` / set / `case` | `req · set · X-Hw-CaseProbe → "case"` | yes, with casing preserved | **PASS** |
| 16.6 | master toggle OFF | both cards: `Off — nothing registered`, no lines; status `paused` | `[]` | **PASS** |
| 16.7 | master toggle ON, popup not reopened | both cards' lines back, as before 16.6 | yes for rule 2; rule 1's `action` scrolled out of the screenshot | **PASS** (rule 1 card-only on this row) |

**Across all of Part 16, no row had the card and `getDynamicRules()`
disagreeing.**

**16.2's first attempt was an unplanned build slip, and the card caught it
first.** The operator meant to build 16.1's line plus the slip. The card showed
ONE line, `res · set · X-HW-Oracle → "remove"`, and the console agreed with
that single entry. What was typed where is not recorded. The row was rebuilt
and then matched its prediction. This was not a planted error, and the card
showed it before any console read.

**16.5 proves the name is not clipped. It does not prove wrapping.**
`res · set · Access-Control-Allow-Origin → "*"` fit on one line at 380px.
Wrapping stays pinned only by the CSS scan (`RB: readback lines wrap and never
clip`) and mutant M11.

**16.8 settles the design's UNMEASURED question.** Chrome 153's
`getDynamicRules()` returns header names in the case they were typed
(`X-Hw-CaseProbe`, `X-HW-Legacy`). The card prints them as returned.

**The stale window was not observed, as the part predicted.** Every card read
after a save already showed the new rule. `Checking what Chrome has
registered…` was never seen.

**The domain chip's dot stayed green while the toggle was OFF.** The dot means
the domain is granted, not that rules are applying, so this is pre-existing and
not in scope. It is recorded because it is the one element on an "off" card
that could be read as active.

### Operator feedback raised during the sitting (not changed, to keep the tree fixed)

- **Readback as a table.** Aligned columns (side | op | name | value) would
  make the operation scannable. Deferred to v0.2.1 by the operator's decision
  during the sitting, so the sitting stayed on `7868752`.
- **`+ Add header` should focus the new row's name field.** At present it
  needs a click, and that click is where a half-built row starts. Deferred to
  v0.2.1.

### Not run

Nothing. Every row of Parts 15 and 16 ran.

---

# Sitting G — v0.1.7 candidate, FINDING-028 / FINDING-024 (2026-09-07)

Predictions pre-registered in `test/RUNBOOK-2026-09-06-v017.md`, committed
2026-09-06 before Chrome opened. Seven of eight rows run; Part C (P6/P7)
deliberately not run — see "Not run" below.

### Environment

| | |
|---|---|
| Build | `0b23bf35c08019b587c5549e4726954a8e17c123`, unpacked |
| Extension ID | `ddgomchkggjoehcoeibmmnfaakjanmce` (unpacked-dev, NOT the store ID) |
| Profile | `hw-test` |
| Chrome | **151.0.0.0**, macOS |
| Manifest version string | `0.1.6` — deliberately un-bumped |

**The version string could not discriminate the build under test**, because
v0.1.7 carries no bump and the store build is also 0.1.6. The standing
instruction to read the version off `chrome://extensions` is therefore
insufficient for this release and was replaced by reading the loaded bytes:

    fetch(chrome.runtime.getURL('lib/grants.js'))
      .then(r => r.text())
      .then(t => console.log('v0.1.7 candidate:', t.includes('!before.has(d) && !granted.has(d)')));
    → v0.1.7 candidate: true

Grant state read with `chrome.permissions.getAll()` in the service worker
console throughout, never the Details panel (O-2).

### Fixture

`g1.test`–`g8.test`, none reused from sittings A–F, none resolving. `httpbin.org`
for P8 only. Baseline before P1: `origins: []`.

---

### P1 — the chip re-fires `request()` after a denial — **PASS**

Profile on `g1.test`, dialog denied at save, `getAll().origins` → `[]`. The
`g1.test` chip rendered gray with the dashed affordance. Clicking it produced a
permission dialog.

**This was the load-bearing row of the sitting.** The option A ruling in
`antrixy/project-planning/decisions.md` was recorded conditional on it: had no dialog appeared, a denied
domain would have had no in-app recovery under v0.1.7 — FINDING-002
reintroduced by this release's own fix — and the ruling reverted to option B.
**The condition is discharged; option A stands.**

**RUNBOOK DEFECT, recorded because it is the runbook's own failure.** P1 says
"click the gray chip" and does not say what to do with the resulting dialog. The
operator asked, correctly, whether to allow or deny. For P1's verdict it does
not matter — the dialog appearing IS the row — but the answer determines whether
`g1.test` enters Chrome's approval cache and therefore whether later rows can
use it. Denied on this run, so the cache stayed clean. **A row whose procedure
leaves the operator guessing is underspecified even when its verdict is
unambiguous.**

### P2 — approving one chip grants that domain only — **PASS, twice**

Baseline `before: []`, status `3 profiles · 0/3 domains granted`. Profiles on
`g2.test` and `g3.test` added and denied. Clicked the `g1.test` chip, allowed.

    after: ['*://*.g1.test/*', '*://g1.test/*']
    status: 3 profiles · 1/3 domains granted

Exactly two patterns, both `g1.test`. No `g2` or `g3` pattern. Chip colour
agreed: `g1` green, `g2`/`g3` gray.

**Independently re-confirmed at the call site during P5c**, where the wrapper on
`chrome.permissions.request` logged
`["*://g2.test/*","*://*.g2.test/*"]` — one call, one domain — for a chip click.
The granted-set reading and the call-site reading are separate surfaces and
agree.

This closes the OBS-F2 question for the chip path: one approval, one domain.

### P3 — a delete requests nothing — **PASS**

OBS-E5's exact shape. Five profiles `g4.test`–`g8.test`, all five dialogs
denied. Eight profiles total, status `8 profiles · 1/8`.

    before: ['*://*.g1.test/*', '*://g1.test/*']
    [delete Test4 / g4.test, confirmed]
    NO DIALOG APPEARED
    after:  ['*://*.g1.test/*', '*://g1.test/*']

Identical arrays. Profile list confirms `g4.test` gone.

**This is the release's central claim, on the shape the defect was observed on.**
Under v0.1.6 this delete offered the four remaining ungranted domains and one
approval took all of them.

### P4 — the status line does not move on that delete — **PASS**

    before: 8 profiles · 1/8 domains granted · paused
    after:  7 profiles · 1/7 domains granted · paused

Denominator fell, numerator held at 1. Recorded as a separate row from P3
because OBS-F2's signature was a numerator jump (`0/5` → `2/5`) from a single
approval, and the status line is a different surface from `getAll()`. Two
independent surfaces, same verdict.

### P5 — an unrelated save does not re-request another profile's domain — **PASS**

Edited Test1 (`g1.test`, granted), changed the header value only, saved.

    no dialog
    p5: ['*://*.g1.test/*', '*://g1.test/*']
    status: 7 profiles · 1/7

FINDING-024's shape closed on the save path.

**An unexplained observation was recorded rather than dismissed: the operator
noticed a flicker on save.** Two candidate explanations, and P5 as written could
not separate them — (a) the storage-change re-render, benign; (b) `request()`
firing for `g1.test`, which is already cached and would resolve with no dialog.
The domain being edited cannot produce a visible signal precisely because it is
granted. P5b was added to settle it.

### P5b — no `request()` at the call site on an unrelated save — **PASS**

**NOT PRE-REGISTERED. Invented mid-sitting in response to the flicker**, and its
provenance is recorded here rather than folded into P5. It has no falsification
clause written before the fact; what it has is a positive control taken
immediately before it.

Method: wrap `chrome.permissions.request` in the POPUP context, click Edit on
Test1, change the header value, save.

    [edit + save, instrumentation live]
    → nothing logged

`reconcileGrants()` called `request()` **zero times** for a mutation where every
domain was already in the previous set. The flicker is the re-render.
FINDING-024 is closed at the call site, not merely at the granted set — which is
stronger than P5 alone, since the approval cache would have hidden a wrong call.

### P5c — positive control for P5b — **PASS**

    [click gray g2.test chip]
    REQUEST FIRED: ["*://g2.test/*","*://*.g2.test/*"]
    [dialog appeared, denied]

Run in the same popup context, minutes before P5b, with no reload between.
**P5b's null result means something only because of this row.**

### THE INSTRUMENT FAILED FIRST, AND THE FAILURE IS THE POINT

The first attempt at P5b logged nothing, which read as a clean pass. It was not.

The snippet was run twice in the same popup context. The second run captured
`_req` from an already-patched `chrome.permissions.request`, so the wrapper
called itself:

    REQUEST FIRED: (2) [empty × 2]      ×20
    Uncaught (in promise) RangeError: Maximum call stack size exceeded
        at chrome.permissions.request
        at chrome.permissions.request
        ...

`request()` never reached Chrome, which is why no dialog appeared on the
`g2.test` chip click. **Nothing about `g2.test` was tested by that attempt, and
its silence was indistinguishable from a genuine pass.** Two defects in one
snippet: no re-application guard, and the origins array logged by reference
(`[empty × 2]`) instead of snapshotted.

Fixed by closing the popup to discard the context, then re-arming with an
`__hwPatched` sentinel and `JSON.stringify` on the log.

**This was already written down.** `test/EVIDENCE.md` "Resume", from sitting B:

> Wrap `chrome.permissions.remove` in the POPUP context, not just the service
> worker (...). Re-arm after any popup close — the context is destroyed with it,
> and a wrapper that died silently reads identically to a genuine failure.

The prior sitting recorded the exact failure mode and it was not read before
instrumenting. Lesson 5 — check every component that touches the artifact,
including the one doing the checking — and lesson 4 — a green suite is not
evidence for a claim the suite does not test. **A null result from an
uncontrolled instrument is not a null result.**

The one thing the broken attempt did establish: the wrapper was genuinely in the
call path, since the chip click reached it. Interception works; that
implementation of it did not.

### P8 — headers still reach the wire — **PASS**

Master toggle ON, status line `8 profiles · 2/8 domains granted · applying`.
Profile on `httpbin.org`, `X-HW-Test: p8`, allowed. `https://httpbin.org/headers`
returned:

    "X-Hw-Test": "p8"

**The only row in the sitting where passing required something to happen rather
than not happen.** Every other row confirms an absence, and a build that had
quietly stopped applying headers would have passed all of them.

Granted count moved `1/7 → 2/8` correctly across the httpbin add.

---

## Not run

**Part C (P6, P7) — the legacy path.** Requires a v0.1.3 install in `hw-clean`,
granted under the pre-FINDING-018 origin set, then upgraded.

**FINDING-024's legacy half is therefore NOT browser-verified.** P5 and P5b
closed the general save path, which is the same code line, but a user upgrading
from a v0.1.3-era grant is the case the migration notice speaks to and no row in
this sitting touched it. Recorded here as unclosed rather than folded into
Part B — sitting E's Phase C precondition check (C0) is the precedent for what
happens when a legacy row runs without establishing that a legacy grant exists:
it records as passed against a fix that does nothing.

**Part E (`test/SMOKE.md`) — not yet run.** Standing pre-submission suite; Parts
2, 11 and 12 touch grants and are what this change can break in ways the runbook
did not think to ask about. **The release does not ship before it runs.**

---

## FINDING-030 reproduced, unprompted

Hit cold during P3, by an operator who was not looking for it, which is better
evidence than a scripted row. Operator's wording, kept:

> when I delete the delete confirm button remains hidden. So to a user it will
> look like nothing happened.

Structural cause, from `popup.html` at this commit: `header` and
`footer#status-line` are `flex: none` siblings of `main`, so both are pinned.
Everything else — the profile list, the Add profile / Export / Import row at
line 312, and `#delete-confirm` at line 326 — lives inside `main`, which is
`flex: 1 1 auto; overflow-y: auto`. With eight profiles the confirmation renders
below the fold.

The operator proposed pinning the whole bottom action row the way the status row
is pinned. **Recorded as a proposal, not adopted.** It is a real improvement and
structurally the same one-line move that fixed FINDING-022, but it does not fix
FINDING-030: `#delete-confirm` sits below the list inside `main`, so pinning the
action row leaves the confirmation exactly where it is. There are two candidate
fixes and they are not the same change.

**Not fixed in this sitting.** A UI change mid-sitting invalidates the build
every prior row was scored against. Roadmap item 4 already says the ruling on
whether FINDING-030 belongs in 0.1.7 or the v0.2.0 card redesign is itself the
first step; that ruling now has a fresh observation to be made against.

---

## Row status

| Row | Verdict |
|---|---|
| P1 chip recovery path | PASS — ruling condition discharged |
| P2 chip grants one domain only | PASS, two surfaces |
| P3 delete requests nothing | PASS |
| P4 status line holds | PASS |
| P5 unrelated save does not re-request | PASS |
| P5b no `request()` at the call site | PASS (not pre-registered; controlled) |
| P5c positive control | PASS |
| P6/P7 legacy path | NOT RUN |
| P8 headers reach the wire | PASS |
| Part E SMOKE.md | RUN IN FULL — see the Part E section below |

## Corrections owed to the runbook and to standing practice

Both belong in the next runbook, not silently in this one.

- **P1 must say what to do with the dialog.** Its verdict does not depend on the
  answer; the fixture state of every later row does.
- **"Read the version off `chrome://extensions`" is insufficient for any release
  that does not bump the manifest.** Replace with a byte check against a string
  unique to the candidate. This applies to every future in-progress sitting, not
  just this one.


---

## Part E — `test/SMOKE.md`, run in full (2026-09-07)

Same build, same rig, same session as P1–P8 above. All fifteen parts reached.
Twelve pass, three partial, two deferred entire. **Every deferral traces to one
of two missing fixtures, named at the foot of this section.**

Run, not read. Where a step's written procedure could not be followed as
printed, the deviation and its reason are recorded at the step.

### Part 0 — revocation baseline — PASS

| Reading | Observed |
| --- | --- |
| `granted` | 6 origins incl. `*://example.com/*`, `*://*.example.com/*` |
| `after delete` | 4 — both `example.com` patterns GONE |
| `after reload` | 4 — unchanged |
| status | `9 profiles · 3/9` → `8 profiles · 2/8` |

**`remove()` revokes PROMPTLY in Chrome 151.** Part 2's revocation rows
therefore apply as written, with no downgrade to DOCUMENTED.

Read with `permissions.getAll()`, not the Details panel (O-2). Deliberate
deviation from the printed procedure.

**Step 6 corollary, and it is WRONG AS WRITTEN.** Re-adding `example.com`
produced no prompt, which the step says means the grant never dropped. It had
dropped — the arrays above are direct evidence, twice. The origin was in
Chrome's approval cache from step 1, so `request()` resolved silently and
`getAll()` returned to 6 patterns with the chip green. The corollary predates
sitting C's discovery that the cache is populated by ACCEPTANCE only. **First of
six procedure defects.**

### Part 1 — core application — PASS

| Step | Observed |
| --- | --- |
| 1 positive apply | `"X-Hw-Test": "p8"` present at `httpbin.org/headers` |
| 2 negative control | header ABSENT after hard reload; `"Cache-Control": "max-age=0"` in the echo confirms the request went to the network, not the cache; badge OFF, status `paused` |
| 3 per-domain scoping | both directions checked: `X-Hw-Scope` absent from httpbin, `X-Hw-Test` absent from postman-echo |
| 4 deny path | profile saved, chip GRAY, `11 profiles · 4/11` — denominator up, numerator held |
| 5 export → import → export | `diff export-1.json export-3.json` empty |
| 6 import rejection | refused, config untouched at `11 profiles · 4/11` |

Step 3 used `postman-echo.com` as the second echo; no local server available.
Deviation recorded. **The cross-ABSENCE was checked in both directions, which is
the row's actual claim** — a build applying every profile to every domain passes
a presence-only check.

Step 4's DevTools half is UNRUNNABLE with a non-resolving fixture: `g9.test`
issues no request to inspect. The gray chip and the count are the evidence held.

Import refusal, verbatim:

> Import failed: profile 1, header 1: missing or empty header name.

Names position and reason, interpolates no value. The errors-as-data property
holding at a live refusal.

Import confirmation, verbatim:

> Replace your 11 profiles with 11 profiles from "export-1.json"?

**Step 5 was initially UNSCOREABLE and the reason generalises.** The first run
never clicked Replace — the confirmation renders below the fold (see
FINDING-030 below). The subsequent export was therefore taken from an unchanged
config, so the diff was empty by construction whether or not import works at
all. The profile count cannot rescue it either: replacing 11 profiles with the
same 11 leaves 11. **A round-trip check with no step confirming the round trip
occurred is vacuous.** Re-run with Replace actually clicked; the PASS above is
the re-run.

### Part 2 — permission lifecycle — PASS (2c fails as written, correctly)

**The part's stated purpose is discharged: all three `reconcileGrants()` call
sites are now browser-verified.** Delete (P3, 2e), save (P5/P5b, 2a, 2b, 2c,
2d), import (2e). The suite proves the set arithmetic; these rows prove the
wiring.

**2a — shared-domain retention — PASS, ON A REPAIRED FIXTURE.**

| Reading | Observed |
| --- | --- |
| base2 | 4 patterns — `s2a.test` ×2, `other2a.test` ×2 |
| after A (`s2a.test` → `localhost` in profile A) | 6 — **both `s2a.test` patterns RETAINED**, plus `other2a.test` ×2, `localhost` ×2 |
| after B (profile B → `localhost`) | 2 — `localhost` only; all four `2a` patterns revoked |
| dialogs | fired at the two adds; **NONE** when B added an already-held `localhost` |
| status | `6/13` → `7/14` → `5/12` |

**The printed fixture cannot test what the row claims, and this is the most
consequential procedure defect found.** SMOKE.md specifies `example.com` and
`api.example.com`. Granting the apex yields `*://*.example.com/*`, which
SUBSUMES the subdomain — sitting B's wildcard-subsumption finding. Retention
would then be explained by the wildcard rather than by the second profile's
reference, and **the row passes on a build where retention is completely
broken**. Confirmed live: with both profiles referencing `s2a.test` and
`api.s2a.test`, `getAll()` returned only two patterns while the
`api.s2a.test` chip rendered GREEN — the chip correctly reporting EFFECTIVE
access derived from the wildcard. Repaired by substituting two unrelated
domains, neither subsuming the other.

**The printed fixture is also unsavable.** Step 2 says "any header" for both
profiles on an overlapping domain. FINDING-021's collision refusal, shipped in
v0.1.5, refuses the second save. Header names must differ.

The no-dialog reading at the second edit is the grant-intersection property —
the one that only acquired a selftest check because a mutant survived the first
pass. It now holds in the browser as well as the suite.

**2b — no churn on an unchanged granted save — PASS.** No dialog, status
unchanged. **2b's stated RATIONALE is inverted**: it says a dialog would mean
requests are diffed against membership instead of grant state, and v0.1.7 diffs
against membership deliberately. Expectation right, reason obsolete.

**2c — FAILS AS WRITTEN, AND THE FAILURE IS CORRECT.** Unchanged-and-denied
save produced no dialog. SMOKE.md expects one. That behaviour is precisely what
option A removed. **Pre-registered before the run**, with the falsification
clause that a dialog appearing would mean `reconcileGrants()` was not wired to
the narrowed diff at the save call site and P5b was wrong. It did not fire.

2c also carries **the same false claim as `grants.js` asymmetry 2**, in a third
file: "Until then it is the only recovery a denied domain has." FINDING-002
shipped the chip in v0.1.1. P1 and 2f both exercised it today.

**2d — ordering survives a real dialog — PASS.** One save dropped `g9.test` and
added `d2.test`; the dialog fired and `getAll()` returned the `d2.test` patterns
with no `g9.test`. **The `reconcileGrants()` code comment states this ordering
as an unverified belief — it is now verified on Chrome 151 and the comment can
be updated.** Stated failure mode (`remove()` destroying the popup's JS context
before `request()` runs) did not occur.

**2e — delete and import — PASS.** Delete of a GRANTED domain revoked
`d2.test` and left `httpbin.org` untouched; P3 covered only denied domains, so
this is new coverage. Import of a hand-edited export produced **one dialog,
naming `imp2e.test` only**; `example.com` and `postman-echo.com` were revoked as
now-unreferenced, and `g1.test`, `g2.test`, `httpbin.org` and `localhost` were
all retained WITHOUT re-prompting. Final: 10 patterns over 5 domains,
`11 profiles · 5/10`.

**2f — grant affordance — PASS, INCLUDING THE KEYBOARD.** Dashed border present;
**Tab reached the chip and Enter fired the dialog**; after allowing, dot green,
border solid, chip inert, count `5/12` → `6/12`. Granted chips are not
clickable — grant-only is deliberate. SMOKE.md flags keyboard reachability as
"should be free — verify rather than assume"; **this is the first sitting in
which it was actually verified**, and it matters more now than it did, because
option A makes the chip the only in-app recovery path.

### Part 3 — badge honesty — PASS

| Step | Observed |
| --- | --- |
| 1 truthful states | ON → badge ON, `applying`; OFF → badge OFF, `paused` |
| 2 injected failure | badge red `!`; status `not applying — last sync failed` in red; `HeaderWright: rule sync failed — SMOKE Part 3 injected failure` at `sw.js:201`, a HANDLED `console.error`, not an unhandled rejection |
| 2 tooltip | `Chrome rejected the last rule registration: SMOKE Part 3 injected failure` |
| 3 failure outranks toggle | toggle read OFF, badge still `!` — does not assert a teardown that may not have happened |
| 4 recovery | badge ON, `applying`, red cleared |

**A WRONG CLAIM WAS MADE AND CORRECTED BY MEASUREMENT.** The tooltip was first
asserted to be unimplemented, on the grounds that `popup.js` reads only
`sync.ok` and never `sync.error`. That grep found nothing and was treated as
proof of absence. The tooltip exists and renders correctly. **A grep that finds
nothing is not a proof of absence** — the same failure shape as the instrument
nulls elsewhere in this sitting, but stated as fact rather than as a prediction
to test. Caught only because the measurement was run anyway.

### Part 3b — sync serialization — PASS

Five profile saves on fresh domains (`r1.test`–`r5.test`, all denied) plus rapid
master toggling. **No `Rule with id N does not have a unique ID` at any point**,
badge never entered the failure state, final `16 profiles · 5/15 · applying`.
Preserve log confirmed ON before the saves began.

**SMOKE.md points at the wrong console.** It says "Popup console open, Preserve
log ticked". `syncRules` is created and called entirely in `sw.js`; every entry
point and the queue's `onError` handler at `sw.js:218` live there. **The
unique-ID error surfaces in the SERVICE WORKER console.** Following the printed
instruction means watching a console where the error cannot appear and reporting
a clean run — a FALSE PASS, unlike the other five defects.

**Limit of what this row establishes.** Denying all five dialogs meant no
`permissions.onAdded` / `onRemoved` events fired, so those two entry points were
not exercised here. 2a and 2e produced many grant and revoke events with no
unique-ID errors, but the row as run covers the storage path only.

### Part 4 — validator bounds — PASS, both rows settled

**4a — `MAX_RULE_ID` = 2147483647 CONFIRMED, no longer inferred.**

    2147483647 → ACCEPTED
    2147483648 → REJECTED: "Invalid type: expected integer, found number."
    4294967295 → REJECTED: same

Signed 32-bit. The rejection message shows Chrome's type coercion failing before
any range check, which is WHY the bound is what it is, not merely that it is.

**4b — HTAB is our CHOICE, not a platform limit.** Chrome accepted `a\tb` as a
header value. `isValidHeaderValue()` refusing HTAB is HeaderWright being
stricter than both RFC 9110 and the platform. Decision 2026-08-04 stands; the
comment in `lib/rules.js` should now say so with sitting G as evidence.

Both probes cleaned up; status remained `applying`.

### Part 5 — generated rule ids — PASS

Fixture `hw-fixture-id-ceiling.json` built with the repo's own
`serializeProfiles()` at this commit and round-tripped through the committed
`parseProfilesFile()` before use. sha256
`270e9e85f17d64c22394dabf35a3e838831098ec94bd97ff9afba8ac4ceca6d4`.

| Step | Observed |
| --- | --- |
| 1 ceiling imports | 1 profile, id 2147483647 |
| 2 next id | **`id: 1`** — lowest-free allocation; a v0.1.1 build yields 2147483648 and latches |
| 3 both register | `rules: 2 [1, 2147483647]`, `sync: {error: null, ok: true}` |
| 4 id reuse | id 1 freed by delete and REALLOCATED to the next profile; both rules register |

**Step 3 is wrong as written.** It expects 2 rules, but step 2 never says to
grant the new profile's domain. Denied, the first reading was `rules: 1
[2147483647]` with `sync: {ok: true}` — which reads as a silent shortfall.
`runSync()` builds rules only for profiles whose domains are granted, so one
rule for two profiles was correct. Granting took it to 2. **Step 2 must say to
allow the dialog, or step 3 must expect 1 and say why.**

Step 4 confirms in a browser the claim the code comment makes: reuse is safe
because every sync rebuilds the whole rule set.

5b not run — it recreates by hand a latch the generator can no longer reach, and
deliberately corrupts storage. Deliberate skip, not a deferral.

### Part 6 — over-cap import refusal — PASS

Fixtures generated with `serializeProfiles()` and pre-verified against the
committed parser. Varying header names per profile (FINDING-021), shared
`postman-echo.com` domain, so **5000 profiles imported with ZERO permission
dialogs**.

    hw-fixture-cap-5000.json  sha256 dcaacec46e41fc91b83faf7fd344b332f529cb18ac7dfea89b933263e57b6466
    hw-fixture-cap-5001.json  sha256 1d1d0a81c7fcd496032be239d64e8101953d440dd30194cfd6cd221abf8d332d

| Step | Observed |
| --- | --- |
| 1 at the cap | `profiles: 5000`, `rules: 5000`, `sync: {ok: true}`, **no truncation warning** |
| 2 over the cap | refused, config untouched |
| 3 A4 regression | `5000 / 5000 / {ok: true}` — **identical to step 1** |

Refusal verbatim, naming both numbers as specified:

> Import failed: this file has 5001 profiles. The most that can be applied is
> 5000. Remove at least 1 profile from the file and try again.

The truncation branch in `sw.js` stayed silent, which is correct — it is
retained as defence in depth and its firing would mean something wrote to
storage outside import and the form.

The popup rendered 5000 profiles and scrolled to `p5000` without reported
difficulty on Chrome 151.

### Part 7 — domain dedup and count agreement — PASS

| Step | Observed |
| --- | --- |
| 1–2 dedup on save | input `example.com, EXAMPLE.com, example.com` → **ONE chip**, status `2 profiles · 2/2` — chips and count agree |
| 3 export | `"domains": ["example.com"]`, single entry |
| 4 idempotence | `diff` empty |
| 5 **legacy storage** | duplicates written directly to `hw:profiles`, bypassing both validators; popup closed and reopened; **still ONE chip**, status still `2/2` |

**Step 5 is the one that matters.** Normalization runs on READ, so a user
upgrading from v0.1.1 with duplicate domains in storage sees the corrected
display immediately without re-saving anything. Finding 7's failure — two counts
of the same thing disagreeing in one view — does not reproduce.

### Part 8 — live state while the popup is open — PARTIAL

**Steps 2–3 — PASS, and this is the row carrying finding 8.** Popup open
throughout, failure injected from the service worker console, status line
updated **IN PLACE** to `not applying — last sync failed` with the tooltip
carrying Chrome's message. No reopen. A v0.1.1 build shows `applying` beside
green dots while the badge goes red.

Consistent with Part 3 step 3: the status read `not applying` while the toggle
read OFF, failure correctly outranking the toggle.

**Step 5 — PASS.** Grant revoked from the Details panel with the popup open;
the count moved `2/2` → `1/2` without a reopen.

**Step 7 — PASS, and it is the harder half.** Editor open with unsaved text in
the header value field; a storage change fired from the console; the form kept
its contents and the view did not switch back to the list. Re-render touched the
list and status line only.

**Step 4 — NOT RUN. The instrument was destroyed four times, and every one was
the same defect.** A wrapper on `chrome.declarativeNetRequest.updateDynamicRules`
does not survive its context, and each attempted restore was a guess that made
the state worse: a saved reference lost to a service-worker restart; a
`Object.getPrototypeOf(...)` guess that set the method to `undefined`; a
`delete` that removed the property entirely, turning "injected failure" into "is
not a function"; and a bind on an already-undefined reference. Recovered only by
reloading the extension, which closes the popup and therefore forecloses the
row.

**This lesson was already in this file.** Sitting B's Resume section:

> Re-arm after any popup close — the context is destroyed with it, and a wrapper
> that died silently reads identically to a genuine failure.

It was transcribed into the sitting G notes earlier the same day and then
violated four times within the hour. **Capture and restore must be in ONE paste,
and a stub that cannot be restored must be cleared by reloading rather than by
guessing at the API surface.**

Step 6 (debounce) skipped: a "no perceptible lag" judgement, meaningful only at
5000 profiles.

### Part 9 — delete confirmation — PASS, all seven steps

Confirmation verbatim:

> Delete "Test1" and its 1 domain? This cannot be undone.

| Step | Observed |
| --- | --- |
| 1 appears, nothing deleted | PASS — names profile and domain count, singular agreement correct |
| 2 Cancel is safe | PASS |
| 3 confirm deletes and revokes | PASS — `example.com` released, no surviving reference |
| 4 no native dialog | PASS — popup never closed by itself |
| 5 retraction | PASS — withdrew when the profile vanished via a storage write from another context |
| 6 view change abandons it | PASS |
| 7 import closes it | PASS — never two confirmations at once |

Steps 5–7 are the substantive ones: a confirmation that stays honest when the
world changes underneath it. A stale confirmation naming a deleted profile, or
two armed at once, are the shippable failures and neither occurred.

One reading needed decomposition. `getAll()` returned `[]` after the step 3
delete, where `postman-echo.com` was expected to survive. Resolved from the
setup screenshot: `postman-echo.com` was already gray BEFORE the delete, revoked
by hand from the Details panel during Part 8 step 5. `example.com` was revoked
by the delete, correctly. Confirmed by re-grant and a control delete:
`retain: ['*://*.postman-echo.com/*', '*://postman-echo.com/*']`.

### Part 10 — export plaintext-secrets notice — PASS, all six steps

Notice verbatim:

> Exported to headerwright-profiles.json. Header values are saved in plain text
> — if any are tokens or cookies, treat the file as a secret.

| Step | Observed |
| --- | --- |
| 1 notice appears | PASS — names the file and states the risk |
| 2 reads NEUTRAL, not as an error | PASS — soft gray, clearly distinct from the danger colour on the same element |
| 3 both themes | PASS — checked in dark and light; `--ink-soft` and `--line` resolve correctly across the dark-block redefinition |
| 4 channel still carries errors | PASS — notice REPLACED by `Import failed: profile 1, header 1: missing or empty header name.` in the error colour |
| 5 no confirmation before export | PASS |
| 6 export closes a pending delete | PASS — confirmation withdrew, notice appeared in its place, never both |

**Steps 2–4 are the rows the suite structurally cannot do.** The suite proves
the `.notice` class is DEFINED; it cannot see what colour anything renders.
Step 4 is the stronger half: a one-way class toggle would make every future
import rejection read as a success, which is worse than the defect v0.1.2 fixed.

### Part 11 — subdomain application and upgrade path — PARTIAL (step 5 only)

**Step 5 — PASS.** Native dialog for a fresh domain, verbatim:

> "HeaderWright — Modify HTTP Request Headers" has requested additional
> permissions.
>
> **It could:**
>
> Read and change your data on all p11.test sites and p11.test

It does name the site and its subdomains. Recorded because **this is the
user-visible cost of the FINDING-018 fix and it had never been written down.**
Two observations attach to it. Chrome renders the wildcard as "all X sites" and
the apex as bare "X", so the domain appears twice with no evident distinction —
Chrome composes this string, HeaderWright supplies only the two patterns.
And Chrome's fixed wording says **"Read and change"** although HeaderWright has
no `webRequest` and no code path observes traffic; the store description ("No
webRequest — this extension cannot read your traffic") is the only thing
correcting that. Inherent to the architecture, and an argument for the
description's wording rather than a defect.

**Steps 1–4 — NOT RUN. FIXTURE UNAVAILABLE.** They require an echo endpoint
reachable at BOTH an apex and a subdomain. `sub.postman-echo.com`,
`a.b.postman-echo.com` and `sub.httpbin.org` were each tried and none resolve;
no host with a wildcard DNS record was available.

**This is the part SMOKE.md states the selftest structurally cannot do.** The
suite proves the permission set and the DNR host set cover the same hosts, but
that is two string oracles agreeing with each other; only Chrome can say the
header reaches the wire on a subdomain, and through v0.1.3 the construction was
right, the oracle said yes, and the wire said nothing. **v0.1.4's central claim
has no browser evidence in this sitting**, and neither does step 4, the
over-application check that a suffix confusable receives NO header — which
SMOKE.md calls a worse bug than the one being fixed.

Not a v0.1.7 gap: this release touched `grants.js` only and left pattern
construction alone. It is a standing gap in the suite's coverage.

**Step 6 onward — DEFERRED.** See the fixtures section.

### Part 12 — revocation under migration — DEFERRED ENTIRE

Both preconditions fail. SMOKE.md states Part 12 continues from Part 11 step 6
with a domain still gray, and its own PRECONDITION requires a Chrome profile
with no approval history for the hostnames used. `hw-test` accumulated approvals
for ten hosts over this sitting. Recorded as one deferral with one reason rather
than as separately considered rows.

### Part 13 — collision refusal — PARTIAL (form rows only)

**Step 3 — PASS, and SMOKE.md names it the row that cannot be skipped.** Two
profiles, `c1.test` and `notc1.test`, both writing `X-Collide`. **Both saved.**
`"notc1.test".endsWith("c1.test")` is true, so a string-suffix test would refuse
two configurations covering disjoint hosts. It did not.

**Step 1 (form half) — PASS.** `sub.c1.test` against `c1.test` is a real overlap
and became one only in v0.1.4. Refused, verbatim:

> Not saved: header "x-collide" is also written by "C1" on an overlapping
> domain. Two profiles cannot write the same header on the same request. Change
> the header or the domains, then save.

**Step 2 — the STRICT decision — PASS.** Both profiles set `X-Collide` to the
SAME value, so the outcome no longer depends on order. Refused anyway, same
message. This is the deliberate choice in `antrixy/project-planning/decisions.md`, confirmed at the
surface a user is most likely to report as wrong.

The collision MARKER wording (Part 14, where two markers were on screen) is
distinct from the form refusal — "Not applying … so neither applies" versus
"Not saved … then save". FINDING-026's fix working: written for the surface it
appears on, not reused.

**Wire rows, step 4 storage before-state, steps 5 and 6 — NOT RUN.** They
require an echo server at `127.0.0.1` with `c1.test`, `sub.c1.test` and
`notc1.test` resolving to it. The claim that a refused pair applies NEITHER
header remains without browser evidence in this sitting; OBS-C10 banks only the
v0.1.4 before-state.

### Part 14 — popup containment — PASS (step 4 NOT REACHED)

| Step | Observed |
| --- | --- |
| 1 long list, 8 profiles | master toggle visible without scrolling; status line visible without scrolling; list scrolls independently and reaches the eighth; **scrollbar confined to the list** |
| 2 OBS-D12 configuration | 3 profiles, two collision markers on screen: **Add profile reachable by scrolling, and the master toggle never leaves view** |
| 3 confirmation row | OBSERVATION: at 8 profiles the confirmation is NOT visible without scrolling, and nothing indicates the popup continues below |
| 4 small display | **NOT REACHED** |

Step 2 is the direct comparison against OBS-D12, which recorded Add profile
pushed below the fold at exactly three profiles on v0.1.5. Containment holds at
the worst realistic case — three profiles with two full-height markers.

Collision marker verbatim, both cards carrying one, neither silently the loser:

> Not applying: header "x-same" also written by "Test3" on an overlapping
> domain. Two profiles cannot write the same header on the same request, so
> neither applies. Change the header or the domains in one of them.

Step 4: Chrome was resized well below the popup's height and **the popup
rendered at full size, overflowing past the window edge** — Chrome does not
clamp it to the window. Sub-600px containment has no evidence either way.
Recorded as NOT REACHED, not as a pass, per the step's own instruction.

Step 3 is recorded as an observation per SMOKE.md and nothing was fixed during
the run.

---

## FINDING-030 — five independent sightings, and the finding is MIS-SCOPED

The operator hit this five times across the sitting, four of them unprompted and
while doing something else:

1. **Delete confirmation**, during P3. Operator's wording, kept: *"when I delete
   the delete confirm button remains hidden. So to a user it will look like
   nothing happened."*
2. **Import confirmation**, Part 1 step 5 — and it made the round-trip check
   VACUOUS, because Replace was never clicked and the diff was empty by
   construction.
3. **Import result message**, Part 6.
4. **Part 9 step 3**, the formal row, at 8 profiles.
5. **Part 14 step 3**, at a stated profile count with two collision markers.

Structural cause, read off `popup.html` at this commit: `header` and
`footer#status-line` are `flex: none` siblings of `main` and are pinned.
Everything else — the profile list, the Add profile / Export / Import row, and
BOTH `#import-confirm` and `#delete-confirm` — lives inside `main`, which is
`flex: 1 1 auto; overflow-y: auto`.

**The finding as filed says "the delete confirmation lands below the fold". The
evidence says every transient message renders inside the scrolling region, and
the only pinned surface is the status bar.** Rescoped in `FINDINGS.md` on this
evidence.

The operator proposed pinning the bottom action row as the status row is pinned.
Recorded as a proposal: it is a real improvement and structurally the same move
that fixed FINDING-022, but it does NOT close the finding, because both
confirmations sit below the list inside `main` and would stay there. **Two
candidate fixes, not one.**

Ruled for the next release, not this one. A UI change mid-sitting invalidates
the build every prior row was scored against.

## FINDING-029 — three sightings

The canonical-form echo appeared three times: the Part 13 form refusal
(`"x-collide"` for a field reading `X-Collide`), the Part 14 collision markers
(`"x-same"` for `X-Same`), twice on screen at once. Open, roadmap item 3, and
the shape of the fix is still unruled.

## Six procedure defects in SMOKE.md

All found by running the document rather than reading it. Five are stale —
a step whose meaning stopped being true when something else shipped, and nobody
re-read it. **One would have produced a FALSE PASS.**

| # | Where | Defect |
| --- | --- | --- |
| 1 | Part 0 step 6 | "No prompt means the grant never dropped" — falsified by sitting C's approval cache |
| 2 | Part 2a setup | "any header" on overlapping domains is UNSAVABLE since FINDING-021 shipped in v0.1.5 |
| 3 | **Part 2a fixture** | `example.com` + `api.example.com` — the wildcard subsumes the subdomain, so **the row passes on a build where retention is broken** |
| 4 | Part 2c | Expectation inverted by the v0.1.7 ruling; also carries the same false "only recovery" claim as `grants.js` |
| 5 | Part 2b | Rationale backwards — expectation still correct |
| 6 | **Part 3b** | Points at the POPUP console; `syncRules` runs entirely in `sw.js`, so the error cannot appear there — **a false pass, not a false alarm** |

Two further corrections are owed for reasons outside SMOKE.md's own text: Part 5
step 3 does not say to grant the new profile's domain, and Part 1 step 5 has no
step confirming the import was applied.

## The two missing fixtures

Every deferral in this section traces to one of these. Both are cheap to acquire
and neither is a v0.1.7 gap.

1. **A domain with a wildcard DNS record and an echo endpoint.** Blocks Part 11
   steps 1–4 and Part 13's wire rows — including the part SMOKE.md says the
   selftest structurally cannot cover.
2. **A v0.1.3 install plus a Chrome profile with no approval history for the
   test hostnames.** Blocks Part 11 step 6 onward, Part 12 entire, and the
   runbook's Part C (P6/P7).

## Part E row status

| Part | Verdict |
| --- | --- |
| 0 revocation baseline | PASS |
| 1 core application | PASS |
| 2 permission lifecycle | PASS (2c fails as written, correctly) |
| 3 badge honesty | PASS |
| 3b sync serialization | PASS |
| 4 validator bounds | PASS — two constants now measured |
| 5 generated rule ids | PASS |
| 6 over-cap import refusal | PASS |
| 7 domain dedup | PASS |
| 8 live state | PARTIAL — step 4 NOT RUN (instrument) |
| 9 delete confirmation | PASS |
| 10 export notice | PASS |
| 11 subdomain and upgrade | PARTIAL — step 5 only |
| 12 revocation under migration | DEFERRED ENTIRE |
| 13 collision refusal | PARTIAL — form rows only |
| 14 popup containment | PASS (step 4 NOT REACHED) |

**Nothing in Part E blocks v0.1.7.** Every deferral is a standing gap in the
suite's fixtures, not a gap in this release, which touched `lib/grants.js` only.


# Sitting F — the store-CRX row, v0.1.5 -> v0.1.6

**2026-09-04, after publication.** One row, run on the STORE-INSTALLED copy
(`ooapgilielelobkkcdlnkenkflbnnmhi`) and updated by Chrome itself.

**This closes a question carried since before v0.1.5.** Every layout reading in
sitting E was taken on unpacked builds swapped by hand. This is the path a real
user takes: Chrome replacing the code underneath a live install that already
holds its own storage and grants. OBS-D13 closed the equivalent question for
the collision refusal; nothing had closed it for containment.

**The row was time-limited and nearly lost.** Chrome auto-updates on its own
schedule, so the "before" reading exists only until it does. The install was
found still on 0.1.5 and the baseline was taken before touching Update.

---

## OBS-F1 — FINDING-022 measured on a published build, before and after

**Setup.** Store-installed v0.1.5, five profiles, one header each, on
`sub.f1.test`, `f2.test`, `f3.test`, `f4.test`, `f5.test`. No collisions. Two
profiles happen to share the display name `Test2`; duplicate names are
permitted and are not part of this row.

**Baseline, v0.1.5:**

    version 0.1.5   origins []   rules 0
    status line: "5 profiles · 0/5 domains granted · applying"

    innerHeight 600   docScrollH 681   mainCanScroll false   headerTop 0
    after scrolling the DOCUMENT to its end:
    docScrollTop 81   headerTop -81   footerBottom 600.27

**After Chrome's own Update, v0.1.6:**

    innerHeight 600   docScrollH 600   mainCanScroll true    headerTop 0
    (measured with `main` scrolled to its end)

**All three indicators flip:**

| | v0.1.5 | v0.1.6 |
| --- | --- | --- |
| `docScrollH` vs `innerHeight` | 681 vs 600 — the DOCUMENT scrolls | 600 vs 600 — it does not |
| `mainCanScroll` | false — `main` is not a scroll container | true |
| `headerTop` after scrolling | **-81**, the toggle is off-screen | **0**, pinned |

`headerTop: -81` is the numeric form of the defect FINDING-022 describes, and
it is the first time it was measured rather than observed. The status line was
simultaneously pushed past the viewport bottom.

**The update preserved everything it should.** Extension ID unchanged, storage
intact, all five profiles present, grants unchanged by the update itself. No
removal, no unpacked reload — Chrome's Update button and nothing else.

**THE v0.1.5 THRESHOLD IS NOW MEASURED.** Six profiles with no collision
markers overflowed a 600px popup by 81px. FINDING-022's original text estimated
six; OBS-D12 measured three WITH two collision markers. The two numbers are
consistent — the markers cost roughly the ~110px each that was estimated — and
both now rest on readings rather than one on an estimate.

---

## OBS-F2 — one approval granted two domains, on a store build

Before the update, a permission dialog was approved by mistake. The status line
moved from `0/5` to `2/5` domains granted — **one approval, two domains.**

That is FINDING-028's signature (`reconcileGrants()` requesting the full
ungranted set rather than the domain acted upon), and this is the first time it
has been seen on a STORE build rather than an unpacked one. Recorded as
corroboration for that finding, not as a new one: the action that triggered the
dialog was not recorded, so this does not establish which path requested.

**What it does establish** is that the behaviour is not an artifact of unpacked
loading, which was a live alternative explanation for OBS-E5.

---

## Correction found while running this row

`antrixy/project-planning/handoffs/headerwright/NEXT.md` (planning repo) states the store fixture "holds
one granted profile". At the start of this row it held one UNGRANTED profile
(`origins: []`), and it now holds five with two granted. The fixture's purpose —
the 0.1.2 re-prompt test — was discharged long ago, so this is bookkeeping
rather than a problem.

**It is a lesson 11 instance inside the file that carries lesson 11**, recorded
on the same day that lesson was promoted. A file stating a fixture's contents
needs a re-read when the fixture changes, and nothing prompted one.

---

# Sitting E — v0.1.6 popup pass — COMPLETE

**2026-09-04.** Procedure: `test/SMOKE.md` Part 14. Predictions pre-registered
in `test/RUNBOOK-2026-09-04-v016.md`, frozen before the browser opened.

**THIS SITTING TOUCHED NO WIRE, AND THE RECORD SHOULD NOT BE READ AS IF IT
DID.** Every reading below is about what the popup displays. No rule was built
differently, no grant was requested differently, no header changed. The oracle
is the screen, which is the weakest one this project has used — so every row is
recorded with the measurement that produced it rather than a verdict alone.

## Environment

    Build under test    antrixy/headerwright, initially 7e138f1 (v0.1.6)
                        AMENDED MID-SITTING — see OBS-E1
    Extension           unpacked, Developer mode
    Profiles            TWO Chrome profiles (deviation — see below)
                        "clean"  : v0.1.6 only, no approval history
                        "legacy" : v0.1.3 first, upgraded in place to v0.1.6
    Hostnames           p1.test - p9.test, none reused from sittings A-D
                        None resolve. No echo server, no /etc/hosts.

**DEVIATION 1 — two profiles, not one.** The runbook's section 2 says one
profile suffices, written when Phase C was assumed unreachable. C became
reachable once the v0.1.3 tag was found to be fetchable, and a legacy grant
makes the migration notice render inside the scrolling region on every popup
open — which would have changed the layout P1-P3 were frozen against. A second
profile keeps Phase A answering the question it was written to answer. No row's
conditions were altered.

**DEVIATION 2 — rows reordered.** A2 was run last rather than second, to avoid
deleting five profiles and rebuilding them. A2's colliding configuration is
what B2 imports, so running them adjacently is also cheaper. No row's
conditions were altered.

**DEVIATION 3 — the build was amended mid-sitting.** Unavoidable; see OBS-E1.
Rows P1-P12 were all taken AFTER the amendment. Nothing was measured against
the broken build except OBS-E1 itself.

---

## OBS-E1 — THE FIX BROKE THE POPUP. Found on first open, before any row.

**The most important observation of the sitting, and it falsifies a design
choice rather than a line of code.**

v0.1.6 capped the popup with `max-height: min(600px, 100vh)`. On first open, at
ZERO profiles, the popup rendered as a header, a footer, and a two-pixel sliver
between them — the top border of the empty-state box. **Add profile was
entirely clipped. The extension could not be used at all.**

Measured in the popup console:

    innerHeight       107
    bodyMaxHeight     "107px"
    bodyHeight        107
    mainHeight         22
    mainScrollHeight  141

**Cause: `vh` IS CIRCULAR IN A POPUP THAT SIZES TO ITS CONTENT.** Chrome
derives the popup viewport from the body height; the body height was capped by
`100vh`; `min()` takes the SMALLER term. A small viewport produced a smaller
cap, which produced a smaller viewport. It settled at 107px.

**The source comment defending the choice was wrong, and wrong in a specific
way worth recording.** It claimed that if `100vh` were dishonest, "600px still
binds". That is false for `min()`, which selects the smaller operand — a
dishonest small `100vh` binds TIGHTER, not looser. The claim was reasoned, not
measured, and it was propagated into the FINDINGS entry and the session handoff
before a browser ever saw it.

**Fix applied mid-sitting: `max-height: 600px`.** Re-verified 273/273 with 31
mutants killed, including a new mutant that reinstates the exact broken line.

**What the suite did and did not do.** The selftest passed 272/272 against the
broken build and all six FINDING-022 declaration checks passed. THEY WERE RIGHT
TO. They read the stylesheet as text and prove the declarations exist; the
source comment and SMOKE Part 14 both say so explicitly. A new check —
`F022: the body cap uses NO viewport unit` — now pins the defect, but it exists
only because a browser said so. Nothing in the suite could have predicted it.

**This is the argument for browser sittings, stated in one observation.** A
release that was code-complete, selftest-green, mutation-clean and committed
was unusable on first open.

---

## Layout containment — P1, P2, P3 CONFIRMED

Eight profiles, one header each, all grants denied.

    innerHeight   600     mainH        514.06
    mainScrollH   925     canScroll    true
    docScrollH    600

After scrolling `main` to its end (`scrollTop 411`):

    headerTop     0       footerBottom 600

**`docScrollH == innerHeight` is the reading that proves the mechanism** rather
than the appearance: the document itself does not scroll. The list scrolls
between a fixed header and a fixed footer, and the toggle and status line
remain at the viewport extremes with the list fully scrolled.

---

## OBS-E2 / P6 CONFIRMED — the direct OBS-D12 comparison

**This is the row the release exists for.** Three profiles, two of them
colliding (`p2.test` and `sub.p2.test`, both writing `X-Test`), seeded from the
service worker console because the write path refuses it. Two collision markers
on screen — the exact configuration OBS-D12 measured on v0.1.5.

    before   scrollTop 62    addTop 529.75   visibleNow true
    after    addBottom 558.59   headerTop 0   footerBottom 600

**OBS-D12 recorded Add profile pushed below the fold with the toggle scrolled
away at exactly this configuration.** It is now reachable with both pinned
elements held. FINDING-022's narrow fix does what it was scoped to do.

Minor: the popup opened at `scrollTop 62` rather than 0. Not a defect; recorded
because it was measured.

---

## OBS-E3 / P7 CONFIRMED — the delete confirmation lands below the fold

Eight profiles, Delete clicked on the FIRST, list at top:

    visible true    scrollTop 0    confirmTop 978
    viewportH 600   offscreenBy 378.47

The confirmation renders at the bottom of the list view, below all eight
profiles and the Add profile bar. Nothing auto-scrolled. Nothing on screen
indicated the popup continued below.

**NOT A REGRESSION, and the distinction matters for whoever fixes it.** Before
v0.1.6 the popup grew to Chrome's 600px ceiling and then scrolled bodily, so a
confirmation this far down was also off-screen. What v0.1.6 changes is that the
pinned footer now sits flush at the bottom, which READS as the end of the
popup when it is not. **The defect is the missing cue, not the position.**

Raised as FINDING-030. Not fixed — the runbook says record and leave, and the
one-line remedy (`scrollIntoView()`) is new behaviour under the patch policy.

---

## P8 CONFIRMED — the editor scrolls, with the threshold recorded

Two readings, because the first did not exercise the prediction:

    6 header rows    mainScrollH 521   overflowed —      reachable true
    10 header rows   mainScrollH 665   overflowed true   reachable true
                     headerTop 0       footerBottom 600

**At six rows the form never overflowed**, so the scrolling half of P8 was not
tested; the runbook's estimate of six was wrong. At ten it overflowed and the
form scrolled inside `main` with Save and Cancel reachable and both pinned
elements held. Both readings are recorded because the threshold is more useful
than the pass.

---

## P5 CONFIRMED — the cap releases when it should

One profile:

    innerHeight 246    bodyH 246.41    mainScrollH 160

The popup sized to its content, nowhere near the cap. This is the other half of
containment: a cap that never released would mean a mostly-empty 600px popup
for the common single-profile case.

---

## OBS-E4 / P9, P10 CONFIRMED — the FINDING-026 write-path messages

**P9, the save refusal, verbatim:**

> Not saved: header "x-test" is also written by "Test2", "Test3" on an
> overlapping domain. Two profiles cannot write the same header on the same
> request. Change the header or the domains, then save.

No "not applying". Names the header. Names BOTH other profiles. States the way
out. Fits the error area at 380px without overflow — sitting D's P8 predicted
the v0.1.5 message would overflow and was wrong, so this was a real test rather
than a reused assumption.

**P10, the import refusal, verbatim** (exporting the colliding configuration
and re-importing it):

> Import failed: "Test2" and "Test3" both write header "x-test" on overlapping
> domains, and two profiles cannot write the same header on the same request.

**The problem stated ONCE. One full stop.** OBS-D8 stated it twice and ended in
two — `...one of them..`. All three defects closed.

**The screenshot of P10 is the best evidence of why the finding mattered:** the
import refusal appears directly beneath two card markers that legitimately read
"Not applying:", and no longer echoes them. That contrast was the argument.

FINDING-027 reproduced as expected — HeaderWright refused a file HeaderWright
wrote. Known, open, unchanged, and the runbook says not to treat it as a
regression.

---

## OBS-E5 — a DELETE path issued a permission REQUEST

**Not predicted. Not in the runbook. The most substantive new defect found.**

With all eight profiles' grants denied (`0/8 domains granted`), deleting
profiles produced a host-permission REQUEST dialog. One approval granted the
full v0.1.6 origin set for every surviving profile:

    *://*.p1.test/*  *://*.p2.test/*  *://*.p3.test/*  *://*.p4.test/*
    *://p1.test/*    *://p2.test/*    *://p3.test/*    *://p4.test/*

Four domains the user never approved during setup, granted from a delete
confirmation.

**The revoke direction is CORRECT**, which narrows the diagnosis considerably.
Later in the sitting the service worker logged:

    HeaderWright: revoking 4 host grant(s) no profile references —
    *://*.p3.test/*, *://*.p4.test/*, *://p3.test/*, *://p4.test/*

So grants do not leak. `reconcileGrants()` appears to compute `toRequest` from
every ungranted domain in the SURVIVING set on any mutation, rather than only
on the paths where a request is warranted. Deleting should only ever revoke.

**Not a status-line defect.** `0/8` was accurate before the grant and `4/4`
accurate after; the honesty surface tracked correctly throughout. The defect is
that the request was offered at all.

Adjacent to FINDING-024, which describes the same mechanism for LEGACY domains
specifically. This is the broader case. Raised as FINDING-028.

---

## OBS-E6 — popup flicker during a delete

Observed during one delete, not reproduced deliberately. Recorded because it
was seen, not because it is understood. Possibly the popup re-laying out as the
list shrank, which is new surface area from the containment change. No
measurement taken.

---

## OBS-E7 — the header name is echoed in canonical form, not as typed

Two instances, both visible in single screenshots:

- The card marker for a profile seeded with `X-Test` reads `"x-test"`.
- The SAVE REFUSAL reads `"x-test"` while the form field directly above it
  still shows `X-Test` as the user typed it.

Lowercasing for COMPARISON is correct and is why collisions are detected at
all. Echoing the canonical form back to the user is the defect: a message
quoting a header they did not write is harder to match against their own
configuration. Raised as FINDING-029.

---

## P11 CONFIRMED — the migration path, end to end

Legacy profile: v0.1.3 installed, one profile `Legacy` on `p9.test`, grant
APPROVED under v0.1.3. Verified narrow before upgrading:

    origins: ["*://p9.test/*"]        <- one pattern, no wildcard sibling

**C0 caught a setup error and is the reason this row exists.** The first
attempt found `origins: []` and no `hw:profiles` — the Chrome profile had
v0.1.3 loaded but no HeaderWright profile had ever been created, so no grant
existed. Without the precondition check the upgrade would have shown no
migration notice and P11 would have been recorded as FAILED on a fix that is
fine.

Upgraded by swapping the folder contents at the SAME path and reloading, so the
extension ID was preserved (`bkhpnhlpfhjhahjkgaobkckpbjpkkmbh`). Notice
verbatim:

> HeaderWright now requests access to subdomains, so headers set for
> example.com also apply on api.example.com. 1 domain granted under an earlier
> version does not cover this yet, and its headers will not apply until
> re-approved. Click any underlined domain below to re-approve it.

Singular agreement throughout — "1 domain", "does not cover", "its headers" —
a branch never previously exercised. The chip is visibly underlined; the notice
names that marker.

**The honesty surface holds across migration.** Status line read `0/1 domain
granted` while Chrome still held the narrow grant. It counts COVERAGE, not
permissions.

**The grant was NOT silently widened.** After upgrade, before clicking:

    origins: ["*://p9.test/*"]        <- unchanged

After clicking the chip and approving:

    origins: ["*://*.p9.test/*", "*://p9.test/*"]

Notice gone, dot green, `1/1 domain granted`. Migration stays user-approved,
which is FINDING-018's principle intact.

---

## P14 FALSIFIED — the tooltips render. FINDING-023 is NOT REPRODUCIBLE.

**The prediction was that no tooltip would appear anywhere in the popup, at low
confidence. It was wrong.** Both tooltips rendered on hover:

- Master toggle: *Apply all profiles on or off*
- The MIGRATING chip: *p9.test: this domain was granted under an older version
  that did not cover subdomains. Headers will not apply until you click to
  re-approve.*

FINDING-023 is filed as "the domain chip's tooltip never renders", and its
stated harm is that the migration explanation is reachable only through
DevTools. **The chip tooltip rendered, on the migration state specifically —
the exact case the finding is about.** Sitting D's observation was wrong or
environment-specific.

**Consequence: FINDING-023 is withdrawn as not reproducible.** The entry
written for v0.1.6 asserted the cause was "not established" and the text
"reachable only through DevTools". Both claims are now false and were corrected
before tagging.

**What survives.** The migration notice's wording and its three selftest checks
stay. Naming the underline is still worth having — it is simply not repairing a
defect, so the justification changes from "the only channel is unreachable" to
"a second channel is cheap, and the notice and the stylesheet should agree".

**Open and NOT guessed at in the entry:** what sitting D actually observed.
Candidates include a granted `<span>` rather than a `<button>`, DevTools
holding focus, or too short a hover. Unresolved.

---

## P12 CONFIRMED — no errors

Console filtered to Errors only, both contexts: nothing. Issues panel reports
**0 errors, 0 warnings, 1 informational**.

The informational item is *"No label associated with a form field"* — the
`.toggle` `<label>` wraps its `<input>` without a `for` attribute, so a screen
reader may not announce the master toggle. **Not a v0.1.6 defect and not a
regression**; static markup advice. Carried as an accessibility item for
v0.1.7 rather than dropped.

The issue COUNT rose from 1 to 19 to 31 during the sitting, which was
initially read as errors accumulating. It is the same single informational item
repeating per added header row. Recorded because the wrong reading was acted on
before the filter was applied.

---

## P4 — CONFIRMED at 600px; THE SUB-600 CASE NOT REACHED

    innerHeight 600   bodyMaxH "600px"   bodyH 600
    docScrollH  600   headerTop 0        footerBottom 600

`bodyMaxH` reads `600px`, confirming the circular cap is gone. `docScrollH ==
innerHeight` with both elements pinned.

**But the prediction's actual condition was never produced.** P4 asked what
happens when Chrome sizes the popup BELOW 600px. The Chrome window was reduced
to roughly 380px tall and the popup viewport still reported 600 — **Chrome
sizes an action popup independently of the parent window**, as an overlay
rather than a constrained child.

**So the known limit documented in `popup.html` — that a viewport shorter than
the cap would let the body scroll bodily — is not merely unfixed. It is
UNOBSERVABLE on this hardware, and may require an actual short display.** The
source comment was revised after this sitting: claiming a known limit that
nobody can reproduce overstates what is known.

The original P4, as written, was superseded by OBS-E1 — which was the same
failure mode arriving universally rather than on small displays.

---

## Row status

    P1  toggle pinned at 8 profiles            CONFIRMED
    P2  status line pinned at 8 profiles       CONFIRMED
    P3  list scrolls independently to p8       CONFIRMED
    P4  pinned below 600px viewport            CONFIRMED at 600; sub-600 NOT REACHED
    P5  popup sizes to content at 1 profile    CONFIRMED
    P6  Add profile reachable (OBS-D12 cfg)    CONFIRMED
    P7  delete confirmation below the fold     CONFIRMED — 378px
    P8  editor scrolls, Save reachable         CONFIRMED at 10 rows
    P9  save refusal, no "not applying"        CONFIRMED
    P10 import refusal, one statement/one stop CONFIRMED
    P11 notice names the marker, chip underlined CONFIRMED
    P12 no new console errors                  CONFIRMED
    P14 no tooltip anywhere                    FALSIFIED — tooltips render

    OBS-E1  circular vh cap; popup unusable    FIXED mid-sitting
    OBS-E5  delete path issues a request       -> FINDING-028
    OBS-E6  popup flicker during delete        recorded, not diagnosed
    OBS-E7  header echoed in canonical form    -> FINDING-029
    P7      confirmation visibility            -> FINDING-030

## Corrections applied after this run, before it was finalised

- **`extension/popup/popup.html`** — the cap changed to `600px` and its comment
  rewritten around the measurement. A second revision removed the overclaim
  about the sub-600 limit, which P4 showed is unobservable here.
- **`test/selftest.mjs`** — added `F022: the body cap uses NO viewport unit`.
  272 -> 273.
- **`test/mutate-collisions.py`** — added a mutant reinstating the circular cap.
  30 -> 31, all killed.
- **`FINDINGS.md`** — FINDING-023 rewritten as WITHDRAWN, not reproducible.
  FINDING-022's "which term binds is not established" paragraph replaced with
  the measurement. FINDING-028, 029, 030 raised.
- **`test/RUNBOOK-2026-09-04-v016.md`** — two errors of mine, left in place as
  the historical record and corrected here rather than edited: section 2 says
  "on the tagged tree" when the release sequence tags AFTER the sitting, and
  its preflight number is 272, now 273. The prediction table was NOT edited.

---

## OBS-D13 — the refusal reaches an install CHROME UPDATED — post-publish row

**2026-09-02, the day after sitting D.** Taken after v0.1.5 was published to
the Chrome Web Store, on a real store install that Chrome updated itself. This
is the row the whole "store CRX" question reduced to, and it is the only
observation of the build-path refusal on Chrome's own update mechanism rather
than a manual reload.

**Provenance, stated plainly because it differs from the runbook.** The clean
`hw-fixture` profile built in sitting D phase A was deleted before this could
be run. The row was recovered on a WORKING Chrome profile — real everyday
extensions installed, not a clean one — which still had HeaderWright 0.1.4 from
the store, ID `ooapgilielelobkkcdlnkenkflbnnmhi`. The window existed only
because 0.1.5 had just published and this install had not yet auto-updated: on
0.1.4 a colliding pair can still be created, and on 0.1.5 it cannot.

**Before, on 0.1.4, re-established on this profile immediately prior:**

```
sub.f1.test:8080   -> x-fix: B
```

Same pair as OBS-D1 (Test1 `f1.test` X-Fix=A, Test2 `sub.f1.test` X-Fix=B),
reproducing the second-profile-wins result on a second independent install.

**Updated via `chrome://extensions` -> Update.** Card flipped 0.1.4 -> 0.1.5,
ID unchanged. No uninstall, no reload of an unpacked folder, no storage
editing — Chrome's own update path.

**After:**

```
popup      2 profiles · 2/2 domains granted · applying     badge ON
           both cards marked, both dots GREEN
           NO migration notice (expected — v0.1.5 adds no permissions)
wire       f1.test:8080       -> (no x-fix)
           sub.f1.test:8080   -> (no x-fix)
```

**BOTH SIDES SKIPPED.** Test1 was applying correctly and had no part in the
change; it stopped applying too. Registered prediction was that this would be
identical to OBS-D4's storage-written case in every respect — **right**.

**What it settles.** OBS-D4 established the build-path refusal reaching an
install where no write occurred, but reached that state by editing storage from
the service worker console. Whether Chrome's real update path behaved the same
was an assumption. It no longer is. The two paths produce identical popup state
and identical wire results.

**A note on how this row was managed, worth keeping.** It was carried as a ship
BLOCKER across several sessions under the description "the smoke tests ran
against an unpacked build rather than the store artifact." That description was
overspecified. On inspection the only thing it could falsify was Chrome's
auto-update mechanism versus a manual reload-in-place — the extension id does
not enter any code path, and sitting C had deliberately preserved the id by
reusing the folder. It was then argued to be permanently unrunnable, on the
grounds that the store serves only the current version. That was also wrong:
the release ZIPs are in the repo, and in the end the row was runnable on
Chrome's update path for the cost of ten minutes on the day of publish. A
requirement described by what it REPRESENTS rather than what it TESTS will
outlive its usefulness and block work it was never protecting.

---

# Sitting D — v0.1.5 collision refusal — COMPLETE

**2026-09-01.** Runbook: `test/RUNBOOK-2026-09-01-v015.md`, predictions frozen
before Chrome opened. **13 of 15 predictions right, 2 wrong.** Both wrong ones
are recorded below with their original text.

**OBS-D13 above was taken 2026-09-02, after publish** — the post-publish row
this sitting's phase A was built to enable. It carried its own registered
prediction, which was right.

## Environment

- Chrome 151.0.0.0, macOS 10.15.7 (UA string).
- Two Chrome profiles, never both active — store 0.1.4 and unpacked 0.1.5 would
  each register DNR rules and make every wire reading uninterpretable.
  - `hw-fixture` — HeaderWright 0.1.4 **from the Chrome Web Store**, id
    `ooapgilielelobkkcdlnkenkflbnnmhi` confirmed before use.
  - `hw-13` — 0.1.5 unpacked from the tagged tree, id
    `ddgomchkggjoehcoeibmmnfaakjanmce` (path-derived, expected).
- Fresh hostnames, none reused from sittings A–C: `f1.test sub.f1.test`,
  `c1.test sub.c1.test`, `n1.test notn1.test`, `s1.test sub.s1.test`,
  `e1.test`. All nine confirmed resolving to 127.0.0.1 before Chrome opened.
- Echo server on `:8080`. Every wire reading taken by browsing in Chrome, never
  by curl — curl does not carry the extension.

## Prediction results

| # | Result | Note |
| --- | --- | --- |
| P1 single winner on 0.1.4 | RIGHT | OBS-D1 |
| P2 winner is the first-created profile | **WRONG** | OBS-D1 — B won. The most useful result in the sitting. |
| P3 no header on the wire for a colliding pair | RIGHT | OBS-D4 |
| P4 both cards marked | RIGHT | OBS-D4 |
| P5 chips green, badge ON, count unchanged | RIGHT | OBS-D7 |
| P6 one warning per sync, not per pair | RIGHT | OBS-D11 |
| P7 identical-value save refused | RIGHT | arrived early, OBS-D3 |
| P8 message overflows the form at 360px | **WRONG** | OBS-D3 — renders in four lines, legible |
| P9 confusables both apply | RIGHT | OBS-D6 |
| P10 storage-written pair stops applying | RIGHT | OBS-D4 |
| P11 unrelated profile still saves | RIGHT | OBS-D10 |
| P12 collision can be edited away | RIGHT | OBS-D10 |
| P13 cap outranks collision as the reason | RIGHT | OBS-D9 |
| P14 marker survives popup reopen | RIGHT (incidental) | held across ~12 opens; not a designed check |
| P15 colliding export cannot be re-imported | RIGHT | OBS-D8 — new finding |

---

## OBS-D1 — the winner on 0.1.4 is NOT order-based — P2 WRONG

Phase A, store 0.1.4, profile `hw-fixture`. Two profiles created in this order:

```
id 1  Test1  f1.test       X-Fix set "A"    (created first)
id 2  Test2  sub.f1.test   X-Fix set "B"
```

Creation order, id order and storage order all coincide, deliberately — the
same non-discriminating shape as OBS-C10.

```
f1.test:8080       -> x-fix: A      (control: only Test1 matches. Rules registered.)
sub.f1.test:8080   -> x-fix: B      (both match. ONE value.)
```

**P1 right:** one winner, no concatenation, no duplicate header.

**P2 wrong.** The registered prediction was that the first-created profile
wins. It did not. All three order-based candidates favoured Test1 and all
three are ruled out for this configuration.

**THIS CONTRADICTS OBS-C10 ON DIRECTION, and the difference is diagnostic.**

| | domains | first-created | winner |
| --- | --- | --- | --- |
| OBS-C10 | `shared1.test` / `shared1.test` — identical | Test = A | **A** — first wins |
| OBS-D1 | `f1.test` / `sub.f1.test` — apex vs exact | Test1 = A | **B** — second wins |

Same extension version, same creation order, same id order, same storage
order, opposite outcome. **No single order-based rule explains both cells.**
The one differing variable is the domain relationship, which makes specificity
the leading hypothesis — when both rules match the host equally, something
order-like decides; when one matches exactly and the other by subdomain, the
exact match wins. Two cells is not a mechanism, and this is not a resolution.

**Why it matters beyond the record.** The v0.1.5 roadmap originally planned to
assign DNR priorities by list order and mutation-test the result by reordering
profiles. OBS-C10 was described there as the banked before-state. Had that
plan gone ahead, the mutation test would have been anchored to a baseline that
points the WRONG WAY in the apex/subdomain case — which is precisely the case
FINDING-018 made common. The oracle was not merely non-discriminating, as was
argued when refusal was chosen; on this evidence it was misleading.

The release does not depend on resolving it. Both configurations are refused
by v0.1.5, so the mechanism never needs to be known. See FINDING-021.

**Fixture preserved.** `hw-fixture` was closed after this reading and is not to
be touched until 0.1.5 is live and Chrome updates it — see the post-publish row
in the private handoff. A colliding pair cannot be created on 0.1.5, so this
fixture cannot be rebuilt after publish.

---

## OBS-D2 — an apex grant silently covers subdomains for later profiles

In `hw-13`, granting Test1 on `c1.test` and then adding Test2 on
`sub.c1.test` produced **no permission dialog** for Test2; the footer went
straight to `2/2 domains granted`.

Cause: `originsForDomain("c1.test")` emits `*://*.c1.test/*`, and Chrome's
`*.` form covers the apex and every subdomain. Chrome had nothing new to ask
for. This is the same fact recorded from the extension's side in the
FINDING-025 material (`*://*.hw.test/*` genuinely IS the whole grant), now
observed from the user's side.

**The contrast in the same session is what makes this solid.** Test4 on
`notn1.test` DID produce a dialog, because `*://*.n1.test/*` does not cover it.
Silent where coverage exists, prompting where it does not.

This retires the UNCONFIRMED note from phase A, where the reporter was unsure
whether Test2 prompted. Same shape, clean profile, unambiguous answer.

---

## OBS-D3 — the write path refuses at the form — P7 early, P8 WRONG

Attempting to save a second profile on `sub.c1.test` writing the same header
name as an existing profile on `c1.test` was refused in the form. Verbatim:

```
Not applying: header "x-collide" also written by "Test1" on an overlapping
domain. Two profiles cannot write the same header on the same request, so
neither applies. Change the header or the domains in one of them.
```

**P8 wrong.** The registered prediction was that the ~50-word message would
overflow the form error area at 360px. It renders in four lines, fully
legible, form usable underneath.

**Consequence for SMOKE Part 13 step 1.** The step as written — create two
colliding profiles through the UI, grant both, observe the wire — is
UNREACHABLE on 0.1.5, because the write path refuses the second save. Steps 1
and 4 collapse into the storage-write procedure. The document needs correcting.

**Defect found by rendering it.** See FINDING-026: "Not applying" is false
here, since nothing was saved.

---

## OBS-D4 — the build path refuses on the wire — P3, P4, P10 RIGHT

The reachable route to a colliding pair on 0.1.5 is to create it non-colliding,
grant it, then change one field in storage. Same profiles, same grants,
one header name renamed from `X-Collide-2` to `X-Collide` from the service
worker console:

```
BEFORE    c1.test:8080      -> x-collide: A
          sub.c1.test:8080  -> x-collide-2: B, x-collide: A
DURING    c1.test:8080      -> (nothing)
          sub.c1.test:8080  -> (nothing)
AFTER     c1.test:8080      -> x-collide: A
          sub.c1.test:8080  -> x-collide-2: B, x-collide: A
```

All readings hard-reloaded; `Cache-Control: no-cache` / `Pragma: no-cache`
present on the DURING readings, confirming they are not repaints. One stale
reading was discarded during the run and retaken.

**BOTH SIDES SKIPPED, NOT ONE.** Test1 was applying correctly and had no part
in the change — Test2 moved underneath it — and Test1 stopped applying too.
This is the assertion that distinguishes refusal from silently picking a
winner, and `c1.test` showing nothing is what proves it.

This exercises the BUILD path, not the write path: the storage write bypassed
`saveProfile()` entirely. It is therefore the browser evidence for the half of
the fix that reaches an install FINDING-018 pushed into a collision, where no
write is happening and no write-time check can see it.

---

## OBS-D5 — the refusal is scoped to the colliding pair

With Test1/Test2 marked and skipped, Test3 (`n1.test`), Test4 (`notn1.test`)
and Test5 (`e1.test`) applied normally in the same profile set. A collision
does not leak into unrelated profiles.

---

## OBS-D6 — suffix confusables are not a collision — P9 RIGHT

Two profiles both writing `X-Confuse`, on `n1.test` and `notn1.test`:

```
n1.test:8080      -> x-confuse: A
notn1.test:8080   -> x-confuse: B
```

Both saved, both granted, both applied, no markers on either card.

`"notn1.test".endsWith("n1.test")` is TRUE, so a string-suffix test in
`domainsOverlap()` would have refused this pair. The leading dot in
`` a.endsWith(`.${b}`) `` is the whole difference, and this is its wire control.

---

## OBS-D7 — the honesty exception, observed — P5 RIGHT

With both profiles colliding and applying nothing, the popup read:

```
2 profiles · 2/2 domains granted · applying          badge: ON
```

Both domain dots GREEN. The per-profile marker was the only surface telling
the truth.

**This is sharper than the README correction drafted before the run.** That
draft covered the green dot and the granted count. The status line literally
reads **`applying`**, and the badge reads **ON**. The README's "What you see is
what's true" bullet needs to cover all four, not two.

The behaviour is deliberate and consistent — `status.js` defers
`activeRuleCount` and `skippedProfileIds` to a future minor on the grounds that
new signal is a feature — but the README does not yet say so.

---

## OBS-D8 — a colliding configuration exports but will not re-import — P15 RIGHT

Export of the colliding state SUCCEEDED and produced a file. Importing that
same file was refused:

```
Import failed: this file has profiles that would write the same header on
overlapping domains, which has no defined winner. Not applying: header
"x-collide" also written by "Test2" on an overlapping domain. Two profiles
cannot write the same header on the same request, so neither applies. Change
the header or the domains in one of them..
```

`serializeProfiles()` does not validate; `parseProfilesFile()` now does. So
v0.1.5 can produce a file it will not accept. See FINDING-027.

---

## OBS-D9 — reason precedence holds at scale — P13 RIGHT

Imported a generated fixture of 5001 profiles (1.2 MB) containing a deliberate
`X-Both` collision between `example.com` and `api.example.com`. Refused:

```
Import failed: this file has 5001 profiles. The most that can be applied is
5000. Remove at least 1 profile from the file and try again.
```

The cap won; the collision was not mentioned. A file is rejected for the first
thing wrong with it, and the cap is both cheaper to explain and cheaper to fix.

**No perceptible delay** parsing 1.2 MB and running the collision scan over
4999 distinct header names in the popup. This is the first Chrome-side data
point against the cost note in `collisions.js`, whose 3 ms / 319 ms figures are
Node's. The 319 ms worst case (one shared header name across distinct domains)
was NOT exercised here.

Profile list survived intact at `4 profiles · 4/4 domains granted` — a refused
import changes nothing, because `parseProfilesFile()` throws before
`setProfiles()` runs.

---

## OBS-D10 — the editing exemption works — P11, P12 RIGHT

**Unrelated save, with a collision outstanding.** Test5 on `e1.test` saved
normally while Test1/Test2 were still colliding. Without this an upgraded user
would be locked out of every save with delete as the only exit — FINDING-015's
reasoning, one release on.

**The collision can be edited away.** Editing Test2's header name to
`X-Collide-2` saved successfully — the fix path is not refused — and BOTH
markers cleared, Test1's included. Storage confirmed the edit landed before the
wire was read.

---

## OBS-D11 — the warning fires per sync and has no dedupe — P6 RIGHT

```
HeaderWright: 2 profiles not applied — overlapping domains write the same
header with no defined winner (FINDING-021): x-collide [1, 2]
```

One line per sync, listing all collisions with both profile ids — not one line
per pair, as registered.

**No dedupe.** Six or seven identical lines accumulated across the run, one per
storage write while the collision persisted (adding Test3, Test4, Test5 and
their grants). Not a defect — the service worker console is developer-facing —
but a long session with a standing collision produces a wall of identical
lines.

**It releases correctly.** After the collision was edited away, the console was
cleared and a sync forced by toggling the master switch off and on. No warning.
Nothing is keyed on stale state.

---

## OBS-D12 — v0.1.5 makes FINDING-022 fire sooner

The Add profile button was pushed below the fold at **three profiles**, where
FINDING-022 records six. Two collision markers at roughly 110px each cost about
a profile and a half of vertical space, and the marker appears exactly when the
user needs to reach Edit.

Not a blocker — the list scrolls — but it raises the priority of the v0.1.6 UI
pass and changes FINDING-022's trigger threshold.

---

---

# v0.1.4 — COMPLETE

**STATUS: CLEARED TO SHIP.** The five rows sitting B left BLOCKED, and the four
it left unrun, were completed in sitting C (2026-08-29) in a fresh Chrome
profile with no approval history — the precondition sitting B's "Resume"
section named. The DO-NOT-SHIP condition is lifted. Sitting C is recorded
first, below; sittings A and B follow unchanged.

Run across three sittings. Sitting A (2026-08-15) covered v0.1.4's own
behavior; sitting B (2026-08-15) covered the v0.1.3 -> v0.1.4 upgrade path but
hit a Chrome approval-cache behavior that blocked five rows; sitting C
(2026-08-29) cleared them.

---

## Sitting C — clearing the blocked rows (newest)

Run in one sitting, 2026-08-29. Sitting C exists to clear the five rows sitting
B left BLOCKED and the four it left unrun. It was run in a NEW Chrome profile
`hw-clean` with hostnames never approved anywhere, which is exactly the
precondition sitting B's "Resume" section named. Every wire claim rests on the
echo server's own log read while browsing in Chrome, never on `curl`.

## Row status — sitting C

| Row | Status | Sitting |
| --- | --- | --- |
| Part 11 step 6 — last bullet (re-grant, wire check) | **PASS** | C |
| Part 11 step 6b — notice self-expires | **PASS** | C |
| Part 11 step 6c — fresh-install false positive | **PASS** | C |
| Part 11 step 6d — shared-domain render | **PASS** | C |
| Part 11 step 9 — "On all sites" survives reload | **N/A by design** | C |
| Part 11 step 10 — IP literal | **PASS** | C |
| Part 12 step 2 — edit releases | **PASS** | C |
| Part 12 step 3 — import releases | **PASS** | C |
| Part 12 step 5 — re-grant works after | **PASS** | C |
| Part 12 steps 6–7 — sweep provenance | **recorded** | C |

With these, every row in the v0.1.4 table above is now pass, documented, N/A,
or recorded. The DO-NOT-SHIP condition is lifted.

## Environment — sitting C (re-verified, not carried forward)

| Field | Value |
| --- | --- |
| Build under test | v0.1.4 (`~/hw/fresh`), upgraded in place from v0.1.3 (`~/hw/upgrade`) |
| v0.1.3 source | GitHub `v0.1.3` release ZIP, restored into `~/hw/upgrade` before load |
| `~/hw/upgrade` manifest | no `"key"` field — unpacked id is path-derived; the step-8 overwrite reused the same path |
| Chrome | 151.0.7922.174 (Official Build) (arm64) — newer than sittings A/B (`.138`); Chrome auto-updated in the two-week gap |
| OS | macOS 26.5.2 (Build 25F84) — same as sittings A/B |
| Extension id — `~/hw/upgrade` (hw-clean) | `ngdghcfocifikljohnikblmaepohecjo` (unpacked; path-derived; differs from A/B, new profile+path) |
| Launch flags | empty `--flag-switches-begin`/`--flag-switches-end` pair (no `chrome://flags` overrides), `--origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors` — identical to sittings A/B |
| Profile | NEW dedicated `hw-clean` (Chrome "Profile 9"), created this sitting, NOT signed in |
| Fixture hosts | all fresh, none reused from A/B: `up1.test`, `sub.up1.test`, `up2.test`, `ed1.test`, `ed1b.test`, `im1.test`, `fresh1.test`, `shared1.test`, `prov1.test`, `probe1.test`, `127.0.0.1` -> `127.0.0.1` |
| Echo server | `:8080`, reflects request headers as JSON. Ports 5000/7000 avoided — held by macOS Control Center (AirPlay) |
| Date | 2026-08-29 |

The new profile is the whole point: in a primed profile a silent re-grant reads
identically to a legitimate dialog-less pass, which is why sitting B could not
produce these rows. `hw-clean` was proven clean before use (see Probe).

## Probe — the fixture is valid, and a denial does not prime

Before any row, `probe1.test` was granted in `hw-clean`: **the dialog appeared**,
confirming the profile carries no approval history. The probe grant/profile was
then removed.

A denial sub-check was run in the same breath: after denying `probe1.test`,
clicking the chip re-fired the dialog rather than granting silently. **Chrome's
approval cache records accepted grants only, not decisions.** This sharpens
sitting B's central finding: the cache is populated by acceptance, so a denied
origin stays clean. It is also why step 6c (below) is trustworthy on a denied
host.

---

## Part 11 step 6 — migration re-grant, on the wire — PASS

The row sitting B could not reach. v0.1.3 loaded from `~/hw/upgrade`, `up1.test`
and `up2.test` each granted under it (both dialogs fired; 2/2 granted). Baseline
captured on the OLD build:

```
up1.test:8080/       -> xheader: True      (apex applies on v0.1.3)
sub.up1.test:8080/   -> (no xheader)        (finding-18 subdomain failure, on the v0.1.3 RELEASE ZIP loaded unpacked — NOT the store CRX; see the correction below)
```

### CORRECTION 2026-09-01 — this row was not run on the store build

As originally written this block said the subdomain failure was observed
"live on the store build." It was not. The environment table three sections
up records the v0.1.3 source as the GitHub `v0.1.3` release ZIP restored into
`~/hw/upgrade` and loaded unpacked, with a path-derived id — which is why the
step-8 overwrite had to reuse the same folder path. The store CRX was never
installed in `hw-clean`.

The error was authored at observation time, not introduced in transcription:
the sitting-C session notes carry the same phrase in OBS-C3's heading, three
lines below the environment block that contradicts it. The build was named by
what it REPRESENTED rather than by where it came from. Both records are
corrected; the session notes need the same edit.

What this does and does not change. The FINDING-018 reproduction itself stands
— the release ZIP is the v0.1.3 source and the subdomain failure is a property
of that code, not of the packaging. What is NOT established is that the store
CRX behaves identically on the upgrade path, because a store install has a
stable extension id and an unpacked one has a path-derived id, and the
approval cache is keyed per origin per extension. The genuine-upgrade and
host-approval rows therefore remain OWED against a real store install:
install 0.1.3 from the Chrome Web Store into `hw-clean`, upgrade to 0.1.4, and
re-run only those two rows. Nothing else in sitting C depends on it.

`~/hw/upgrade` then overwritten in place with v0.1.4 (same path, id preserved);
extension reloaded. Post-upgrade popup: both dots GRAY, `0/2 domains granted`,
migration notice present and PLURAL (2 domains). Reload preserved the install —
grants recognised, not wiped — confirming the path-derived id held across the
overwrite.

**P-CACHE — registered prediction was WRONG.** Before clicking, the prediction
on record was that the chip click would grant SILENTLY (per-host cache),
because the earlier follow-up had seen a wildcard granted silently for an
apex-approved host. Observed instead: clicking the gray `up1.test` chip
produced a **dialog**. Accepting it turned the dot green.

```
up1.test:8080/       -> xheader: True
sub.up1.test:8080/   -> xheader: True       (THE FIX, on the wire)
```

**Conclusion.** On the genuine legacy-upgrade path, Chrome's approval cache is
per-PATTERN, not per-host: the v0.1.4 request carries the never-approved
`*://*.up1.test/*` wildcard, so Chrome prompts. The migration notice is
therefore truthful — it tells the user to re-approve and a re-approval dialog
genuinely appears. The earlier silent-widening observation (sitting B) came
from a contaminated profile where the wildcard forms had likely been approved
before; it does not generalise to a clean upgrade. This is the pass/fail the
release turns on, and it passes.

## Part 11 step 6b — notice self-expires on the last re-grant — PASS

After `up1.test` went green the notice tracked the count down: text became
SINGULAR ("1 domain ... its headers"). Re-granting the LAST gray domain
(`up2.test`, dialog fired, 2/2) made the migration notice **vanish in the same
render**. It stayed gone across popup close+reopen AND a full extension reload.
Migration state is cleared and persisted, not merely hidden.

## Part 11 step 6c — fresh-install false positive — PASS

A profile for `fresh1.test` was added in a fresh v0.1.4 install (`~/hw/fresh`,
never ran v0.1.3) and the permission dialog was DENIED. Resulting chip: gray
dot, **no** migration notice, **no** dashed underline (plain text). This is the
distinguishing test finding-18/O-2 shape motivated: a never-granted domain is
visually distinct from a legacy-needs-reapproval domain (gray + dashed
underline + notice). The never-granted state does not false-positive as
migrating.

## Part 11 step 6d — shared-domain render — PASS

Two profiles ("Test", "Test2") both scoped to `shared1.test`, granted once.
Both chips render green, both cards clean, and the status line reads
`1/1 domain granted` — the unique domain counted once, not once per profile.
Grant accounting dedupes by domain across profiles. (A transient first-render
flicker was suspected but could not be reproduced on demand; recorded as
unconfirmed, not a defect.)

## OBS-C10 — overlapping profiles resolve to ONE winner — banked, not a v0.1.4 row

**Not a v0.1.4 row.** Recorded in sitting C because the fixture was already
standing, and transcribed here on 2026-09-01 as the before-state v0.1.5's
FINDING-021 fix is measured against. It gated nothing in v0.1.4.

Two profiles on `shared1.test` — the same "Test"/"Test2" pair as step 6d —
both setting header `xheader`, Test to `A` and Test2 to `B`, master toggle ON.

```
shared1.test:8080/   -> xheader: A        (one value only)
```

One winner. No concatenation, no duplicate header, no error, nothing in the
popup indicating that a second profile wanted a different value — both chips
green, both cards clean.

**WHAT THIS DOES NOT ESTABLISH, and the limit is structural rather than a gap
in the run.** Why `A` won is not determined by this observation. It is equally
consistent with profile-slot order, creation order, DNR rule-id tie-break (all
rules carry `priority: 1`), and storage order. In this configuration all four
predict `A`: the profiles were created in the order Test, Test2, so
`nextRuleId()` gave them ids 1 and 2, `saveProfile()` appended them in that
order, and the id order and the insertion order coincide. The observation has
no discriminating power BY CONSTRUCTION, and separating the four would need a
matrix varying one factor at a time.

**Why it was nevertheless sufficient.** It is enough to justify refusal, which
only needs "one silent winner" to be true, and not enough to justify a
precedence rule, which would need the mechanism. That asymmetry is part of why
v0.1.5 took refusal — see FINDING-021.

**A note on how this was nearly lost.** OBS-C10 was the one observation in the
sitting-C notes that never reached version control, because it was not a
v0.1.4 row. In the interval, the v0.1.5 planning notes described it as
"already banked" and as the anchor for v0.1.5 "the same way
the 0.1.3 subdomain failure anchored 0.1.4" — a comparison the observation does
not support, since the subdomain failure WAS discriminating and this is one
cell. A record referenced confidently from a planning file and absent from the
repo is the shape worth watching for.

## Part 11 step 10 — IP literal — PASS

Profile scoped to `127.0.0.1`, granted (dialog appeared), header confirmed at
`127.0.0.1:8080/`. Exercises the `originsForDomain()` IP branch: an IP literal
emits only the exact pattern, no `*://*.<host>/*` wildcard. The absent wildcard
does not break the grant or the wire match.

## Part 11 step 9 — "On all sites" survives reload — N/A by design

Chrome's Details -> Site access offers HeaderWright no on-click/specific/all-
sites radio. Because `*://*/*` is declared only as an OPTIONAL host permission
and hosts are requested individually, Chrome renders the per-domain
"Automatically allow access on the following sites" list instead. The row as
written targets a control this permission model deliberately does not expose;
the minimal-permission design is the reason it is absent. Recorded N/A with
cause rather than skipped.

## Part 12 steps 6–7 — sweep provenance — recorded

The open question from `grants.js` (what pattern shape Chrome actually stores
for a user-visible grant) is now answered by observation. Chrome's Site access
list showed the granted patterns verbatim:

```
*://*.up1.test/*   *://*.shared1.test/*   *://*.ed1b.test/*   ...   *://127.0.0.1/*
```

The wildcard-subdomain form, scheme-agnostic (`*://`), exactly what
`originsForDomain()` emits — NOT scheme-specific (`https://...`). These patterns
MATCH `isManagedOrigin()`, so they are inside the sweep and reconciliation acts
on them; and they are not the all-hosts `*://*/*`, so the "On all sites"
carve-out is untouched. For user-visible grants of this shape the "shape
confined" guarantee holds.

## Part 12 step 2 — edit releases — PASS

Run from a virgin host to keep dialogs interpretable. `ed1b.test` granted
(dialog, header confirmed at `ed1b.test:8080/`), then the profile EDITED to
point away. After the edit:

```
ed1b.test:8080/   -> (no xheader)     (released, verified twice)
```

Chrome's Site-access list retains a `*://*.ed1b.test/*` ROW in an inactive
state rather than deleting it — a Chrome UI artifact, not a live stale grant.
The wire is authoritative: released. Cross-check that inactive-looking rows in
that list were merely dim, not revoked: `shared1.test:8080/` still returned
`xheader: A` throughout, confirming still-granted domains stayed active.

## Part 12 step 3 — import releases — PASS

`im1.test` granted and applying. An exported config with `im1.test` OMITTED was
imported. Import showed a confirm dialog ("Replace your 5 profiles with 4
profiles from ...?" — counts both sides before replacing). After Replace:
`im1.test` gone from the popup, status dropped `4/4 -> 3/3 domains granted`
(orphan reconciled away), and on the wire `im1.test:8080/` showed no xheader.
Import-path reconciliation matches the edit path.

## Part 12 step 5 — re-grant works after release — PASS, silent

The original 5-profile export was re-imported (re-adds `im1.test`). Replace
confirm dialog appeared; **no permission prompt** for `im1.test`. Wire:
`im1.test:8080/` shows `xheader: True` again. The reconciled-away grant is
re-established SILENTLY, because `im1.test` is a primed origin (approved earlier
this sitting; the approval cache persists across the step-3 revoke). Round trip
proven: grant -> release via import (step 3) -> re-grant via import (step 5).

---

## Silent re-grant confirmed on a SECOND path (delete/re-add)

Independently of step 5, a delete-then-re-add of `ed1.test` (approved earlier
this sitting) re-granted with **no dialog**. Two independent routes — import
(step 5) and delete/re-add — reach the same silent re-grant, which confirms the
cause is Chrome's per-origin approval cache and not a path-specific quirk. The
user-facing consequence: a user cannot fully "revoke" a same-session-approved
origin by removing or re-importing it; access returns without a prompt. Raised
in FINDINGS.md (finding 24 neighbourhood).

## Stray registered pattern — `ed2.test`

`*://*.ed2.test/*` appeared in the Site-access list although `ed2.test` is not
in `/etc/hosts` and no exported profile references it (the round-trip export in
step 3 confirms no `ed2` profile exists). Almost certainly registered during
delete/re-add experimentation. Harmless — the host does not resolve — but a
registered pattern with no referencing profile is residue worth a cleanup pass;
possibly F024-adjacent (mutation churn leaving patterns behind). Recorded, not
yet a finding.

## O-1 / approval-cache, restated for the clean profile

Sitting B concluded Chrome caches approval per origin and that a `request()`
for a previously-approved origin is silent. Sitting C both confirms this (steps
5, delete/re-add) AND bounds it: on a CLEAN origin the request prompts (probe,
step 6c, step 6, step 10 all fired dialogs), and the cache is populated by
ACCEPTANCE only (denials do not prime). The refined statement: release works;
re-acquisition of a previously-accepted origin is silent; a never-accepted
origin always prompts.


## Row status

| Row | Status | Sitting |
| --- | --- | --- |
| Part 11 steps 1–5 | PASS / recorded | A |
| Part 11 step 6 — non-consuming bullets | PASS | B |
| Part 11 step 6 — last bullet (re-grant, wire check) | **BLOCKED** | — |
| Part 11 step 6b — notice self-expires | **BLOCKED** | — |
| Part 11 step 6c — fresh-install false positive | not run | — |
| Part 11 step 6d — shared-domain render | not run | — |
| Part 11 step 7 — legacy grants retained | PASS | B |
| Part 11 step 8 — orphaned grant swept | PASS | B |
| Part 11 step 9 — "On all sites" survives reload | not run | — |
| Part 11 step 10 — IP literal | not run | — |
| Part 12 step 1 — delete releases legacy grant | PASS | B |
| Part 12 step 2 — edit releases | **BLOCKED** | — |
| Part 12 step 3 — import releases | **BLOCKED** | — |
| Part 12 step 4 — shared domain retained | PASS (contaminated) | B |
| Part 12 step 5 — re-grant works after | **BLOCKED** | — |
| Part 12 steps 6–7 — sweep provenance | not run | — |

Nothing in sitting B was observed on the wire. Sitting B evidence is
permission-state and UI observation only; the wire check for the migration
path lives in step 6's last bullet, which is blocked.

## Environment

Re-verified at the start of sitting B rather than carried forward. No drift:
identical Chrome build, OS build, profile, and extension set. The v0.1.4
record is therefore a single environment, not two.

| Field | Value |
| --- | --- |
| Build | v0.1.4 |
| Extension id — `~/hw/fresh` | `ddgomchkggjoehcoeibmmnfaakjanmce` (unpacked; path-derived) |
| Extension id — `~/hw/upgrade` | `hgpjoejhkalmdljiiicimonmokljpgn` (unpacked; path-derived) |
| Chrome | 151.0.7922.138 (Official Build) (arm64) |
| OS | macOS 26.5.2 (Build 25F84) |
| Profile | dedicated `hw-test` profile, NOT signed in |
| Other extensions | Google Docs Offline 1.109.1 (Chrome default; no DNR rules, no header modification) |
| Launch flags | `--origin-trial-disabled-features=CanvasTextNg|WebAssemblyCustomDescriptors`, with an EMPTY `--flag-switches-begin`/`--flag-switches-end` pair — confirming no `chrome://flags` overrides are active at all |
| Date | 2026-08-15 |

The two extension ids differ because the id is path-derived. That is what
makes the upgrade test valid: `~/hw/upgrade` has its own storage and its own
grant store, independent of the `~/hw/fresh` copy used in sitting A.

Profile isolation held throughout. In sitting B it was confirmed a second way:
the v0.1.3 card carried Chrome's "Unpacked extension" marker, which a synced
Web Store install would not, and only one HeaderWright copy was ever enabled.

## Fixture

Local echo endpoint on `:8080`. `/etc/hosts` maps `hw.test`, `sub.hw.test`,
`a.b.hw.test`, `nothw.test` (sitting A) and `alt.test`, `sub.alt.test`,
`orphan.test`, `keep.test` (sitting B) to `127.0.0.1`. Server sends
`no-store`; a cached 200 could otherwise let a stale header survive a
configuration change and read as a pass. `.test` is IANA-reserved, so nothing
resolves off-machine.

All five hosts were confirmed reachable (`200` from each) before sitting B
began, since the endpoint had to survive the break between sittings.

Sitting A profile: name `hw-test`, domain `hw.test`, header
`X-HW-Smoke: v014` (set), master toggle ON.

Sitting B legacy fixture, created and granted under **v0.1.3** in
`~/hw/upgrade`, sized so no domain would need rebuilding mid-run:

| Profile | Domain | Purpose |
| --- | --- | --- |
| L1a, L1b, L1c | `hw.test` | shared-domain retention (12.4), render cost (6d) |
| L2 | `alt.test` | the delete/edit/import cycle (12.1–12.3) |
| L3 | `orphan.test` | orphaned in storage pre-upgrade, for the step 8 sweep |
| L4 | `keep.test` | retention control for step 7, held untouched |

L1a's header value is `V014`; the rest are `v014`. Deliberate, left as-is.
Header values are case-sensitive on the wire, so this is a fixture property,
not a discrepancy.

---

## Sitting A — Part 11 steps 1–5

| # | Step | Result | Evidence |
| --- | --- | --- | --- |
| — | Baseline, zero profiles | control | `22:14:47 hw.test:8080/ -> (no injected headers)` |
| 1 | Apex applies | **PASS** | `22:28:11 hw.test:8080/ -> x-hw-smoke: v014` |
| 2 | Subdomain applies — THE FIX | **PASS** | `22:29:25 sub.hw.test:8080/ -> x-hw-smoke: v014` |
| 3 | Deep subdomain applies | **PASS** | `22:30:11 a.b.hw.test:8080/ -> x-hw-smoke: v014` |
| 4 | Confusable suffix does NOT apply | **PASS** | `22:31:10 nothw.test:8080/ -> (no injected headers)` |
| 5 | Dialog wording | recorded | see below |

Step 2 is the finding-18 case. The same request under v0.1.3 returns no
header while the popup shows a green dot. The baseline at 22:14:47 and the
pass at 22:28:11 are the same URL in the same terminal session with one
variable changed, so the header is attributable to the profile and nothing
ambient.

Step 4 is the over-application control and matters as much as step 2.
`nothw.test` ends with the same letters as `hw.test` but is not a subdomain of
it. Chrome matched on label boundary, not string suffix, in both the
`main_frame` and `image` request types.

Header application was observed on `main_frame` and on `image`
(`/favicon.ico`), so `RESOURCE_TYPES` is applying across types rather than
navigations only.

**Step 5 — permission dialog, verbatim:**

> "HeaderWright — Modify HTTP Request Headers" has requested additional
> permissions.
>
> It could:
>
> Read and change your data on all hw.test sites and hw.test

Chrome names both patterns — "all hw.test sites" for `*://*.hw.test/*` and
"hw.test" for `*://hw.test/*`. This is the user-visible cost of finding 18:
under v0.1.3 the dialog named only the apex.

---

## Sitting B — the upgrade path

### Pre-upgrade ground truth (v0.1.3)

Granted set under v0.1.3, read from the extension's own service worker:

```
4 ["*://alt.test/*","*://hw.test/*","*://keep.test/*","*://orphan.test/*"]
```

**Four apex patterns, zero `*://*.` wildcards.** This is what makes the
migration real rather than a fresh install wearing a version number, and it is
the "before" half the sweep is measured against. The v0.1.3 dialogs matched:
each named only the bare domain ("Read and change your data on hw.test"), with
no "and its subdomains" — the direct contrast to sitting A's step 5.

L3 was then orphaned by dropping every reference to `orphan.test` from
storage, leaving `5 L1a,L1b,L1c,L2,L4` and the grant count still at 4. A held
grant that no profile references is invisible to `diffDomainGrants()`, because
it never appeared in a profile-set change — precisely the condition step 8
exists to sweep.

The upgrade was an in-place overwrite of `~/hw/upgrade`
(`cp -R ~/hw/fresh/ ~/hw/upgrade/`), preserving the path and therefore the
extension id, storage, and grants. Both cards read 0.1.4 afterwards.

### Step 8 — orphaned grant swept — PASS

Captured at install time with the service worker console already open and
Preserve log enabled. Verbatim:

```
HeaderWright: revoking 1 host grant(s) no profile references — *://orphan.test/*   sw.js:202
```

Count 1, singular agreement correct, and the pattern is the orphan and only
the orphan.

### Step 7 — legacy grants retained — PASS

```
3 ["*://alt.test/*","*://hw.test/*","*://keep.test/*"]
```

Both halves of one sweep: `orphan.test` taken because nothing references it,
the other three retained because they are inside v0.1.4's wanted set. Still
apex-only — nothing had been re-granted yet. Observing swept and retained in
the same pass is stronger than either alone. Had the retained three been
dropped, every upgrading user would have silently lost their grants.

### Step 6 — migration surface — PASS (non-consuming bullets)

| Check | Observed |
| --- | --- |
| Profiles survived | 5 (L1a, L1b, L1c, L2, L4) |
| Dots | all GRAY |
| Chips | dashed underline, clickable |
| Notice | present, above the list, counts **3** domains, plural agreement correct |
| Status line | `5 profiles · 0/3 domains granted · applying` |
| Tooltip | correct (see below) |

**Migration notice, verbatim:**

> HeaderWright now requests access to subdomains, so headers set for
> example.com also apply on api.example.com. 3 domains granted under an
> earlier version do not cover this yet, and their headers will not apply
> until re-approved. Click any gray domain below to re-approve it.

**Tooltip, read from the DOM** (`document.querySelector('.domain.migrating').title`):

> hw.test: this domain was granted under an older version that did not cover
> subdomains. Headers will not apply until you click to re-approve.

Distinct from the never-granted string, which is what step 6c is meant to
prove cannot false-positive.

The status line is the finding-18 row. Master toggle ON, `applying`, and yet
`0/3 granted` with three gray dots. Under v0.1.3 this same state showed green.
Three independent surfaces agree on the count — notice says 3, status says
0/3, `getAll()` returned 3 — and `orphan.test` appears in none of them.

### Part 12 step 1 — delete releases the legacy grant — PASS

`chrome.permissions.remove` was wrapped in BOTH the service worker and the
popup context before acting. The revoke runs in `popup.js`, so the service
worker wrapper alone would have caught nothing.

Deleting L2 while `alt.test` was legacy-gray:

```
REMOVE CALLED ["*://alt.test/*"]    VM152:3
REMOVE RESULT true                  VM152:4
```

**Exactly one pattern, apex shape** — `heldOrigins` returned what was actually
held. The failure this step exists to catch (calling `remove()` with
`*://*.alt.test/*`, which succeeds vacuously while the real legacy grant stays
behind) did not occur. `*://alt.test/*` was absent from `getAll()` afterwards.

**Verdict is PASS, not DOCUMENTED. O-1 does not reproduce as a retention
failure.** See "O-1 resolved" below.

### Part 12 step 4 — shared legacy domain retained — PASS (contaminated)

Deleting L1a left `*://hw.test/*` held, with L1b and L1c still referencing it.
Finding 1b's invariant holds under migration.

**Contamination:** by the time this ran, `hw.test` and `keep.test` had been
re-granted to the full v0.1.4 pattern set — once by an accepted dialog, once
silently. The narrow claim (a shared domain is not released when one of
several referencing profiles is deleted) is unaffected, but the row was not
observed against a clean legacy-only state.

---

## The central finding of sitting B: Chrome caches permission approval

Discovered while trying to restore legacy-gray state, and it is the reason
five rows are blocked.

**Observed sequence.** After the wildcards were removed and the apex
re-granted (`2 ["*://hw.test/*","*://keep.test/*"]`, legacy-only), deleting
profile L1a — with **no dialog shown and no user interaction** — produced:

```
4 ["*://*.hw.test/*","*://*.keep.test/*","*://hw.test/*","*://keep.test/*"]
```

The extension's host access silently widened from apex-only to
apex-plus-all-subdomains during a delete.

**Discriminating test.** A profile was created on `novel.test`, a host never
approved in this Chrome profile. The dialog **did** appear:

> Read and change your data on all novel.test sites and novel.test

Denied. `getAll()` afterwards showed no `novel.test` residue in any form, and
deleting the test profile prompted nothing — `remove()` does not prompt, and
nothing unapproved remained to request.

**Conclusion.** Chrome caches permission approval per origin, per browser
profile, and that cache survives `permissions.remove()`. A subsequent
`request()` for a previously-approved origin is granted silently, with no
prompt. A never-approved origin still prompts normally. This is Chrome
behavior, not a HeaderWright defect.

### O-1 resolved

O-1 recorded that a host grant appeared to SURVIVE profile deletion, and that
re-creating the profile produced no dialog. Both observations are explained,
and the first was wrong about the mechanism.

The grant **is** released on delete. Step 1 verified it directly: `remove()`
called with the correct single pattern, result `true`, origin gone from
`getAll()`. What survives is Chrome's record that the user once approved that
origin. Re-creating the profile fires `request()`, which is granted silently —
so the end state is indistinguishable from a grant that never went away.

**Part 0's revocation rows resolve as DOCUMENTED**, with the sharper
description: release works; re-acquisition is silent.

### O-2 resolved — and O-2 was wrong

O-2's full text was dropped when this file was restructured for v0.1.4; it is
restored here with its resolution. As originally recorded:

> **O-2. The `chrome://extensions` Details panel UNDER-REPORTS the granted
> set.** With both patterns held, Site access listed only `*://*.hw.test/*`.
> Ground truth from the extension's own service worker returned
> `["*://*.hw.test/*", "*://hw.test/*"]`, length 2. Chrome appears to collapse
> the display, showing the broader pattern because `*.hw.test` covers the
> apex. [...] **Verify granted sets with `permissions.getAll()` in the service
> worker console, not by reading the Details panel.**

**The panel was correct.** It was not collapsing a display or under-reporting.
`*://*.hw.test/*` genuinely IS the whole grant — the apex pattern adds no
coverage, so there is no second thing to show. O-2 guessed the right mechanism
("`*.hw.test` covers the apex") and then drew the wrong conclusion from it.

The operational advice survives anyway, for a different reason:
`permissions.getAll()` reports the literal held set while the panel reports
effective access, and this run needed the literal set to distinguish legacy
from current grants. Use `getAll()` because it answers a different question,
not because the panel lies.

---

## Follow-up: wildcard subsumption CONFIRMED

Run after sitting B to settle candidate finding 4. Predictions were registered
before testing: if `*://*.host/*` covers the apex, then `contains()` on the
apex returns true, no dialog fires when a profile is created on the apex, and
the header applies on the wire.

Method: `wild.test` and `sub.wild.test` added to `/etc/hosts` — hosts never
approved in this Chrome profile, so the approval cache could not contaminate
the result. Only the wildcard was granted, via a direct `request()` that
bypassed `originsForDomain()`.

| Check | Result |
| --- | --- |
| Dialog for a wildcard-only request | "Read and change your data on all wild.test sites" — one clause, no apex clause |
| Granted set | `['*://*.wild.test/*']` — one pattern |
| `contains()` apex / sub / wildcard | `true` / `true` / `true` |
| Profile created on `wild.test` | **no dialog** — `reconcileGrants()` found nothing to request |
| Wire, apex | `[02:23:12] wild.test:8080/ -> x-hw-smoke: wild` |
| Wire, subdomain | `[02:23:53] sub.wild.test:8080/ -> x-hw-smoke: wild` |

Both also applied on `favicon.ico`. The server log carries its own control:
the same URL returned no injected header at `02:16:57`, `02:19:16` and
`02:22:12`, before the profile existed.

**Conclusion.** `*://*.host/*` subsumes `*://host/*` at every layer —
`contains()`, `reconcileGrants()`, and the DNR matcher. The apex pattern
`originsForDomain()` requests is redundant. It is not harmful: coverage is
correct either way, so v0.1.4 is right, just wordier than it needs to be. The
visible cost is one extra clause in the permission dialog.

**Not established:** whether subsumption runs the other direction. Nothing here
tests an apex-only grant against a subdomain request, and finding 18 implies it
does not. Do not read this as "the two patterns are interchangeable."

**Method error worth recording.** The first two attempts at the wire check used
`curl`, which produced no header and briefly read as a falsification. `curl`
does not route through Chrome, so `declarativeNetRequest` rules cannot apply to
it. The echo server's own log, read while browsing in Chrome, is the oracle —
as it was in sitting A. Any wire claim in this file rests on that log, never on
`curl`.

---

## Findings raised (candidates — belong in FINDINGS.md, not here)

Four observations about the product rather than about this run. Two were seen
on v0.1.3 code paths and are therefore pre-existing, not v0.1.4 regressions.

1. **Popup header and footer scroll out of view.** With six profiles, the
   master toggle and the status line both leave the viewport. The toggle is
   the primary control and the status line is the honesty surface findings 3
   and 8 exist to protect. Seen on v0.1.3. Not covered by SCOPE.md; the
   closest entry is a v0.2 note that a second header list "needs a layout
   answer that does not turn the popup into a form."
2. **Native tooltip never renders on hover.** The `title` attribute is
   constructed correctly — confirmed via the DOM — but no tooltip appeared on
   hover in this environment, so the text is reachable only through DevTools.
   Same shape as finding 18 and O-2: a surface asserting something the user
   cannot actually get at.
3. **Any profile mutation re-requests every remaining legacy domain.**
   Deleting L2 prompted for `hw.test` and `keep.test`, domains unrelated to
   the deleted profile. This is `reconcileGrants()` working as designed — a
   legacy-only domain is wanted-but-not-fully-granted, so it lands in
   `toRequest` by construction, and the FINDING 20 comment shows the tracking
   is deliberate. The unexamined consequence is that it contradicts the
   notice's own framing ("Click any gray domain below to re-approve it"),
   which implies a per-domain deliberate act. Combined with the approval cache
   above, the prompt may not appear at all, and the broadening is then
   invisible.
4. **A wildcard pattern subsumes the apex pattern. CONFIRMED.**
   `*://*.host/*` covers `*://host/*` at every layer, verified on the wire —
   see "Follow-up" above. `originsForDomain()` therefore requests a redundant
   pattern, which costs an extra clause in the permission dialog for no
   coverage gain. Not a correctness bug; a simplification for v0.1.5. Also
   resolves O-2.

---

## Blocked

These five rows cannot produce clean evidence in the `hw-test` Chrome profile,
because every test host now carries a cached approval.

| Row | Requires | Why blocked |
| --- | --- | --- |
| 11 step 6, last bullet | a gray domain, a dialog on chip click, and a wire check | previously-approved domains re-grant silently; the dialog will not fire |
| 11 step 6b | notice self-expiring after the LAST re-grant | needs held gray state; any mutation can silently restore the full grant |
| 12 step 2 | a legacy-gray domain to edit | same |
| 12 step 3 | a legacy-gray domain to import over | same; `alt.test` is also gone entirely, L2 having been deleted at step 1 |
| 12 step 5 | re-grant working after a release | needs an observable grant prompt |

The synthetic re-gray used during this sitting (remove wildcards, re-request
apex) reproduces legacy-only state but does **not** hold it: the state was
observed reverting to a full grant on the next unrelated mutation. It is not a
substitute for the precondition.

---

## Resume

**The blocked rows need a Chrome profile that has never approved these
hosts.** That is a new environment, not a continuation — a fresh profile means
re-establishing the launch flags and the extension load, and the evidence for
those rows must carry its own environment block.

Two ways to get there, either acceptable if recorded:

- A new dedicated Chrome profile, or
- The same profile with hostnames never approved in it (e.g. `hw2.test`,
  `alt2.test`), which is cheaper but leaves the old approval cache in place
  and should be noted as such.

Setup carried over from sitting B, still valid:

- `~/hw/upgrade` currently holds v0.1.4. Rebuilding a legacy fixture means
  restoring v0.1.3 there FIRST, granting under it, then overwriting that same
  directory again. The path must not change or the extension id changes with
  it and both storage and grant are discarded.
- Step 6c needs an extension that never ran v0.1.3. Use a third directory
  (`~/hw/clean`); `~/hw/fresh` and `~/hw/upgrade` both carry history.
- Only ONE HeaderWright copy enabled at a time.
- Wrap `chrome.permissions.remove` in the POPUP context, not just the service
  worker, before any Part 12 step. Re-arm after any popup close — the context
  is destroyed with it, and a wrapper that died silently reads identically to
  a genuine failure.
- Deny the re-request prompt (finding 3) unless the step calls for granting.

Environment must be re-verified rather than assumed, particularly the Chrome
version.

## Corrections applied to SMOKE.md

Both committed after this run, before this record was finalised.

- **Part 12 step 2's re-gray method was wrong as written.** Removing only the
  wildcard yields `0 []`, not legacy-only state, because the wildcard subsumes
  the apex (now confirmed — see "Follow-up"). Corrected to remove-then-request.
- **Part 12 gained a stated PRECONDITION**: it requires a Chrome profile with
  no approval history for the test hosts. Without it the gray state cannot be
  held and re-grant dialogs will not fire, which is what blocked five rows in
  this run. Cross-referenced from Part 11, which hits the same constraint at
  step 6.
