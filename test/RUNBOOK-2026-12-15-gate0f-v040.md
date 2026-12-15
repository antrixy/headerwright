# Runbook — GATE-0f on the published v0.4.0, clean profile, 2026-12-15

**COMMIT THIS FILE BEFORE CHROME OPENS.** Every prediction below is frozen on
commit. Outcomes are recorded in the Outcomes section at the end, keyed by
prediction id, and a wrong prediction keeps its original wording. Results go
to `test/EVIDENCE.md`. The GATE-0f row changes in `LEDGER.md` in the same
commit as the evidence.

Written against `b19e80d` (main). **The build under test is the v0.4.0
package the Chrome Web Store serves**, whose `extension/` is byte-identical
to tag `v0.4.0` = `0de9321`. Main's `extension/` is ALSO byte-identical to
the tag: the commits after it touch only `LEDGER.md`, `FINDINGS.md`,
`SCOPE.md` and files under `test/`. So bytes cannot tell an unpacked main
from the store build; the ID can (S-P1). Main supplies only the instruments
(`test/oracle/`, `test/initiator/`, `test/preflight.mjs`): oracle build
`c098c223e3b1`, initiator build `1e6dc8fd662c`, unchanged since GATE-0d.

Shape copied from `test/RUNBOOK-2026-12-11-gate0e-v030.md`. What changed from
it, and why, is listed after the decisions.

**Chrome.** Written for Chrome `158.0.8127.108` (Official Build) (arm64),
macOS 27.0.1 (26A434), as read on `chrome://version` in the AR-06b sitting's
new profile at 11:19 CT on 2026-12-15. GATE-0e, the v0.4.0 sitting and the
AR-06b sitting all ran on this build. A Chrome update is downloaded and
waiting ("Finish update"); it is not applied before this sitting (GF3).

## The row

`LEDGER.md` GATE-0f, added in this file's commit (GF1), content as GATE-0's:

    clean profile, store install
    store id ooapgilielelobkkcdlnkenkflbnnmhi and version 0.4.0
    save, then grant, then apply; one readback line
    one request and one response wire case
    initiator negative control

## Ten decisions, ruled 2026-12-15 before any prediction was written

Ash ruled GF1–GF10 "Recommended" in a message sent at 13:23 CT (19:23 UTC).
**GF1–GF10 name these decisions only.** The rows are S (setup), A, B, C, D
and Z. J1–J10 are GATE-0e's decisions, M1–M9 GATE-0d's, Q1–Q5 and Q4a
GATE-0c's, V1–V6 GATE-0b's; the ones that carry over are named below.

- **GF1. The row.** GATE-0f, a new row and not a retarget (G1), `open`,
  target `v0.4.0`, content as GATE-0's with "save, then grant". **It lands
  in this file's commit**, not one of its own first as GATE-0e's did (J1):
  nothing about what is frozen before Chrome opens changes.
- **GF2. The clean profile** is a brand-new Chrome profile made for this
  sitting, `hw-gate0-v040`, signed out. V1 carries over: Google Docs
  Offline is removed as a setup step (S-1); PC2 reads "no user-installed
  extensions"; Developer mode is switched on only so the popup can be
  inspected. **The profile and `~/hw-gate0f-logs/` are deleted after the
  evidence commit is pushed and read back.** That is not a step in this
  sitting.
- **GF3. The Chrome version** is read on `chrome://version`, never on the
  About page. **"Finish update" is not clicked before this sitting ends.**
  A different build of 158 is recorded and the sitting continues. **A
  different major version stops it for a ruling.**
- **GF4. Identity**, as J4, against tag `v0.4.0` = `0de9321`: the 14 code
  files by bytes (S-P4, counted); the 4 icons by pixels (S-P4c, counted),
  their bytes predicted to differ (S-P4d, recorded); the installed manifest
  by content (S-P4m, S-P4n, recorded, a mismatch under S-P4m stopping the
  sitting); `minimum_chrome_version` predicted `"116"` (S-P4f, recorded).
- **GF5. The install revision** `69709b56` is recorded, not counted
  (S-P6b): `lib/status.js` is unchanged since v0.2.4.
- **GF6. Row A follows v0.4.0's flow.** Save opens no dialog, and the card
  shows the access-needed line and **Grant access to hw.test** (A-P1,
  counted). The Grant button, clicked **with the mouse**, opens Chrome's
  dialog naming `hw.test` (A-P1g, counted). The keyboard path was verified
  in the v0.4.0 sitting and is not repeated here. Allow, the toggle, the
  table and the console truth are GATE-0e's.
- **GF7. The stretch that cannot pause** runs from A-1's first keystroke to
  Save, where the draft lives in session storage. After Save the profile
  is stored, so a break before the Grant is safe.
- **GF8. Breaks.** J10's rule applies from the start: see "Pauses".
- **GF9. Every console block was run before this file was committed**, in
  Chrome for Testing 158 on the tag and on a stand-in that holds the grant,
  with the instruments running. See "How the snippets were checked".
- **GF10. OLD is now v0.3.0.** It is told apart by S-P3, S-P4 (four code
  files), S-P4m (`version`) and A-P1 (v0.3.0 opens the dialog on Save).

**What changed from the GATE-0e runbook, and why:**
- S-4's fourteen hashes are v0.4.0's. Four differ from v0.3.0's:
  `background/sw.js`, `lib/grants.js`, `popup/popup.html` and
  `popup/popup.js`. The other ten are unchanged, and so are the four icons.
- S-4m and S-4b fetch the tag at `0de9321`. The manifest's reference hash
  is `6f93b18e…`. The tag's manifest differs from v0.3.0's in `version`
  only.
- **A-P1 is now Save with no dialog**, and the card's Grant control; the
  dialog moves to **A-P1g**, after a click on the Grant button (GF6).
- **A-P2** adds *no access-needed line and no Grant button* after Allow.
- **A-P6b's block counts the access line and the Grant button** (a sixth
  element, `0`).
- **S-P9b and A-P6b compare inside the block.** Each block prints its line
  and, beside it, whether it is exactly the prediction. GATE-0e ran the
  comparison as a separate line on `$_`, which read `false` when the
  console was cleared between the two (its Outcomes, A-P6b).
- **The stretch that cannot pause** ends at Save, not at Allow (GF7), and
  breaks follow J10's rule (GF8).
- **Chrome 158** was seen in GATE-0e: the install dialog, the auto-pin, the
  Site access text and A-P1's dialog. Those confidence notes say so.
- The instruments' logs go in `~/hw-gate0f-logs/`.

## Facts the predictions depend on, read from the v0.4.0 source

- **A fresh install starts with the master toggle OFF.** `hw:enabled` is
  read as `=== true` (`popup.js:188`), and a new install has no such key.
  So a fresh install reads `paused`, and "apply" in this row includes
  switching the toggle ON (`#master-toggle`). The label `#toggle-state`
  holds `Off` or `On`; CSS shows it in capitals.
- **`configRevision([], false)` is `69709b56`.** `lib/status.js` is
  byte-identical to v0.3.0's (`9bf7540b…`), where GATE-0e read it back.
- **The status strings** (`describeSync`, `lib/status.js`, unchanged):
  `paused`; `nothing registered`; `registered N`; `registered N · M not
  registered`. The footer's hover text is `""` unless the last sync failed
  or profiles were not registered. The card's `Off — nothing registered` is
  unchanged (`lib/readback.js`, byte-identical to v0.3.0's).
- **The card's readback is a table** (`renderReadbackTable`,
  `popup.js:767`), as in v0.3.0: a `table.rules` captioned `Header rules`,
  head row `Type`, `Action`, `Header`, `Value`, one body row per registered
  entry. No element has the class `readback-line`.
- **Save stores and never requests** (`saveProfile`, `popup.js:1272`;
  V4-1). A card with an ungranted domain shows the line
  `#access-needed-<id>` and a `button.grant` (`popup.js:697`–`709`); the
  button's click calls `requestAccess` with origins fixed at render. After
  a successful Save of a profile that needs access, focus moves to its
  Grant button (`pendingGrantFocus`, V4-4); this row clicks it with the
  mouse regardless (GF6).
- **The popup is 480 px wide** (`popup.html`, `body { width: 480px }`).
- **A draft for a profile not saved yet is stored under the key `new`, and
  has no card.** `init()` always shows the list, so a reopened popup shows
  the empty list with no marker. The draft is restored only when **Add
  profile** is pressed: `openEditor(null)` (`popup.js:1076`) reads it and
  shows *Showing unsaved changes.* Its `version` is 2 and its `baseDigest`
  is `null`. `lib/draft.js` is byte-identical to v0.3.0's.
- **The editor's header rows are on two lines** (UI-03, unchanged): the
  name field on its own line, then side, operation and value.
- **Chrome rewrites `manifest.json` at install and adds `key`**, and
  **re-encodes the icons** (GATE-0 to GATE-0e). So the manifest is compared
  by content and the icons by pixels.

## How the snippets were checked before this file was committed

Every console block in this file, block G included, was run verbatim and in
order on 2026-12-15 in Chrome for Testing 158.0.8127.107 (headless, Linux), in
the popup page (block G in the service worker) of the unpacked builds below,
through `Runtime.evaluate` with `replMode` and the console's object group.
The blocks were taken from this file's text by a script, so what ran is what
is printed here. The form was filled by setting each field and firing its
`input` or `change` event; the popup ran as a tab, so "close and reopen" was
closing the tab and opening a new one. `chrome.permissions.request` was
replaced by a stub that records its origins and returns `false`, because a
headless browser cannot answer the permission dialog.

| build | S-4 | S-4m | S-4b |
| --- | --- | --- | --- |
| the tag as is (`git archive v0.4.0 extension`) | `"0.4.0",14,[]` | `[200,true,[],[],"116"]` | each icon `200 true true true 0 0` |
| the tag with `update_url` and a generated `key` added to its manifest (a stand-in for a store install) | `"0.4.0",14,[]` | `[200,true,[],["key","update_url"],"116"]` | as the tag |
| every icon with its `bKGD` chunk removed (a stand-in for Chrome's re-encoding) | `"0.4.0",14,[]` | `[200,true,[],[],"116"]` | each icon `200 true false true 0 0` |
| one pixel of `icon48.png` changed by 7 in red | `"0.4.0",14,[]` | `[200,true,[],[],"116"]` | `icon48.png` `200 true false true 1 7`, the others `… 0 0` |
| one newline appended to `lib/rules.js` | `"0.4.0",14,["lib/rules.js"]` | `[200,true,[],[],"116"]` | as the tag |
| v0.3.0 (`git archive v0.3.0 extension`), which is OLD | `"0.3.0",14,["background/sw.js","lib/grants.js","popup/popup.html","popup/popup.js"]` | `[200,true,["version"],[],"116"]` | as the tag |

S-4m and S-4b fetched the tag's files from `raw.githubusercontent.com` at
`0de9321` in every run, with status 200. The unpacked IDs are expected there
and are not predictions.

On the tag as is, the rest ran in order:
- **S-5:** `["paused",0,"69709b56","69709b56",["hw:sync"]]`, `[]`, `[]`, and
  the fourth block printed S-P9b's line with `true` beside it.
- **A-1 and A-1b:** the form check read as written; the draft read A-P0a's
  line with a load time, and the same line, time included, when run a
  second time on the same page. Each name field showed its name whole on its
  own line above the side select, which showed `req` and `res`.
- **Block G,** in the service worker after the page was closed: the line the
  Pauses section gives.
- **A-1c and A-1d:** a new page showed the list: no cards, the empty-list
  text, the footer `0 profiles · 0/0 domains granted · paused`, no marker.
  After **Add profile**: *New profile*, *Showing unsaved changes.* with
  **Revert to saved** shown, and the form check's four values.
- **Save:** the stub was **not called**; one card read `probe`, `2 headers`,
  `Off — nothing registered`, *Access needed for hw.test (and its
  subdomains). Header changes won't apply on that domain until you grant
  access.*, **Grant access to hw.test**, `hw.test`; footer `1 profile · 0/1
  domain granted · paused`; focus on the Grant button; A-4's drafts block
  read `{}`.
- **The Grant button,** clicked: the stub was called once, with
  `*://*.hw.test/*` and `*://hw.test/*`.

**A stand-in for the grant.** The tag with `host_permissions` for
`*://*.hw.test/*` and `*://hw.test/*` added to its manifest, so the grant is
held without a dialog. With the container's instruments running from
`b19e80d` (PREFLIGHT PASSES: oracle 15/15 `c098c223e3b1`, initiator 12/12
`1e6dc8fd662c`, extension line `0.4.0`), the whole row ran end to end. Save
did not call the stub, and the card showed no access line and no Grant
button, the grant being held. Then the toggle, A-4's five blocks, A-P6b's
line exactly with `true` beside it,
`[480,"Header rules",["Type","Action","Header","Value"],[["req","set","X-HW-Probe","\"present\""],["res","set","X-HW-Oracle","\"rewritten\""]],0,0,"1 profile · 1/1 domain granted · registered 1","","On"]`,
and no cut value. Row B read `SAME-ORIGIN — page on hw.test:8790, target
hw.test, initiator origin (none sent — same origin).` with `x-hw-probe:
"present"`; row C read `MODIFIED — 1 changed, 0 removed, 0 added.` with
`x-hw-oracle` `baseline` → `rewritten` and the other two unchanged; row D
read `CROSS-ORIGIN — page on nothw.test:8790, target hw.test, initiator
origin http://nothw.test:8790.` with `x-hw-probe: ABSENT` and `servedBy`
`hw.test`; Z read A-P7's entries and A-P8's origins.

**v0.3.0 without the stand-in** read S-5, A-1b, block G, the reopen and the
restore as the tag did, but **Save called the stub** with `*://*.hw.test/*`
and `*://hw.test/*`, and its card showed no access line and no Grant
button: so A-P1 fails on OLD. With the stand-in, v0.3.0 read A-P6b's line
exactly, `true` included: A-P6b does not fail on OLD, as its row says.

**What this does not show.** The popup ran as a tab in a Linux build of
Chrome for Testing, so nothing here is evidence of how a real popup closes
or reopens on Chrome 158 on the Mac, of the permission dialog, of Chrome's
own grant, of the auto-pin, or of what Chrome does to the manifest and the
icons at install. The sitting remains the evidence.

## What each row can and cannot tell apart

| name | what it is |
| --- | --- |
| OLD | the store still serving v0.3.0 bytes, or an install that did not take the current package |
| DEV | any unpacked build, including main (whose `extension/` equals the tag's) |
| DRIFT | store bytes that differ from the tag (a pipeline defect) |
| NO-APPLY | the extension registers nothing, or Chrome ignores it |
| BROAD | the extension holds a grant covering `nothw.test` (`*://*/*`, or `nothw.test` itself) |
| NO-RES | response entries not applied |

- S-P1 fails on DEV. S-P3 fails on OLD. S-P4 fails on OLD (four code files
  differ from v0.3.0) and DRIFT, but NOT on DEV. S-P4c fails on DRIFT in an
  icon. S-P4m's first list fails on DRIFT in the manifest and on OLD
  (`version`). A-P1 fails on OLD (v0.3.0 opens the dialog on Save).
- B fails on NO-APPLY, and it is the only row that tells NO-APPLY apart from
  a correct D.
- C fails on NO-APPLY and NO-RES.
- D fails on BROAD.

## Pauses (GF7, GF8)

- **The sitting can pause** before S-1; between S-1 and S-2; after S-5;
  between Save and A-1e; after A-4; between rows B, C and D; and before the close-out. Chrome may
  be left running or not.
- **After a pause (GF8, J10's rule):** if Chrome stayed open and the Mac
  neither slept nor restarted, nothing is checked. If Chrome was quit, or
  the Mac slept or restarted: `node test/preflight.mjs` again (the same two
  pids and builds), and `chrome://version` in `hw-gate0-v040` (GF3).
- **It cannot pause from A-1's first keystroke to Save at A-P1**, about
  seven minutes. The draft lives in session storage, and a Chrome relaunch clears
  it. This stretch is announced before it starts.
- **If a gap falls inside it anyway:**
  - **Before A-1c** (the popup still open and inspected): run A-1b's block
    again. The same `performance.timeOrigin` and the same draft mean the
    same page, with the session intact. Go on.
  - **From A-1c to Save** (the popup reopened and not inspected): close the
    popup by clicking on the page. Open the service worker's console
    (`chrome://extensions` → the HeaderWright card → **service worker**),
    and run block G:

    ```js
    const g = (await chrome.storage.session.get("hw:drafts"))["hw:drafts"] ?? {};
    JSON.stringify([Object.keys(g), g.new?.version ?? null, g.new?.name ?? null, g.new?.domains ?? null, (g.new?.rows ?? []).map(r => [r.name, r.side, r.operation, r.value])]);
    ```

    It must read
    `[["new"],2,"probe","hw.test",[["X-HW-Probe","request","set","present"],["X-HW-Oracle","response","set","rewritten"]]]`.
    Close that DevTools window, then go on from A-1c's reopen. If it reads
    anything else, stop for a ruling.

## Before Chrome

- [ ] In `~/headerwright`: `git fetch origin && git log --oneline -2 origin/main`
      → the top line is this file's commit, and the second is `b19e80d`.
      Then `git pull --ff-only`, and `git rev-parse HEAD` equals
      `origin/main`.
- [ ] `node test/verify.mjs` → the line `tree: 728 checks, 273 mutation
      scenarios, 7 gates`, and a line beginning `ALL AUTOMATED GATES PASS`.
- [ ] `lsof -nP -iTCP:8787 -iTCP:8790 -sTCP:LISTEN` → no output. (`lsof`
      exits 1 whenever a port it is asked about has no listener, so the
      reading is the absence of output, not the exit code.) If either port
      is held, stop that process first (FINDING-037: a running server never
      sees a pull), checking its command line before `kill`.
- [ ] **Start both instruments in the background from `~/headerwright`**
      (L2): `nohup node test/oracle/server.mjs 8787` with its output in
      `~/hw-gate0f-logs/oracle.log`, and `nohup node
      test/initiator/server.mjs 8790` with its output in
      `~/hw-gate0f-logs/initiator.log`. Record both pids.
- [ ] `node test/preflight.mjs` → **PREFLIGHT PASSES**: oracle 15/15, build
      `c098c223e3b1`; initiator 12/12, build `1e6dc8fd662c`; `hw.test:8787`,
      `hw.test:8790` and `nothw.test:8790` resolve to those processes; its
      extension line names `0.4.0`. A red preflight means Chrome does not
      open.

## In Chrome, before any row

**S-1. Make the clean profile.** Chrome's profile menu → **Add** →
**Continue without an account**. Name it `hw-gate0-v040`. In the new window,
open `chrome://version` and record the first line and **Profile Path**. **If
the major version is not 158, stop** (GF3). A build other than
`158.0.8127.108` is recorded and the sitting continues. Open
`chrome://extensions` and record every extension listed, verbatim. **If
Google Docs Offline is listed, remove it** (its card → **Remove** →
confirm), and record the time. Record the list again afterwards.

**Preconditions. If any fails, stop and record it.**

- **PC1.** The window's profile is `hw-gate0-v040`, and it is signed out.
- **PC2.** After S-1, `chrome://extensions` lists no user-installed
  extensions. Anything still listed is recorded with its name and ID, and
  the sitting stops for a ruling.

**S-2. Install from the public listing.** Open
`https://chromewebstore.google.com/detail/ooapgilielelobkkcdlnkenkflbnnmhi`.
Record the Version, Updated and Size lines the listing shows. Click **Add to
Chrome**, and record the install dialog's text verbatim. **Read the dialog
before confirming.** Then confirm.

| # | prediction | confidence |
| --- | --- | --- |
| S-P0 | listing: Version `0.4.0`; Updated December 15, 2026; Size `105KiB` (as read on the listing in a Guest window on 2026-12-15); the dialog reads `Add "HeaderWright — Modify HTTP Headers"?` with no permission warnings (seen on 153, 154 and, in GATE-0e, 158) | high; recorded, not counted |

**S-3. Read the card.** On `chrome://extensions`, switch **Developer mode**
ON (GATE-0d and GATE-0e found it OFF in a new profile). On the HeaderWright card, record
the name, the version and the ID. Open **Details** and record **Site
access** verbatim. Check that **Pin to toolbar** is ON (Chrome 154 and, in GATE-0e,
158 pinned a new extension by itself); if it is not, switch it on, so
the badge is visible, and record that it was off.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| S-P1 | ID → `ooapgilielelobkkcdlnkenkflbnnmhi` | DEV | high |
| S-P2 | name → `HeaderWright — Modify HTTP Headers` | DEV (only if its manifest name differs) | high |
| S-P3 | version → `0.4.0` | OLD | high |
| S-P5 | Site access does NOT read "On all sites" (v0.2.3 and v0.2.4 on Chrome 154, and v0.3.0 on 158 in GATE-0e, read *This extension can read and change your data on sites. You can control which sites the extension can access.*, with *Automatically allow access on the following sites* ON and no sites listed) | BROAD | high |

**S-4. Build identity by bytes, from inside the extension.** Click the
toolbar icon to open the popup. Right-click inside it → **Inspect**. **Check
the DevTools title bar ends in `kenkflbnnmhi/popup/popup.html` before
trusting any reading** (Chrome elides the middle of the ID; S-4's first
element prints it in full). Console, one block. **Paste it into the popup's
DevTools console, not the terminal** (GATE-0d's first paste went to zsh):

```js
const want = {
  "background/sw.js": "1d50f909652c80faa81c98da55fbb0e3cd31afc45398995ee1a2a74d5dcf5bb7",
  "lib/budget.js": "1f0fcf61013d1c566d94eb3cc46485ace4697f26fe8feee87b0c82bfa348ec2b",
  "lib/canonical.js": "9221943c2fdf828c1fa5357f7281aaabec048c343afed5cb4cba91ea5d1e338a",
  "lib/collisions.js": "c522b5fa763273dcd717dc3e0b12e0e5575fc74188e446595624fa56824a4c78",
  "lib/draft.js": "14cbde777a31f0d4e76f3130147ef369b0635d284d9aeb6f4b22146bbc2be1e5",
  "lib/grants.js": "522dbe1689287659e08911b6678c6f3741078310fc74693fb4a7290b6dc8e2b0",
  "lib/profile.js": "7b72856b505832db6839edaa391722b617a29dd40e6c3be043e2c6987482a8b3",
  "lib/queue.js": "4a1795b42311c769305c680de6df60ce449658f3b96571a0fea4ef0e5b1c10b2",
  "lib/readback.js": "af514cc8a29d0f3301b7de696c4b5e1b422ac2a3c72f21942d4448adc6e9d59c",
  "lib/rules.js": "04ca98c2380e4d934ccc586b4087ecf42e017018da2b24bafa76907a5a6b2fd2",
  "lib/status.js": "9bf7540b6aea81b5819aa5381b29185caa1cbbaa49930353125fe881c3aa3c91",
  "lib/stored.js": "c60bd3db57349090fbd33522d00682fb00b947fe9b8202c01c0e3104716b3e5d",
  "popup/popup.html": "2c7d868cb62441f5f6616fedb277e8884c62a55af6cbe68eb6b45388e89fe5ed",
  "popup/popup.js": "2ee32d95a22d48cd689dec34445749e1b4cafd0d20e22d251f34cc28d49ba1d1"
};
const got = {};
for (const p of Object.keys(want)) {
  try {
    const res = await fetch(chrome.runtime.getURL(p));
    got[p] = res.ok ? [...new Uint8Array(await crypto.subtle.digest("SHA-256", await res.arrayBuffer()))].map(x => x.toString(16).padStart(2, "0")).join("") : "MISSING";
  } catch {
    got[p] = "MISSING";
  }
}
JSON.stringify([chrome.runtime.id, chrome.runtime.getManifest().version, Object.keys(got).length, Object.keys(want).filter(p => got[p] !== want[p])]);
```

The fourteen hashes are the tag's non-image, non-manifest files, computed
from `git archive v0.4.0 extension`, and the same as the fourteen that the
v0.4.0 sitting's PRE-3 checked in Chrome for `90b20b5` (the tag's only later
change in `extension/` is the manifest's version). The manifest is S-4m's and the icons are S-4b's.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| S-P4 | `["ooapgilielelobkkcdlnkenkflbnnmhi","0.4.0",14,[]]` | OLD, DRIFT | high |

**Run the block once.** To run it again, close and reopen the popup and
inspect it again. **If the fourth element is not `[]`, stop.** The bytes
Chrome runs are not the tag's, and every row below would test something
unknown.

**S-4m. The installed manifest, by content.** Same console, one block. It
fetches the tag's `manifest.json` from GitHub at `0de9321`, checks its bytes
against the tag's hash, and compares it key by key with what Chrome reports:

```js
const MTAG = "0de93219d584b53769a9966e936df50018e54737";
const mres = await fetch(`https://raw.githubusercontent.com/antrixy/headerwright/${MTAG}/extension/manifest.json`, { cache: "no-store" });
const mbytes = await mres.arrayBuffer();
const mhash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", mbytes))].map(x => x.toString(16).padStart(2, "0")).join("");
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
const mtag = JSON.parse(new TextDecoder().decode(mbytes));
const minst = chrome.runtime.getManifest();
JSON.stringify([mres.status, mhash === "6f93b18e54372c930c5ade69cdd6c090652a86316bc9d07e199f7464d09ad82d", Object.keys(mtag).filter(k => !same(minst[k], mtag[k])), Object.keys(minst).filter(k => !(k in mtag)).sort(), minst.minimum_chrome_version ?? null]);
```

The line reads: GitHub's HTTP status, the fetched bytes match the tag's
hash, the tag's keys whose installed value differs, the installed keys the
tag does not have, and the installed `minimum_chrome_version`.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| S-P4m | the first three → `200,true,[]`: every key of the tag's manifest has the same value in the installed one, permissions and `minimum_chrome_version` included | OLD (`version`), DRIFT in the manifest | high; recorded, not counted |
| S-P4n | the fourth → `["key","update_url"]`: the store adds `update_url` and Chrome adds `key` at install (seen in GATE-0c, GATE-0d and GATE-0e) | — | high; recorded, not counted |
| S-P4f | the fifth → `"116"` (S5-D4) | — (v0.3.0 reads the same) | high; recorded, not counted |

**If the first is not 200 or the second is not `true`, S-P4m is NOT RUN**,
not failed: the reference was not the tag's. Record it and go on to S-4b.
**If the third element is not `[]`, stop for a ruling.**

**S-4b. Build identity of the icons, by pixels.** Same console, one block.
It fetches the tag's four icons from GitHub at `0de9321`, checks their bytes
against the tag's hashes, and compares them pixel by pixel with the
installed icons:

```js
const TAG = "0de93219d584b53769a9966e936df50018e54737";
const icons = {
  "icons/icon16.png": "21d306174ccdc81483a0b0ceefec1a20e9f829a43119b24ed76f054978f6f0c5",
  "icons/icon32.png": "1bd281347760ed4cbd9a79b5938b7fbfc7f43b260427d8043983979d4a82301b",
  "icons/icon48.png": "291b700b61d1f32297f6a309f4c62cd27ba644d3dc8acd30cb980225d9001fa7",
  "icons/icon128.png": "854432c73861dd49b5bb73b5b88fb397122e0465baf670126200dc607c7dbf7f"
};
const sha = async b => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map(x => x.toString(16).padStart(2, "0")).join("");
const pixels = async b => {
  const bm = await createImageBitmap(new Blob([b], { type: "image/png" }), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
  const c = new OffscreenCanvas(bm.width, bm.height);
  const g = c.getContext("2d");
  g.drawImage(bm, 0, 0);
  return g.getImageData(0, 0, bm.width, bm.height);
};
const rows = [];
for (const [p, h] of Object.entries(icons)) {
  const r = await fetch(`https://raw.githubusercontent.com/antrixy/headerwright/${TAG}/extension/${p}`, { cache: "no-store" });
  const tagBytes = await r.arrayBuffer();
  const instBytes = await (await fetch(chrome.runtime.getURL(p))).arrayBuffer();
  const a = await pixels(tagBytes), b = await pixels(instBytes);
  const sameSize = a.width === b.width && a.height === b.height;
  let differing = 0, maxDelta = 0;
  if (sameSize) for (let i = 0; i < a.data.length; i += 4) {
    let d = 0;
    for (let k = 0; k < 4; k++) d = Math.max(d, Math.abs(a.data[i + k] - b.data[i + k]));
    if (d) differing++;
    maxDelta = Math.max(maxDelta, d);
  }
  rows.push([p, r.status, (await sha(tagBytes)) === h, (await sha(instBytes)) === h, sameSize, differing, maxDelta]);
}
rows.map(r => r.join(" ")).join(" | ");
```

Each part reads: path, GitHub's HTTP status, the fetched tag bytes match the
tag's hash, the INSTALLED bytes match the tag's hash, sizes equal, differing
pixels, the largest channel difference.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| S-P4c | all four parts read `<path> 200 true <either> true 0 0` | DRIFT in an icon | high |
| S-P4d | the fourth field is `false` on all four: Chrome re-encoded the icons at install, as it did for v0.2.1 to v0.3.0 | — | high; recorded, not counted |

**If the second field is not 200 or the third is not `true`, S-P4c is NOT
RUN**, not failed: the reference was not the tag's. Record it and stop for a
ruling. **If any part shows a non-zero differing-pixel count, stop.**

**S-5. Starting state, no mutation.** Same console, each block on its own:

```js
const s = (await chrome.storage.local.get(null))["hw:sync"];
JSON.stringify([s?.state, s?.activeRuleCount, s?.desiredRevision, s?.appliedRevision, Object.keys(await chrome.storage.local.get(null))]);
```

```js
JSON.stringify((await chrome.permissions.getAll()).origins);
```

```js
JSON.stringify(await chrome.declarativeNetRequest.getDynamicRules());
```

```js
const s5 = JSON.stringify([document.querySelectorAll("#profile-list .profile").length, document.getElementById("empty").classList.contains("hidden") ? null : document.getElementById("empty").textContent.trim(), document.getElementById("status-line").textContent, document.getElementById("status-line").title, document.getElementById("toggle-state").textContent]);
[s5, s5 === String.raw`[0,"No profiles yet. Add one to start setting headers on a site.","0 profiles · 0/0 domains granted · paused","","Off"]`];
```

The block prints the line and, beside it, whether it is exactly the
prediction. (GATE-0e ran the comparison as a second line on `$_`, which a
cleared console empties; it is part of the block now.)

Read the popup's footer line, the empty-list text and the badge by eye too.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| S-P6 | `["paused",0,"69709b56","69709b56",["hw:sync"]]`: storage holds `hw:sync` only, state `paused`, no active rules | — | high |
| S-P6b | both revisions are `69709b56` (also v0.3.0's, so this does not fail on OLD) | — | high; recorded, not counted |
| S-P7 | origins → `[]` | — | high |
| S-P8 | rules → `[]` | — | high |
| S-P9 | no cards; *No profiles yet. Add one to start setting headers on a site.*; footer `0 profiles · 0/0 domains granted · paused`; toggle label `OFF`; badge `OFF` | — | high |
| S-P9b | the fourth block → the line `[0,"No profiles yet. Add one to start setting headers on a site.","0 profiles · 0/0 domains granted · paused","","Off"]` (the label's text is `Off`; CSS shows it as `OFF`), and `true` beside it | — | high; recorded, not counted |

**Close the popup:** close its DevTools, then click on the page.

## Row A — save, grant, apply

**From A-1's first keystroke to Save at A-P1, the sitting cannot pause**
(GF7). About seven minutes. After Save the profile is stored, and a break
before A-1e is safe.

**A-1. Fill the form.** Open the popup. **Add profile**. Name `probe`,
domains `hw.test`. Header row 1: side `req`, operation `set`, name
`X-HW-Probe`, value `present`. **+ Add header**. Row 2: side `res`,
operation `set`, name `X-HW-Oracle`, value `rewritten`.

**Check the form.** Read it from the popup's console, not by eye.
Right-click → **Inspect**, check the title bar ID, and run:

```js
JSON.stringify([document.getElementById("f-name").value, document.getElementById("f-domains").value, ...[...document.querySelectorAll("#header-rows .hrow")].map(r => [r.querySelector(".h-name").value, r.querySelector(".h-side").value, r.querySelector(".h-op").value, r.querySelector(".h-value").value])]);
```

It must read
`["probe","hw.test",["X-HW-Probe","request","set","present"],["X-HW-Oracle","response","set","rewritten"]]`.
This is a check on the form, not a prediction: if it differs, fix the form
and run it again.

**A-1b. Read the stored draft** (Q1), same console:

```js
const dr = (await chrome.storage.session.get("hw:drafts"))["hw:drafts"] ?? {};
JSON.stringify([Object.keys(dr), dr.new?.version ?? null, dr.new?.editingProfileId ?? null, dr.new?.baseDigest ?? null, dr.new?.name ?? null, dr.new?.domains ?? null, (dr.new?.rows ?? []).map(r => [r.name, r.side, r.operation, r.value]), performance.timeOrigin]);
```

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| A-P0a | `[["new"],2,null,null,"probe","hw.test",[["X-HW-Probe","request","set","present"],["X-HW-Oracle","response","set","rewritten"]],<t>]`: one draft, under `new`, version 2, holding the form as checked; `<t>` is this page's load time, recorded | — (v0.3.0 also writes version 2) | high; recorded, not counted |

**If the second to seventh elements do not match the form check, stop for a
ruling:** the draft is what A-1d restores, and nothing after this can read
the form from a console.

**A-1c. Close and reopen** (Q1). Close the popup's DevTools. Look at the
popup. Then click on the page to close it, and reopen it from the toolbar
icon. **Do not inspect it.**

| # | prediction | confidence |
| --- | --- | --- |
| A-P0b | with DevTools closed, the popup is still open, showing the form (seen on 154: Sitting K, GATE-0c, GATE-0d; on 158 in the v0.4.0 sitting's A-1; NOT RUN in GATE-0e) | medium; recorded, not counted |
| A-P0c | the reopened popup shows the list, not the editor: no cards, *No profiles yet. Add one to start setting headers on a site.*, footer `0 profiles · 0/0 domains granted · paused`, and no *Unsaved changes* marker anywhere | high; recorded, not counted |

**A-1d. Restore and save.** Press **Add profile**. Read the editor by eye.

| # | prediction | confidence |
| --- | --- | --- |
| A-P0d | the editor is titled *New profile* and shows *Showing unsaved changes.* with a **Revert to saved** button; name `probe`, domains `hw.test`; two header rows, each on two lines: `X-HW-Probe` shown whole above `req` / `set` / `present`, and `X-HW-Oracle` shown whole above `res` / `set` / `rewritten` | high; recorded, not counted |

**If the editor opens blank, or any visible field differs, stop for a
ruling.** Do not retype. **Type nothing in the form.** Then click **Save
profile** once, with the mouse, **with no DevTools attached** (Q1, L1).

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| A-P1 | **no permission dialog opens**; the popup stays open and shows one card, `probe`, `2 headers`, `Off — nothing registered`, then the line *Access needed for hw.test (and its subdomains). Header changes won't apply on that domain until you grant access.*, then a button **Grant access to hw.test**, then a gray `hw.test` chip; footer `1 profile · 0/1 domain granted · paused` (the v0.4.0 sitting's A-P1 and A-P2, 2026-12-12) | OLD (v0.3.0 opens the dialog on Save) | high |

**A break here is safe** (GF7): the profile is stored.

**A-1e. Grant.** Click **Grant access to hw.test** once, **with the mouse**
(GF6), with no DevTools attached.

| # | prediction | confidence |
| --- | --- | --- |
| A-P1g | Chrome's permission dialog opens, naming `hw.test` (*"HeaderWright — Modify HTTP Headers" has requested additional permissions. It could: Read and change your data on all hw.test sites and hw.test*, seen on 158 in GATE-0e and the v0.4.0 sitting), and the popup closes | high |

**Read the dialog before clicking.** Then click **Allow**.

**A-2.** Reopen the popup. Read the card, the footer and the badge.

| # | prediction | confidence |
| --- | --- | --- |
| A-P2 | one card, `probe`, `2 headers`, with a green `hw.test` chip; the card reads `Off — nothing registered` and shows no table, no access-needed line, no Grant button and no *Unsaved changes* marker | high |
| A-P3 | footer → `1 profile · 1/1 domain granted · paused`; badge `OFF` | high |

**A-3. Apply.** Switch the master toggle ON. Do not reopen the popup.

| # | prediction | confidence |
| --- | --- | --- |
| A-P4 | toggle label `ON`; badge `ON` | high |
| A-P5 | the card shows a table captioned *Header rules*, with the heads *Type*, *Action*, *Header*, *Value*, and exactly two rows, in this order: `req` · `set` · `X-HW-Probe` · `"present"`, then `res` · `set` · `X-HW-Oracle` · `"rewritten"` | high |
| A-P6 | footer → `1 profile · 1/1 domain granted · registered 1` | high |

**A-4. Console truth.** Right-click the popup → **Inspect**, check the
title bar ID, and run each block on its own:

```js
const [r] = await chrome.declarativeNetRequest.getDynamicRules();
JSON.stringify([(await chrome.declarativeNetRequest.getDynamicRules()).length, r.id, r.priority, r.condition.requestDomains, r.condition.resourceTypes.length, r.action.type]);
```

```js
JSON.stringify([r.action.requestHeaders, r.action.responseHeaders]);
```

```js
JSON.stringify((await chrome.permissions.getAll()).origins);
```

```js
JSON.stringify((await chrome.storage.session.get("hw:drafts"))["hw:drafts"] ?? null);
```

```js
const tb = document.querySelector("#profile-list table.rules");
const a4 = JSON.stringify([Math.round(document.body.getBoundingClientRect().width), tb?.caption?.textContent ?? null, [...(tb?.tHead?.rows[0]?.cells ?? [])].map(th => th.textContent), [...(tb?.tBodies[0]?.rows ?? [])].map(tr => [...tr.cells].map(td => td.textContent)), document.querySelectorAll("#profile-list .readback-line").length, document.querySelectorAll("#profile-list .access-needed, #profile-list button.grant").length, document.getElementById("status-line").textContent, document.getElementById("status-line").title, document.getElementById("toggle-state").textContent]);
[a4, a4 === String.raw`[480,"Header rules",["Type","Action","Header","Value"],[["req","set","X-HW-Probe","\"present\""],["res","set","X-HW-Oracle","\"rewritten\""]],0,0,"1 profile · 1/1 domain granted · registered 1","","On"]`];
```

The block prints the line and, beside it, whether it is exactly the
prediction (as S-5's fourth block).

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| A-P7 | `[1,1,1,["hw.test"],15,"modifyHeaders"]`, then `[[{"header":"X-HW-Probe","operation":"set","value":"present"}],[{"header":"X-HW-Oracle","operation":"set","value":"rewritten"}]]` (key order inside each entry is not predicted) | DRIFT, NO-APPLY | high |
| A-P8 | origins → exactly `*://*.hw.test/*` and `*://hw.test/*`, in either order | BROAD | high |
| A-P9 | the table's rows (A-P5) and A-P7 agree entry for entry | — | high |
| A-P10 | drafts → `{}`: Save dropped the `new` draft | — | high; recorded, not counted |
| A-P6b | the fifth block → the line `[480,"Header rules",["Type","Action","Header","Value"],[["req","set","X-HW-Probe","\"present\""],["res","set","X-HW-Oracle","\"rewritten\""]],0,0,"1 profile · 1/1 domain granted · registered 1","","On"]` and `true` beside it: the popup 480 px wide, A-P5's table and A-P6's footer by their bytes, no old-style lines, no access-needed line or Grant button, no hover text | — (v0.3.0 reads the same: it draws neither) | high; recorded, not counted |

**This is the row's "one readback line"** (GF6). A-P5 and A-P9 carry it.

**Close the popup:** close its DevTools, then click on the page.

## Row B — request wire case, same-origin (the control, FIRST)

Open a tab at `http://hw.test:8790/`. Press **Measure**.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| B-P1 | verdict `SAME-ORIGIN — page on hw.test:8790, target hw.test, …`; `x-hw-probe` → `"present"` | NO-APPLY | high |
| B-P2 | `x-hw-second` and `authorization` ABSENT | — | high |

**If B-P1 fails, stop.** Row D is then uninterpretable. Record the verdict box
verbatim.

## Row C — response wire case

Open a tab at `http://hw.test:8787/`, not `127.0.0.1`. **Precondition:**
DevTools → Application → Service workers shows no registration for this
origin (it cannot in a clean profile; record that it was checked, and send
the panel before pressing Measure). Press **Measure — plain case**.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| C-P1 | verdict `MODIFIED — 1 changed, 0 removed, 0 added` | NO-APPLY, NO-RES | high |
| C-P2 | `x-hw-oracle` sent `baseline`, received `rewritten`; `x-hw-second` `two` → `two`; `x-hw-removable` `present` → `present` | NO-RES | high |

`UNMODIFIED` here is a FAILURE: this is a feature phase, not a control.

## Row D — the initiator negative control

**D-1.** Open the popup, right-click → **Inspect**, check the title bar ID,
and re-read the grants:

```js
JSON.stringify((await chrome.permissions.getAll()).origins);
```

Expect A-P8's two origins and nothing else. If `nothw.test` or `*://*/*`
appears, stop: the row cannot be run. **Close the popup:** close its
DevTools, then click on the page.

**D-2.** Open a tab at `http://nothw.test:8790/`. Press **Measure**.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| D-P1 | the fetch succeeds: the verdict box is not `MEASUREMENT FAILED`, and the body reports `servedBy` `hw.test` | — (an instrument check) | high |
| D-P2 | verdict `CROSS-ORIGIN — page on nothw.test:8790, target hw.test, initiator origin http://nothw.test:8790` | — | high |
| D-P3 | **`x-hw-probe` ABSENT**, and `allReceivedNames` has no `x-hw-probe` | BROAD | high: HW-V6-01, unpacked 2026-09-19, store v0.2.1 2026-09-27, v0.2.2 2026-09-28, v0.2.3 2026-10-05 and v0.2.4 2026-10-13 |

A failed fetch makes D-P3 NOT RUN, whatever the page shows.

## Close-out

Open the popup, right-click → **Inspect**, check the title bar ID, and run
each block on its own:

```js
const rules = await chrome.declarativeNetRequest.getDynamicRules();
JSON.stringify([rules.length, rules[0].id, [rules[0].action.requestHeaders, rules[0].action.responseHeaders]]);
```

```js
JSON.stringify((await chrome.permissions.getAll()).origins);
```

| # | prediction | confidence |
| --- | --- | --- |
| Z-P1 | `[1,1,…]` with A-P7's two entries, and A-P8's origins: nothing in rows B–D wrote anything | high |

If the console clips the first line, widen DevTools and read it again; do
not rerun the block in the same console.

Leave the profile as it is. GF2 deletes it after the evidence commit is
pushed and read back. Stop both instruments: for each recorded pid, read
its command line (`ps -p <pid> -o pid=,command=`), and `kill` it only if it
is that instrument. Then `lsof` as before → no output.

## What moves in `LEDGER.md`

**GATE-0f → `verified`** if all of these hold: S-P1, S-P3, S-P4, S-P4c,
S-P5, A-P1, A-P1g, A-P5, A-P7, A-P8, A-P9, B-P1, C-P1, C-P2, D-P1, D-P3.
The row's five clauses each have a counted prediction: clean profile and
store install (PC1, PC2, S-P1), id and version (S-P1, S-P3, S-P4), save,
then grant, then apply, with one readback line (A-P1, A-P1g, A-P5, A-P7,
A-P8, A-P9), the two wire cases (B-P1, C-P1, C-P2), the negative control
(D-P1, D-P3).

- The evidence column becomes `reproduced`. The decision cell names this
  file and the Chrome version.
- S-P0, S-P2, S-P4m, S-P4n, S-P4f, S-P4d, S-P6 to S-P9b, A-P0a to A-P0d,
  A-P2 to A-P4, A-P6, A-P6b, A-P10, B-P2, D-P2 and Z-P1 are recorded, and
  not counted. A miss among them is a finding about the prediction, the
  popup or Chrome, not about the store pipeline.
- **A-P1g's closing clause.** If the dialog opens and Allow works but the
  popup stays open, A-P1g holds on its dialog half and the closing clause
  is recorded, not counted (W1–W2's precedent).
- GATE-0 to GATE-0e stay `verified` at `v0.2.1` to `v0.3.0`, untouched. A
  GATE-0f pass on v0.4.0 says nothing about v0.4.1, which needs its own row.

## Outcomes

*Recorded here during the sitting, one entry per prediction id. Nothing above
this heading is edited after commit.*
