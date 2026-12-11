# Runbook — GATE-0e on the published v0.3.0, clean profile, 2026-12-11

**COMMIT THIS FILE BEFORE CHROME OPENS.** Every prediction below is frozen on
commit. Outcomes are recorded in the Outcomes section at the end, keyed by
prediction id, and a wrong prediction keeps its original wording. Results go
to `test/EVIDENCE.md`. The GATE-0e row changes in `LEDGER.md` in the same
commit as the evidence.

Written against `0ce27af3` (main). **The build under test is the v0.3.0
package the Chrome Web Store serves**, whose `extension/` is byte-identical
to tag `v0.3.0` = `721e4e7`. Main's `extension/` is ALSO byte-identical to
the tag: the three commits after it (`ec0d76a`, `7d52ede`, `0ce27af`) touch
only `LEDGER.md`, `FINDINGS.md` and `SCOPE.md`. So bytes cannot tell an
unpacked main from the store build; the ID can (S-P1). Main supplies only
the instruments (`test/oracle/`, `test/initiator/`, `test/preflight.mjs`):
oracle build `c098c223e3b1`, initiator build `1e6dc8fd662c`, both unchanged
since GATE-0d.

Shape copied from `test/RUNBOOK-2026-10-13-gate0d-v024.md`. What changed from
it, and why, is listed after the decisions.

**Chrome.** Written for Chrome `158.0.8127.108` (Official Build) (arm64),
revision `5ff9b21a37fbc784561076fb23670ae4694bb605-refs/branch-heads/8127@{#2964}`,
macOS 27.0.1 (26A434), read on `chrome://version` in the `Default` profile in
a message sent at 09:52 CT (15:52 UTC) on 2026-12-11, before this file was
written. **No HeaderWright sitting has run on Chrome 158.** GATE-0 to GATE-0d
and the UI-05a sitting ran on 153 and 154. Every prediction about Chrome's
own interface (the install dialog, the pin, the popup closing when the
permission dialog opens, the dialog's wording, the Site access text) rests on
154 and is marked so.

## The row

`LEDGER.md` GATE-0e, added 2026-12-11 at `0ce27af`, content as GATE-0's:

    clean profile, store install
    store id ooapgilielelobkkcdlnkenkflbnnmhi and version 0.3.0
    save / grant / apply, one readback line
    one request and one response wire case
    initiator negative control

## Nine decisions, ruled 2026-12-11 before any prediction was written

Ash ruled J1–J9 "as recommended" in a message sent at 09:18 CT (15:18 UTC).
**J1–J9 name these decisions only.** The rows are S (setup), A, B, C, D and
Z. M1–M9 are GATE-0d's decisions, Q1–Q5 and Q4a GATE-0c's, V1–V6 GATE-0b's;
the ones that carry over are named below.

- **J1. The row.** GATE-0e, a new row and not a retarget (G1), `open`,
  target `v0.3.0`, content as GATE-0's. It landed at `0ce27af`, its own
  commit, before this file.
- **J2. The clean profile** is a brand-new Chrome profile made for this
  sitting, `hw-gate0-v030`, signed out. V1 carries over: Google Docs
  Offline is removed as a setup step (S-1); PC2 reads "no user-installed
  extensions"; Developer mode is switched on only so the popup can be
  inspected. **The profile and `~/hw-gate0e-logs/` are deleted after the
  evidence commit is pushed and read back.** That is not a step in this
  sitting (Q2's precedent).
- **J3. The Chrome version** is read on `chrome://version`, never on the
  About page, which starts an update check. It was read before this file
  was frozen (above) and is read again in the new profile at S-1. A
  different build of 158 is recorded and the sitting continues. **A
  different major version stops it for a ruling** (K3).
- **J4. Identity.** The 14 code files by bytes (S-P4, counted); the 4 icons
  by pixels (S-P4c, counted) against the tag's icons fetched from GitHub at
  `721e4e7` and hash-checked, their bytes predicted to differ (S-P4d,
  recorded); the installed manifest by content (Q4a) against the tag's
  manifest fetched from GitHub at `721e4e7` and hash-checked: S-P4m and
  S-P4n, recorded, a mismatch under S-P4m stopping the sitting;
  `minimum_chrome_version` read, predicted `"116"`, recorded and not
  counted (S-P4f, S5-D4).
- **J5. The install revision** `69709b56` is recorded, not counted
  (S-P6b): v0.2.4 writes the same value, `lib/status.js` being unchanged.
- **J6. The predictions are re-read from the v0.3.0 source.** The row's
  "one readback line" is one row of the card's **Header rules** table
  (UI-05a): A-P5 names the table by eye, and A-P6b reads its caption, its
  column heads and its cells by their bytes. A-P0d says the names show
  whole, and predicts no field width. The popup's width, `480`, is
  recorded in A-P6b, not counted.
- **J7. The row stays exactly GATE-0d's.** Nothing from the UI-05a sitting
  is added: no hover, no popover, no tab stop, no measured room. The values
  `"present"` and `"rewritten"` are short, and no prediction says whether
  they are cut. The only changes are those the v0.3.0 source and Chrome
  158 force, and the comparison lines below, which read two recorded lines
  by their bytes.
- **J8. DR-06 is not part of this row.** The listing's new screenshot is
  taken afterwards, in its own step and from a profile set up for a clean
  image. It is not counted here, and DR-06 closes when the new image shows
  on the public listing.
- **J9. Where the sitting can pause.** As M8. See "Pauses", below.

**What changed from the GATE-0d runbook, and why:**
- S-4's fourteen hashes are v0.3.0's. Three differ from v0.2.4's:
  `lib/readback.js`, `popup/popup.html` and `popup/popup.js`. The other
  eleven are unchanged, and so are the four icons. A file the extension
  does not have prints as `MISSING` instead of throwing.
- S-4m and S-4b fetch the tag at `721e4e7`. The manifest's reference hash
  is `2c1a1d12…`. The tag's manifest differs from v0.2.4's in `version`
  only.
- **OLD is now v0.2.4.** It is told apart by S-P3, S-P4 (three code files),
  S-P4m (`version`), and by the card: v0.2.4 draws two readback lines and
  no table (A-P5, A-P6b). Only S-P3 and S-P4 are counted. S-P4f, S-P6b,
  A-P0a and A-P6 read the same on v0.2.4 and do not fail on OLD.
- **A-P5 and A-P6b read a table, not lines** (J6). A-P6b's block reads the
  popup's width, the caption, the column heads, each row's cells, the count
  of old-style lines (`0`), the footer, its hover text and the toggle label.
- **A-P2** says *no table* where GATE-0d said *no lines*.
- **A-P0d** keeps GATE-0d's layout: each header name on its own line above
  `req` or `res`, `set` and the value. The popup is 100 px wider, so the
  name fields are wider than GATE-0d's 293 px; no width is predicted.
- **S-P9b and A-P6b each have a comparison line** run next in the same
  console, ``$_ === String.raw`…` ``, which prints `true` when the line is
  exactly the prediction. GATE-0d read S-P9b from a screenshot and added
  A-P6b's comparison during the sitting; both departures are now steps.
- **Chrome 158** (J3). The auto-pin, A-P0b and A-P1's closing clause were
  seen on 154 only, and are marked so. S-1 stops on a major version other
  than 158.
- The instruments' logs go in `~/hw-gate0e-logs/`.

## Facts the predictions depend on, read from the v0.3.0 source

- **A fresh install starts with the master toggle OFF.** `hw:enabled` is
  read as `=== true` (`popup.js:182`, `stored.js:72`), and a new install has
  no such key. So a fresh install reads `paused`, and "apply" in this row
  includes switching the toggle ON (`#master-toggle`). The label
  `#toggle-state` holds `Off` or `On`; CSS shows it in capitals.
- **`configRevision([], false)` is `69709b56` in v0.3.0.** `lib/status.js`
  is byte-identical to v0.2.4's (`9bf7540b…`), where GATE-0d read it back
  from `hw:sync` on the published build; read back again from the tag in
  Chrome for Testing 158 (below).
- **The status strings** (`describeSync`, `lib/status.js:157–181`,
  unchanged): `paused`; `nothing registered` when the toggle is ON and
  nothing is registered; `registered N`; `registered N · M not
  registered`. The footer's hover text is `""` unless the last sync failed
  or profiles were not registered (`popup.js:567–572`). The card's `Off —
  nothing registered` is unchanged (`lib/readback.js:24`).
- **The card's readback is a table** (`renderReadbackTable`,
  `popup.js:687–724`): a `table.rules` captioned `Header rules`
  (`READBACK_CAPTION`), one head row `Type`, `Action`, `Header`, `Value`
  (`READBACK_COLUMNS`), each `th` with `scope` `col`, and one body row per
  registered entry. The cells come from `readbackCells` (`lib/readback.js`):
  Type is the line's side, `req` or `res`; Action its operation; Header the
  name as registered; Value the value as `JSON.stringify` writes it, so
  quoted, or `—` for a remove. A card with nothing registered draws no
  table. No element has the class `readback-line` any more.
- **The popup is 480 px wide** (`popup.html`, `body { width: 480px }`).
- **A draft for a profile not saved yet is stored under the key `new`, and
  has no card.** `init()` always shows the list, so a reopened popup shows
  the empty list with no marker. The draft is restored only when **Add
  profile** is pressed: `openEditor(null)` reads `draftFor(drafts, null)`
  and shows *Showing unsaved changes.* (`popup.js:995–1033`). Its `version`
  is 2 and its `baseDigest` is `null`. `lib/draft.js` is byte-identical to
  v0.2.4's.
- **Save on a new profile** takes no base check, passes the collision check
  and DR-02's budget check, writes `hw:profiles`, ends the draft session,
  which drops the `new` draft, and then requests the grant (`saveProfile`,
  `popup.js:1191–1343`).
- **The editor's header rows are on two lines** (UI-03, unchanged in
  v0.3.0): the name field on its own line, then side, operation and value.
  The side select shows `req` or `res` (`popup.js:954`).
- **Chrome rewrites `manifest.json` at install and adds `key`** (GATE-0c,
  GATE-0d: `[200,true,[],["key","update_url"],"116"]`), and **re-encodes the
  icons** (GATE-0 to GATE-0d). So the manifest is compared by content and
  the icons by pixels.

## How the snippets were checked before this file was committed

Every console block in this file, block G and the two comparison lines
included, was run verbatim and in order in Chrome for Testing 158.0.8127.107
(headless, Linux), in the popup page (block G in the service worker) of the
unpacked builds below, through `Runtime.evaluate` with `replMode` and the
console's object group, so `$_` meant what it means in DevTools. The blocks
were taken from this file's text by a script, so what ran is what is printed
here. The form was filled by setting each field and firing its `input` or
`change` event; the popup ran as a tab, so "close and reopen" was closing
the tab and opening a new one.

| build | S-4 | S-4m | S-4b |
| --- | --- | --- | --- |
| the tag as is (`git archive v0.3.0 extension`) | `"0.3.0",14,[]` | `[200,true,[],[],"116"]` | each icon `200 true true true 0 0` |
| the tag with `update_url` and a `key` added to its manifest, re-serialized (a stand-in for a store install) | `"0.3.0",14,[]` | `[200,true,[],["key","update_url"],"116"]` | as the tag |
| every icon with its `bKGD` chunk removed (a stand-in for Chrome's re-encoding) | `"0.3.0",14,[]` | `[200,true,[],[],"116"]` | each icon `200 true false true 0 0` |
| one pixel of `icon48.png` changed by 7 in red | `"0.3.0",14,[]` | `[200,true,[],[],"116"]` | `icon48.png` `200 true false true 1 7`, the others `… 0 0` |
| one newline appended to `lib/rules.js` | `"0.3.0",14,["lib/rules.js"]` | `[200,true,[],[],"116"]` | as the tag |
| v0.2.4 (`git archive v0.2.4 extension`), which is OLD | `"0.2.4",14,["lib/readback.js","popup/popup.html","popup/popup.js"]` | `[200,true,["version"],[],"116"]` | as the tag |

S-4m and S-4b fetched the tag's files from `raw.githubusercontent.com` at
`721e4e7` in every run, with status 200. The unpacked IDs are expected there
and are not predictions.

On the tag as is, the rest ran in order:
- **S-5:** `["paused",0,"69709b56","69709b56",["hw:sync"]]`, `[]`, `[]`,
  S-P9b's line exactly, and its comparison line `true`.
- **A-1 and A-1b:** the form check read as written; the draft read A-P0a's
  line with a load time, and the same line, time included, when run a
  second time on the same page. Each name field showed its name whole
  (`scrollWidth <= clientWidth`) on its own line above the side select,
  which showed `req` and `res`.
- **Block G,** in the service worker after the page was closed: the line
  the Pauses section gives.
- **A-1c and A-1d:** a new page showed the list: no cards, the empty-list
  text, the footer `0 profiles · 0/0 domains granted · paused`, no marker.
  After **Add profile**: *New profile*, *Showing unsaved changes.* with
  **Revert to saved** shown, and the form check's four values.
- **Save,** with `chrome.permissions.request` replaced by a refusal, because
  a headless browser cannot answer the permission dialog: the request named
  `*://*.hw.test/*` and `*://hw.test/*`; the profile was stored; one card
  read `probe`, `2 headers`, `Off — nothing registered`, with no table; and
  A-4's drafts block read `{}` (A-P10).

**A stand-in for the grant.** The tag with `host_permissions` for
`*://*.hw.test/*` and `*://hw.test/*` added to its manifest, so the grant is
held without a dialog. With the container's instruments running from
`0ce27af` (PREFLIGHT PASSES: oracle 15/15 `c098c223e3b1`, initiator 12/12
`1e6dc8fd662c`, extension line `0.3.0`), the whole row ran end to end: Save,
the card, the toggle, A-4's five blocks, A-P6b's line exactly,
`[480,"Header rules",["Type","Action","Header","Value"],[["req","set","X-HW-Probe","\"present\""],["res","set","X-HW-Oracle","\"rewritten\""]],0,"1 profile · 1/1 domain granted · registered 1","","On"]`,
and its comparison line `true`. Neither value was cut (no `.rb-value.cut`
cell), which is recorded here and predicted nowhere (J7). Row B read
`SAME-ORIGIN — page on hw.test:8790, target hw.test, initiator origin (none
sent — same origin).` with `x-hw-probe: "present"`; row C read `MODIFIED — 1
changed, 0 removed, 0 added.` with `x-hw-oracle` `baseline` → `rewritten`
and the other two unchanged; row D read `CROSS-ORIGIN — page on
nothw.test:8790, target hw.test, initiator origin http://nothw.test:8790.`
with `x-hw-probe: ABSENT` and `servedBy` `hw.test`; Z read A-P7's entries
and A-P8's origins.

v0.2.4 with the same stand-in read the same everywhere except A-4's fifth
block, `[380,null,[],[],2,"1 profile · 1/1 domain granted · registered 1","","On"]`,
whose comparison line read `false`: so A-P6b fails on OLD, as the table of
what each row tells apart says. Without the stand-in, v0.2.4 read S-5, A-1b
(version 2), block G, the reopen and the restore as the tag did.

**What this does not show.** The popup ran as a tab in a Linux build of
Chrome for Testing, so nothing here is evidence of how a real popup closes
or reopens on Chrome 158 on the Mac, of the permission dialog, of Chrome's
own grant, of the auto-pin, or of what Chrome does to the manifest and the
icons at install. The sitting remains the evidence.

## What each row can and cannot tell apart

| name | what it is |
| --- | --- |
| OLD | the store still serving v0.2.4 bytes, or an install that did not take the current package |
| DEV | any unpacked build, including main (whose `extension/` equals the tag's) |
| DRIFT | store bytes that differ from the tag (a pipeline defect) |
| NO-APPLY | the extension registers nothing, or Chrome ignores it |
| BROAD | the extension holds a grant covering `nothw.test` (`*://*/*`, or `nothw.test` itself) |
| NO-RES | response entries not applied |

- S-P1 fails on DEV. S-P3 fails on OLD. S-P4 fails on OLD (three code
  files differ from v0.2.4) and DRIFT, but NOT on DEV. S-P4c fails on DRIFT
  in an icon. S-P4m's first list fails on DRIFT in the manifest and on OLD
  (`version`). A-P5 and A-P6b fail on OLD (two lines, no table).
- B fails on NO-APPLY, and it is the only row that tells NO-APPLY apart from
  a correct D.
- C fails on NO-APPLY and NO-RES.
- D fails on BROAD.

## Pauses (J9)

- **The sitting can pause** before S-1; between S-1 and S-2; after S-5;
  after A-4; between rows B, C and D; and before the close-out. Chrome may
  be left running or not.
- **After any pause, before the next step:** `node test/preflight.mjs` again
  (the same two pids and builds), and `chrome://version` in `hw-gate0-v030`
  (J3).
- **It cannot pause from A-1's first keystroke to Allow at A-P1**, about ten
  minutes. The draft lives in session storage, and a Chrome relaunch clears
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
      → the top line is this file's commit, and the second is `0ce27af`.
      Then `git pull --ff-only`, and `git rev-parse HEAD` equals
      `origin/main`.
- [ ] `node test/verify.mjs` → the line `tree: 700 checks, 270 mutation
      scenarios, 7 gates`, and a line beginning `ALL AUTOMATED GATES PASS`.
- [ ] `lsof -nP -iTCP:8787 -iTCP:8790 -sTCP:LISTEN` → no output. (`lsof`
      exits 1 whenever a port it is asked about has no listener, so the
      reading is the absence of output, not the exit code.) If either port
      is held, stop that process first (FINDING-037: a running server never
      sees a pull), checking its command line before `kill`.
- [ ] **Start both instruments in the background from `~/headerwright`**
      (L2): `nohup node test/oracle/server.mjs 8787` with its output in
      `~/hw-gate0e-logs/oracle.log`, and `nohup node
      test/initiator/server.mjs 8790` with its output in
      `~/hw-gate0e-logs/initiator.log`. Record both pids.
- [ ] `node test/preflight.mjs` → **PREFLIGHT PASSES**: oracle 15/15, build
      `c098c223e3b1`; initiator 12/12, build `1e6dc8fd662c`; `hw.test:8787`,
      `hw.test:8790` and `nothw.test:8790` resolve to those processes; its
      extension line names `0.3.0`. A red preflight means Chrome does not
      open.

## In Chrome, before any row

**S-1. Make the clean profile.** Chrome's profile menu → **Add** →
**Continue without an account**. Name it `hw-gate0-v030`. In the new window,
open `chrome://version` and record the first line and **Profile Path**. **If
the major version is not 158, stop** (J3). A build other than
`158.0.8127.108` is recorded and the sitting continues. Open
`chrome://extensions` and record every extension listed, verbatim. **If
Google Docs Offline is listed, remove it** (its card → **Remove** →
confirm), and record the time. Record the list again afterwards.

**Preconditions. If any fails, stop and record it.**

- **PC1.** The window's profile is `hw-gate0-v030`, and it is signed out.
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
| S-P0 | listing: Version `0.3.0`; Updated October 18, 2026; Size `102KiB` (as read on the listing on 2026-10-19); the dialog reads `Add "HeaderWright — Modify HTTP Headers"?` with no permission warnings (seen on 153 and 154) | high; recorded, not counted |

**S-3. Read the card.** On `chrome://extensions`, switch **Developer mode**
ON (GATE-0d found it OFF in a new profile). On the HeaderWright card, record
the name, the version and the ID. Open **Details** and record **Site
access** verbatim. Check that **Pin to toolbar** is ON (Chrome 154 pinned a
new extension by itself; 158 is not known); if it is not, switch it on, so
the badge is visible, and record that it was off.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| S-P1 | ID → `ooapgilielelobkkcdlnkenkflbnnmhi` | DEV | high |
| S-P2 | name → `HeaderWright — Modify HTTP Headers` | DEV (only if its manifest name differs) | high |
| S-P3 | version → `0.3.0` | OLD | high |
| S-P5 | Site access does NOT read "On all sites" (v0.2.3 and v0.2.4 on Chrome 154 read *This extension can read and change your data on sites. You can control which sites the extension can access.*, with *Automatically allow access on the following sites* ON and no sites listed) | BROAD | high |

**S-4. Build identity by bytes, from inside the extension.** Click the
toolbar icon to open the popup. Right-click inside it → **Inspect**. **Check
the DevTools title bar ends in `kenkflbnnmhi/popup/popup.html` before
trusting any reading** (Chrome elides the middle of the ID; S-4's first
element prints it in full). Console, one block. **Paste it into the popup's
DevTools console, not the terminal** (GATE-0d's first paste went to zsh):

```js
const want = {
  "background/sw.js": "2513b163157abf703e2d9fbe4dbdc8b62cefdc865b82587457330bd25edf1797",
  "lib/budget.js": "1f0fcf61013d1c566d94eb3cc46485ace4697f26fe8feee87b0c82bfa348ec2b",
  "lib/canonical.js": "9221943c2fdf828c1fa5357f7281aaabec048c343afed5cb4cba91ea5d1e338a",
  "lib/collisions.js": "c522b5fa763273dcd717dc3e0b12e0e5575fc74188e446595624fa56824a4c78",
  "lib/draft.js": "14cbde777a31f0d4e76f3130147ef369b0635d284d9aeb6f4b22146bbc2be1e5",
  "lib/grants.js": "851bfc7ce75f117c7badd8566727a6150cb97c34d350757ceaeb61a6b08c7101",
  "lib/profile.js": "7b72856b505832db6839edaa391722b617a29dd40e6c3be043e2c6987482a8b3",
  "lib/queue.js": "4a1795b42311c769305c680de6df60ce449658f3b96571a0fea4ef0e5b1c10b2",
  "lib/readback.js": "af514cc8a29d0f3301b7de696c4b5e1b422ac2a3c72f21942d4448adc6e9d59c",
  "lib/rules.js": "04ca98c2380e4d934ccc586b4087ecf42e017018da2b24bafa76907a5a6b2fd2",
  "lib/status.js": "9bf7540b6aea81b5819aa5381b29185caa1cbbaa49930353125fe881c3aa3c91",
  "lib/stored.js": "c60bd3db57349090fbd33522d00682fb00b947fe9b8202c01c0e3104716b3e5d",
  "popup/popup.html": "bb4786db8c544965e90fec465345515f5739c0984e52181d3f59359e583f70e4",
  "popup/popup.js": "bb672b643dd85ac7de1ae6a708fe6e03032228d9e55301da2541481289275c9d"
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
from `git archive v0.3.0 extension`, and the same as the fourteen that the
UI-05a sitting's PRE-6 recorded for `e248dbc` (the tag's only later change
is the manifest's version). The manifest is S-4m's and the icons are S-4b's.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| S-P4 | `["ooapgilielelobkkcdlnkenkflbnnmhi","0.3.0",14,[]]` | OLD, DRIFT | high |

**Run the block once.** To run it again, close and reopen the popup and
inspect it again. **If the fourth element is not `[]`, stop.** The bytes
Chrome runs are not the tag's, and every row below would test something
unknown.

**S-4m. The installed manifest, by content.** Same console, one block. It
fetches the tag's `manifest.json` from GitHub at `721e4e7`, checks its bytes
against the tag's hash, and compares it key by key with what Chrome reports:

```js
const MTAG = "721e4e7e423433ac9c9d3bddd6849b49c494c53c";
const mres = await fetch(`https://raw.githubusercontent.com/antrixy/headerwright/${MTAG}/extension/manifest.json`, { cache: "no-store" });
const mbytes = await mres.arrayBuffer();
const mhash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", mbytes))].map(x => x.toString(16).padStart(2, "0")).join("");
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
const mtag = JSON.parse(new TextDecoder().decode(mbytes));
const minst = chrome.runtime.getManifest();
JSON.stringify([mres.status, mhash === "2c1a1d1215ddbeccdbeadbec64bf038f23ef446ecd28f479d06f0ca8f8134ea8", Object.keys(mtag).filter(k => !same(minst[k], mtag[k])), Object.keys(minst).filter(k => !(k in mtag)).sort(), minst.minimum_chrome_version ?? null]);
```

The line reads: GitHub's HTTP status, the fetched bytes match the tag's
hash, the tag's keys whose installed value differs, the installed keys the
tag does not have, and the installed `minimum_chrome_version`.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| S-P4m | the first three → `200,true,[]`: every key of the tag's manifest has the same value in the installed one, permissions and `minimum_chrome_version` included | OLD (`version`), DRIFT in the manifest | high; recorded, not counted |
| S-P4n | the fourth → `["key","update_url"]`: the store adds `update_url` and Chrome adds `key` at install (both seen in GATE-0c and GATE-0d) | — | high; recorded, not counted |
| S-P4f | the fifth → `"116"` (S5-D4) | — (v0.2.4 reads the same) | high; recorded, not counted |

**If the first is not 200 or the second is not `true`, S-P4m is NOT RUN**,
not failed: the reference was not the tag's. Record it and go on to S-4b.
**If the third element is not `[]`, stop for a ruling.**

**S-4b. Build identity of the icons, by pixels.** Same console, one block.
It fetches the tag's four icons from GitHub at `721e4e7`, checks their bytes
against the tag's hashes, and compares them pixel by pixel with the
installed icons:

```js
const TAG = "721e4e7e423433ac9c9d3bddd6849b49c494c53c";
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
| S-P4d | the fourth field is `false` on all four: Chrome re-encoded the icons at install, as it did for v0.2.1 to v0.2.4 | — | high; recorded, not counted |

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
JSON.stringify([document.querySelectorAll("#profile-list .profile").length, document.getElementById("empty").classList.contains("hidden") ? null : document.getElementById("empty").textContent.trim(), document.getElementById("status-line").textContent, document.getElementById("status-line").title, document.getElementById("toggle-state").textContent]);
```

Then, at once, the comparison line for the fourth block:

```js
$_ === String.raw`[0,"No profiles yet. Add one to start setting headers on a site.","0 profiles · 0/0 domains granted · paused","","Off"]`
```

Read the popup's footer line, the empty-list text and the badge by eye too.

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| S-P6 | `["paused",0,"69709b56","69709b56",["hw:sync"]]`: storage holds `hw:sync` only, state `paused`, no active rules | — | high |
| S-P6b | both revisions are `69709b56` (also v0.2.4's, so this does not fail on OLD) | — | high; recorded, not counted |
| S-P7 | origins → `[]` | — | high |
| S-P8 | rules → `[]` | — | high |
| S-P9 | no cards; *No profiles yet. Add one to start setting headers on a site.*; footer `0 profiles · 0/0 domains granted · paused`; toggle label `OFF`; badge `OFF` | — | high |
| S-P9b | the fourth block → `[0,"No profiles yet. Add one to start setting headers on a site.","0 profiles · 0/0 domains granted · paused","","Off"]` (the label's text is `Off`; CSS shows it as `OFF`), and the comparison line → `true` | — | high; recorded, not counted |

**Close the popup:** close its DevTools, then click on the page.

## Row A — save, grant, apply

**From A-1's first keystroke to Allow at A-P1, the sitting cannot pause**
(J9). About ten minutes.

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
| A-P0a | `[["new"],2,null,null,"probe","hw.test",[["X-HW-Probe","request","set","present"],["X-HW-Oracle","response","set","rewritten"]],<t>]`: one draft, under `new`, version 2, holding the form as checked; `<t>` is this page's load time, recorded | — (v0.2.4 also writes version 2) | high; recorded, not counted |

**If the second to seventh elements do not match the form check, stop for a
ruling:** the draft is what A-1d restores, and nothing after this can read
the form from a console.

**A-1c. Close and reopen** (Q1). Close the popup's DevTools. Look at the
popup. Then click on the page to close it, and reopen it from the toolbar
icon. **Do not inspect it.**

| # | prediction | confidence |
| --- | --- | --- |
| A-P0b | with DevTools closed, the popup is still open, showing the form (seen on 154: Sitting K, GATE-0c, GATE-0d; 158 not known) | medium; recorded, not counted |
| A-P0c | the reopened popup shows the list, not the editor: no cards, *No profiles yet. Add one to start setting headers on a site.*, footer `0 profiles · 0/0 domains granted · paused`, and no *Unsaved changes* marker anywhere | high; recorded, not counted |

**A-1d. Restore and save.** Press **Add profile**. Read the editor by eye.

| # | prediction | confidence |
| --- | --- | --- |
| A-P0d | the editor is titled *New profile* and shows *Showing unsaved changes.* with a **Revert to saved** button; name `probe`, domains `hw.test`; two header rows, each on two lines: `X-HW-Probe` shown whole above `req` / `set` / `present`, and `X-HW-Oracle` shown whole above `res` / `set` / `rewritten` | high; recorded, not counted |

**If the editor opens blank, or any visible field differs, stop for a
ruling.** Do not retype. **Type nothing in the form.** Then click **Save
profile** once, with the mouse, **with no DevTools attached** (Q1, L1).

| # | prediction | confidence |
| --- | --- | --- |
| A-P1 | Chrome's permission dialog opens, naming `hw.test` (v0.2.1 to v0.2.4 on 153 and 154: *"HeaderWright — Modify HTTP Headers" has requested additional permissions. It could: Read and change your data on all hw.test sites and hw.test*), and the popup closes (the closing clause seen on 154 only) | high |

**Read the dialog before clicking.** Then click **Allow**.

**A-2.** Reopen the popup. Read the card, the footer and the badge.

| # | prediction | confidence |
| --- | --- | --- |
| A-P2 | one card, `probe`, `2 headers`, with a green `hw.test` chip; the card reads `Off — nothing registered` and shows no table and no *Unsaved changes* marker | high |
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
JSON.stringify([Math.round(document.body.getBoundingClientRect().width), tb?.caption?.textContent ?? null, [...(tb?.tHead?.rows[0]?.cells ?? [])].map(th => th.textContent), [...(tb?.tBodies[0]?.rows ?? [])].map(tr => [...tr.cells].map(td => td.textContent)), document.querySelectorAll("#profile-list .readback-line").length, document.getElementById("status-line").textContent, document.getElementById("status-line").title, document.getElementById("toggle-state").textContent]);
```

Then, at once, the comparison line for the fifth block:

```js
$_ === String.raw`[480,"Header rules",["Type","Action","Header","Value"],[["req","set","X-HW-Probe","\"present\""],["res","set","X-HW-Oracle","\"rewritten\""]],0,"1 profile · 1/1 domain granted · registered 1","","On"]`
```

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| A-P7 | `[1,1,1,["hw.test"],15,"modifyHeaders"]`, then `[[{"header":"X-HW-Probe","operation":"set","value":"present"}],[{"header":"X-HW-Oracle","operation":"set","value":"rewritten"}]]` (key order inside each entry is not predicted) | DRIFT, NO-APPLY | high |
| A-P8 | origins → exactly `*://*.hw.test/*` and `*://hw.test/*`, in either order | BROAD | high |
| A-P9 | the table's rows (A-P5) and A-P7 agree entry for entry | — | high |
| A-P10 | drafts → `{}`: Save dropped the `new` draft | — | high; recorded, not counted |
| A-P6b | the fifth block → `[480,"Header rules",["Type","Action","Header","Value"],[["req","set","X-HW-Probe","\"present\""],["res","set","X-HW-Oracle","\"rewritten\""]],0,"1 profile · 1/1 domain granted · registered 1","","On"]`, and the comparison line → `true`: the popup 480 px wide, A-P5's table and A-P6's footer by their bytes, no old-style lines, no hover text | OLD (`380`, no table, two lines) | high; recorded, not counted |

**This is the row's "one readback line"** (J6). A-P5 and A-P9 carry it.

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

Leave the profile as it is. J2 deletes it after the evidence commit is
pushed and read back. Stop both instruments: for each recorded pid, read
its command line (`ps -p <pid> -o pid=,command=`), and `kill` it only if it
is that instrument. Then `lsof` as before → no output.

## What moves in `LEDGER.md`

**GATE-0e → `verified`** if all of these hold: S-P1, S-P3, S-P4, S-P4c,
S-P5, A-P1, A-P5, A-P7, A-P8, A-P9, B-P1, C-P1, C-P2, D-P1, D-P3. The row's
five clauses each have a counted prediction: clean profile and store install
(PC1, PC2, S-P1), id and version (S-P1, S-P3, S-P4), save / grant / apply
with one readback line (A-P1, A-P5, A-P7, A-P8, A-P9), the two wire cases
(B-P1, C-P1, C-P2), the negative control (D-P1, D-P3).

- The evidence column becomes `reproduced`. The decision cell names this
  file and the Chrome version.
- S-P0, S-P2, S-P4m, S-P4n, S-P4f, S-P4d, S-P6 to S-P9b, A-P0a to A-P0d,
  A-P2 to A-P4, A-P6, A-P6b, A-P10, B-P2, D-P2 and Z-P1 are recorded, and
  not counted. A miss among them is a finding about the prediction, the
  popup or Chrome 158, not about the store pipeline.
- **A-P1's closing clause on Chrome 158.** If the dialog opens and Allow
  works but the popup stays open, A-P1 holds on its dialog half and the
  closing clause is recorded, not counted (W1–W2's precedent); the sitting
  goes on. If the dialog does not open, A-P1 fails.
- GATE-0 to GATE-0d stay `verified` at `v0.2.1` to `v0.2.4`, untouched. A
  GATE-0e pass on v0.3.0 says nothing about v0.4.0, which needs its own row.
- DR-06 does not move here (J8).

## Outcomes

*Recorded here during the sitting, one entry per prediction id. Nothing above
this heading is edited after commit.*

Recorded 2026-12-11, 10:23–15:28 CT (16:23–21:28 UTC; the same date in
both), with two breaks: 11:09–12:19 CT inside S-5, and 12:30–14:58 CT after
S-5. Sections above are unedited from `ed13ca6`. The full observations are in
`test/EVIDENCE.md`, *GATE-0e — the published v0.3.0 in a clean profile*.

**No counted prediction was wrong.** All fifteen held. Of the recorded ones,
A-P0b is NOT RUN (the operator closed the popup before it was read), and
A-P6b's value is exactly the prediction but its comparison line as written
read `false`, because `$_` no longer held the block's result (below). A-P1
held in both clauses on Chrome 158: with no DevTools attached, the popup
closed on Save.

**Clock times are the send times of the operator's messages**, to the
minute. Every result arrived as a screenshot unless a line says otherwise.

### A ruling made during the sitting

- **J10, ruled 12:28 CT "Yes" to the recommendation:** a break with Chrome
  left open and the Mac neither restarted nor asleep needs no checks; a
  break in which Chrome was quit, or the Mac slept or restarted, needs both
  (`node test/preflight.mjs` and `chrome://version` in the profile); no
  break from A-1's first keystroke to Allow, unchanged. It narrows the
  Pauses section's "after any pause" for this sitting only. The operator
  had said breaks would be taken and that nothing would be updated.

### Before Chrome

- 10:23: `git fetch` and `git log -2 origin/main` → `ed13ca6`, over
  `0ce27af`; `Already up to date.`; `HEAD` = `origin/main` =
  `ed13ca6db4ea5d1d0669612e9974075a745e7209`.
- 10:38: `verify exit 0`, `tree: 700 checks, 270 mutation scenarios, 7
  gates`, `ALL AUTOMATED GATES PASS — no browser evidence is included`; all
  seven gates PASS, module-syntax over 26 files.
- 10:39: nothing listening on 8787 or 8790 (`lsof` printed nothing; reported
  in words).
- 10:40: both instruments started in the background from `~/headerwright`
  at `ed13ca6` (L2), with `nohup`, output in `~/hw-gate0e-logs/`: oracle pid
  79409 on `127.0.0.1:8787` (job 1), initiator pid 79411 on
  `127.0.0.1:8790` (job 2); `lsof` showed both.
- 10:47: **PREFLIGHT PASSES.** Oracle 15/15, build `c098c223e3b1`, started
  2026-12-11T16:40:21.838Z; initiator 12/12, build `1e6dc8fd662c`, started
  16:40:22.152Z; `hw.test:8787`, `hw.test:8790` and `nothw.test:8790`
  resolve to those processes. The extension line named `0.3.0`.

### In Chrome, before any row

- 10:49: **a Guest window was opened first**, by mistake, not a profile. It
  showed only *You're browsing as a Guest*; nothing was done in it, and it
  was closed. Departure; it touches no prediction.
- **S-1.** 10:50: Chrome `158.0.8127.108` (Official Build) (arm64),
  revision `5ff9b21a37fbc784561076fb23670ae4694bb605-refs/branch-heads/8127@{#2964}`,
  macOS 27.0.1 (26A434), Profile Path `…/Google/Chrome/Profile 25`: the
  build this file names; major version 158. 10:51: the list held exactly one
  extension, **Google Docs Offline**, enabled; *Pin new extensions to
  Toolbar* on; Developer mode OFF. 10:51: Google Docs Offline removed (the
  click was not shown); the page then read *Find extensions and themes in
  the Chrome Web Store*, with no cards.
- **PC1 — HELD.** 10:50: the profile menu read `hw-gate0-v030` with *Sign in
  to Chrome*, no account. The other profiles listed were `Maverick` and
  `no-ai-search`.
- **PC2 — HELD.** No user-installed extensions, and none of any kind.
- **S-2.** 10:54: the listing read Version `0.3.0`, Updated October 18,
  2026, Size `102KiB`, Offered by Maverick Yadav, Languages English. 10:54:
  the dialog read `Add "HeaderWright — Modify HTTP Headers"?`, **Cancel**
  and **Add extension**, no permission warnings; read before confirming.
  Behind it, the listing's screenshot still showed the v0.2.x card (DR-06,
  not part of this row, J8).
- **S-P0 — CORRECT.**
- 10:55, after **Add extension**: the store's button read **Remove from
  Chrome**; the toolbar showed the icon, pinned, with badge `OFF`; the
  listing showed 5 users. Chrome's "has been added" note was not in the
  screenshot and is not recorded as seen.
- **S-3.** 10:56: Developer mode switched ON. The card: `HeaderWright —
  Modify HTTP Headers` `0.3.0`, the manifest's description, ID
  `ooapgilielelobkkcdlnkenkflbnnmhi`, Inspect views *service worker
  (Inactive)*, enabled, no Errors button. 10:57, Details: Size `< 1 MB`; the
  ID again; **Pin to toolbar** ON, as Chrome set it at install, so S-3's pin
  check was met; *Allow in Incognito* off.
- **S-P1 — CORRECT.** `ooapgilielelobkkcdlnkenkflbnnmhi`.
- **S-P2 — CORRECT.** `HeaderWright — Modify HTTP Headers`.
- **S-P3 — CORRECT.** `0.3.0`.
- **S-P5 — CORRECT.** Site access read *This extension can read and change
  your data on sites. You can control which sites the extension can
  access.*, with *Automatically allow access on the following sites* ON and
  no sites listed: as on 154, word for word.
- 10:59: the popup's DevTools title bar read `DevTools -
  chrome-extension://...kenkflbnnmhi/popup/popup.html`; Issues 1, not
  opened.
- **S-P4 — CORRECT.** 11:02:
  `["ooapgilielelobkkcdlnkenkflbnnmhi","0.3.0",14,[]]`. The paste needed no
  `allow pasting`.
- **S-P4m — CORRECT. S-P4n — CORRECT. S-P4f — CORRECT.** 11:05:
  `[200,true,[],["key","update_url"],"116"]`.
- **S-P4c — CORRECT. S-P4d — CORRECT.** 11:06: all four parts
  `<path> 200 true false true 0 0`.
- **S-P6 — CORRECT. S-P6b — CORRECT.** 11:08:
  `["paused",0,"69709b56","69709b56",["hw:sync"]]`.
- **S-P7 — CORRECT.** 11:09: `[]`.
- **The first break, 11:09–12:19**, between S-5's second and third blocks:
  not a point the Pauses section lists. Departure. S-5 reads only, and
  nothing was changed. The Pauses section's checks were run: 12:21,
  **PREFLIGHT PASSES** again, the same pids, start times and builds; 12:22,
  `chrome://version` in a new tab of the profile read the same build and
  `Profile 25`.
- **S-P8 — CORRECT.** 12:24: `[]`, title bar checked. The console showed
  only this entry: blocks 1 and 2 were no longer in it. Whether it was
  cleared or the popup and its DevTools were reopened is not known.
- **S-P9b — CORRECT.** 12:26: the fourth block read
  `[0,"No profiles yet. Add one to start setting headers on a site.","0 profiles · 0/0 domains granted · paused","","Off"]`;
  12:27: the comparison line → `true` (reported in words, no screenshot).
- **S-P9 — CORRECT.** 12:30: no cards, *No profiles yet. Add one to start
  setting headers on a site.*, footer `0 profiles · 0/0 domains granted ·
  paused`, toggle `OFF`, badge `OFF`.
- **The second break, 12:30–14:58**, after S-5, a listed point. 14:59: the
  operator reported Chrome open throughout and the Mac neither restarted
  nor asleep, so no checks were run (J10).

### Row A

- 14:59 to 15:06: the stretch with no break, about seven minutes.
- 15:01: the form filled by hand; both names whole on their own lines
  (UI-03). The editor already showed *Showing unsaved changes.* with
  **Revert to saved** while typing; nothing predicts that.
- 15:02: the form check read
  `["probe","hw.test",["X-HW-Probe","request","set","present"],["X-HW-Oracle","response","set","rewritten"]]`,
  title bar checked. Issues read 9, not opened.
- **A-P0a — CORRECT.** 15:03:
  `[["new"],2,null,null,"probe","hw.test",[["X-HW-Probe","request","set","present"],["X-HW-Oracle","response","set","rewritten"]],1797022834417.9]`.
- **A-P0b — NOT RUN.** 15:03: after DevTools was closed, the screenshot
  showed no popup; the operator then reported closing the popup themself
  before the screenshot. So whether Chrome 158 keeps the popup open when its
  DevTools closes was not seen.
- **A-P0c — CORRECT.** 15:04: reopened, the list: no cards, the empty-list
  text, footer `0 profiles · 0/0 domains granted · paused`, no marker.
- **A-P0d — CORRECT.** 15:05: *New profile*, *Showing unsaved changes.*
  with **Revert to saved**; `probe`, `hw.test`; `X-HW-Probe` whole above
  `req` / `set` / `present`, `X-HW-Oracle` whole above `res` / `set` /
  `rewritten`. The name field had focus; nothing was typed.
- **A-P1 — CORRECT, in both clauses.** 15:06: Save clicked with the mouse,
  no DevTools attached; the dialog read *"HeaderWright — Modify HTTP
  Headers" has requested additional permissions. It could: Read and change
  your data on all hw.test sites and hw.test*, **Deny** and **Allow**; the
  popup was not behind it. **Allow** clicked (reported; the next screenshot
  shows the grant).
- **A-P2 — CORRECT. A-P3 — CORRECT.** 15:07: one card, `probe`, `2
  headers`, `Off — nothing registered`, green `hw.test` chip, no table, no
  marker; footer `1 profile · 1/1 domain granted · paused`; badge `OFF`.
- **A-P5 — CORRECT. A-P6 — CORRECT.** 15:07, after the toggle: a table
  captioned *Header rules*, heads *Type*, *Action*, *Header*, *Value*, two
  rows `req` `set` `X-HW-Probe` `"present"` and `res` `set` `X-HW-Oracle`
  `"rewritten"`, neither cut; footer `1 profile · 1/1 domain granted ·
  registered 1`.
- **A-P4 — CORRECT.** 15:07: toggle `ON`; the badge was outside the
  screenshot; 15:08: badge `ON`, read by the operator and in a screenshot.
- **A-P7 — CORRECT.** 15:09: `[1,1,1,["hw.test"],15,"modifyHeaders"]`, title
  bar checked; 15:10:
  `[[{"header":"X-HW-Probe","operation":"set","value":"present"}],[{"header":"X-HW-Oracle","operation":"set","value":"rewritten"}]]`.
- **A-P9 — CORRECT.** The table's rows and those two entries agree, entry
  for entry.
- **A-P8 — CORRECT.** 15:10: `["*://*.hw.test/*","*://hw.test/*"]`.
- **A-P10 — CORRECT.** 15:10: `{}`.
- **A-P6b — CORRECT in value; its comparison line read `false`.** 15:11:
  the fifth block printed the predicted line (the console showing each `\"`
  as `\\"`). The comparison line, run next, read `false`, and the
  screenshot showed only that line in the console, so the console appears
  to have been cleared between the two, leaving `$_` without the block's
  result; the operator was asked and did not say. 15:12: `$_` alone was
  run, as asked, and read `false`: by then it held the comparison's
  own result, so it showed nothing. 15:13: the block's expression, with the
  same `tb`, compared directly with the prediction's text, read `true`.
  Departure: the reading, not the value.

### Rows B, C, D and the close-out

- **B-P1 — CORRECT. B-P2 — CORRECT.** 15:15: `SAME-ORIGIN — page on
  hw.test:8790, target hw.test, initiator origin (none sent — same
  origin).`; `x-hw-probe: "present"`; `x-hw-second` and `authorization`
  ABSENT; `servedBy` `hw.test`, `x-hw-probe` among the ten names received.
- C's precondition, 15:16: DevTools → Application → Service workers showed
  no registration for the origin. The tab's DevTools showed 1 error and 4
  warnings, not opened.
- **C-P1 — CORRECT. C-P2 — CORRECT.** 15:24, address bar `hw.test:8787`:
  `MODIFIED — 1 changed, 0 removed, 0 added.`; `x-hw-oracle` `baseline` →
  `rewritten`; `x-hw-removable` `present` → `present`; `x-hw-second` `two`
  → `two`.
- D-1, 15:24: `["*://*.hw.test/*","*://hw.test/*"]`, title bar checked.
- **D-P1 — CORRECT. D-P2 — CORRECT. D-P3 — CORRECT.** 15:26, address bar
  `nothw.test:8790`: `CROSS-ORIGIN — page on nothw.test:8790, target
  hw.test, initiator origin http://nothw.test:8790.`; `servedBy` `hw.test`;
  `x-hw-probe` ABSENT, and not among the ten names received (`origin` among
  them).
- **Z-P1 — CORRECT.** 15:26:
  `[1,1,[[{"header":"X-HW-Probe","operation":"set","value":"present"}],[{"header":"X-HW-Oracle","operation":"set","value":"rewritten"}]]]`;
  15:27: `["*://*.hw.test/*","*://hw.test/*"]`.
- 15:27: `ps` read `79409 node test/oracle/server.mjs 8787` and `79411 node
  test/initiator/server.mjs 8790`. 15:28: both killed; zsh reported jobs 2
  and 1 terminated; `lsof` printed nothing.
- The profile `hw-gate0-v030` was left as it is, for J2.

### What moves

**GATE-0e → `verified`, evidence `reproduced`.** All fifteen counted
predictions held: S-P1, S-P3, S-P4, S-P4c, S-P5, A-P1, A-P5, A-P7, A-P8,
A-P9, B-P1, C-P1, C-P2, D-P1, D-P3. DR-06 does not move (J8).
