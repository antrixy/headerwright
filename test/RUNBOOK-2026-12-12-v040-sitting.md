# Runbook — the v0.4.0 sitting: the Grant control on Chrome 158, 2026-12-12

**COMMIT THIS FILE BEFORE CHROME OPENS FOR THE SITTING.** Every prediction
below is frozen on commit. Outcomes are recorded in the Outcomes section at
the end, keyed by prediction id, and a wrong prediction keeps its original
wording. Results go to `test/EVIDENCE.md`. The rows move in `LEDGER.md` in the
same commit as the evidence.

Written against `b4c95e0` (main), v0.4.0's last code commit. **The build under
test is main's `extension/`, loaded UNPACKED** from `~/headerwright/extension`
in a new profile. It is not a release: the manifest still reads `0.3.0`, so the
card on `chrome://extensions` cannot tell this build from the published
v0.3.0, and only PRE-P3's hashes can.

**Chrome.** Written for Chrome `158.0.8127.108` (Official Build) (arm64),
revision `5ff9b21a37fbc784561076fb23670ae4694bb605-refs/branch-heads/8127@{#2964}`,
macOS 27.0.1 (26A434), the build GATE-0e ran on (2026-12-11), read on
`chrome://version` in `Default` at 09:52 CT that day and in `hw-gate0-v030` at
12:22 CT.

**What the sitting is for.** v0.4.0's code (`13de755` to `b4c95e0`) was run
in the container in Chrome for Testing 158 (§3 of
`test/PREDICTIONS-2026-12-12-v040.md`, C1–C8, all held), with
`chrome.permissions.request` replaced, because a headless browser cannot
answer the dialog. What only a real browser shows:

| what | where |
| --- | --- |
| Save makes no dialog, on a real browser | A-P2, B-P1, C-P2 |
| the Grant button's real dialog names exactly its scope, reached by keyboard | A-P4 |
| the popup closing when that dialog opens | A-P4 |
| a real Deny: silent, the access-needed state stays | B-P4, B-P5 |
| Import with a new domain: no dialog | C-P2 |
| the stale-scope grant revoked at once by the worker | D-P2, D-P3 |
| a grant removed on Delete, with no notice | E-P1, E-P2 |

## Nine decisions, ruled 2026-12-12 before any prediction was written

Ash ruled SV1–SV9 "Yes" (as recommended) in a message sent at 15:10 CT
(21:10 UTC). **SV1–SV9 name these decisions only.** Predictions are keyed by
row: `PRE-` before any row, then rows A to E.

- **SV1. The profile and the build.** A new profile, `hw-v040`, signed out,
  Google Docs Offline removed at set-up. Main's `extension/` loaded unpacked
  from `~/headerwright/extension`; its ID derives from that path,
  `khjeofpciphjaclledledepfppaiicnf` (the first 128 bits of the SHA-256 of
  `/Users/ashokyadav/headerwright/extension`, in the letters a–p; recomputed
  in the container for this file, the ID UI-05a's sitting read). Identity is
  the 19 files by bytes, fetched from inside the popup (counted): unpacked,
  Chrome serves them as they are on disk, icons included. **The profile is
  deleted after the evidence commit is pushed and read back**, not as a step
  here.
- **SV2. Chrome** is read on `chrome://version` in the new profile before any
  row (PRE-P1). A different build of 158 is recorded and the sitting goes on;
  a different major version stops it for a ruling (K3).
- **SV3. No instruments.** A grant shows as a registered rule in the card's
  table; nothing needs to read the wire. No oracle, initiator or preflight;
  the gates still run before Chrome.
- **SV4. Save, then Grant, by keyboard.** `probe` on `hw.test` is typed and
  checked from the console, saved with no DevTools attached, and granted by
  pressing Enter on the focused Grant button, not by a click.
- **SV5. A real Deny,** on `other.test`, added to `probe` by Edit.
- **SV6. Import**, which replaces every profile, from a fixture written
  before Chrome opens by one terminal command and hash-checked.
- **SV7. The stale-scope revoke,** by a console request for `stale.test`,
  which no profile uses, made in the popup page opened as a tab (a tab keeps
  its page when the dialog opens).
- **SV8. Close-out:** every profile deleted, and the grants read `[]`.
- **SV9. Not covered:** the failed-removal notice (an unpacked build has no
  required host permission for Chrome to refuse; covered by C7 and C8 in the
  container) and a real screen reader.

## Facts the predictions depend on, read from the source at `b4c95e0`

- **A fresh install starts with the master toggle OFF** (`hw:enabled` read as
  `=== true`), so no rule registers until the toggle is switched ON.
- **Save and Import never call `permissions.request()`** (V4-1;
  `reconcileGrants()` is revoke-only). Delete revokes what no remaining
  profile references, through `removeOrigins()`.
- **The access-needed line and the Grant button** appear on a card that has
  an ungranted domain, after the readback, never in its place:
  `Access needed for hw.test (and its subdomains). Header changes won't apply
  on that domain until you grant access.` and `Grant access to hw.test`; the
  button's `aria-describedby` is the line's id, `access-needed-<profile id>`.
  A card with every domain granted has neither.
- **After a successful Save of a profile that needs access, focus moves to
  that card's Grant button** (`pendingGrantFocus`), and a re-render keeps it.
- **The Grant button calls `requestAccess()` as the first await of its
  click** with origins fixed at render; a request resolving `false` shows
  nothing; `#access-notice` (`role="alert"`) shows a rejected request or a
  failed removal and is cleared when the next mutation starts.
- **The worker runs `reconcileHostGrants()` on `permissions.onAdded`**, and
  logs `HeaderWright: revoking N host grant(s) no profile references — …`
  before removing them.
- **Import replaces every profile** after a confirmation naming the count,
  and keeps none of the old ones; the fixture's ids are 1 and 2.

## The fixture (SV6)

Generated in the container with the extension's own `serializeProfiles()`,
so it is exactly what an Export would write for these two profiles:
`probe` on `hw.test` (request `X-HW-Probe` set `present`) and `imported` on
`import.test` (request `X-HW-Imported` set `yes`). 552 bytes, sha256
`3b17cf382bc967c0b81182f821225885aec13a8013245d45b1bda5c72d271e16`.

## How the blocks were checked before this file was committed

Every block in this file was taken from its text by a script and run in
Chrome for Testing 158.0.8127.107 (headless, Linux) against `extension/` at
`b4c95e0`, unpacked from a copy, in the popup page run as a tab. "The
stand-in" is the same copy with `host_permissions` for `hw.test` added, so
the grant that A-3's Allow gives on the Mac is held from install; a headless
browser cannot answer the dialog. The fixture command was run as written and
its file hashed `3b17cf38…72d271e16`.

| block | build | read |
| --- | --- | --- |
| PRE-3 | the copy | `["<the copy's own ID>","0.3.0","116",19,[]]` |
| PRE-4 | the copy | PRE-P4's line exactly |
| A-1's form check | the copy | `["probe","hw.test",["X-HW-Probe","request","set","present"]]` |
| after Save | the copy | A-P2's card and footer, and `document.activeElement` the Grant button |
| A-4 | the stand-in | A-P5's card and footer before the toggle, A-P6's table and footer after |
| A-5 | the stand-in | A-P7's line exactly |
| B-1 | the stand-in | B-P2's card and footer, Save making no request |
| B-3 | the stand-in, `request` replaced by one resolving `false` | B-P5's line exactly |
| C-1, C-2 | the stand-in, the fixture chosen in `#import-file` | C-P1's text, C-P3's cards, C-P4's line exactly |
| D's second block, E-2 | the stand-in | each parsed and ran |

**Not checked here, and why.** D-1's request needs the real dialog, and whether
Chrome counts a DevTools console line as a user gesture for
`permissions.request()` is not known, hence D-P1's medium confidence and its
NOT RUN rule. E-P2's success path cannot be shown in the stand-in, where
Chrome refuses to remove a manifest-required grant (that refusal is C7's
container evidence); on the Mac the grant is optional and is removed.

## Before Chrome

- [ ] In `~/headerwright`: `git fetch origin && git log --oneline -2
      origin/main` → the top line is this file's commit, the second
      `b4c95e0`. Then `git pull --ff-only`, and `git rev-parse HEAD` equals
      `origin/main`.
- [ ] `node test/verify.mjs` → `tree: 728 checks, 273 mutation scenarios, 7
      gates`, and a line beginning `ALL AUTOMATED GATES PASS`.
- [ ] Write the fixture with the one command below, pasted into the
      terminal as a whole. It is shown outside this list, unindented, so
      that copying it copies exactly these bytes.

```
cat > ~/hw-v040-import.json <<'EOF'
{
  "format": "headerwright-profiles",
  "profiles": [
    {
      "domains": [
        "hw.test"
      ],
      "headers": [
        {
          "name": "X-HW-Probe",
          "operation": "set",
          "value": "present"
        }
      ],
      "id": 1,
      "name": "probe"
    },
    {
      "domains": [
        "import.test"
      ],
      "headers": [
        {
          "name": "X-HW-Imported",
          "operation": "set",
          "value": "yes"
        }
      ],
      "id": 2,
      "name": "imported"
    }
  ],
  "version": 1
}
EOF
```

- [ ] `shasum -a 256 ~/hw-v040-import.json` → the fixture's hash above. A
      different hash means the file is not the fixture: do not open Chrome.

## In Chrome, before any row

**PRE-1. Make the profile.** Profile menu → **Add** → **Continue without an
account**, name `hw-v040`. Not Guest. In the new window open `chrome://version`
and record the first line and **Profile Path**. Open `chrome://extensions`,
record what is listed, and remove Google Docs Offline if it is there.

| # | prediction | confidence |
| --- | --- | --- |
| PRE-P1 | `158.0.8127.108` (Official Build) (arm64); a new Profile Path; Google Docs Offline the only extension listed | high; recorded, not counted. A major version other than 158 stops the sitting |

**PRE-2. Load the build.** On `chrome://extensions` switch **Developer mode**
ON, click **Load unpacked**, choose `~/headerwright/extension`. Pin it if
Chrome did not.

| # | prediction | confidence |
| --- | --- | --- |
| PRE-P2 | name `HeaderWright — Modify HTTP Headers`; version `0.3.0`; ID `khjeofpciphjaclledledepfppaiicnf`; no Errors button | high |

**PRE-3. Identity by bytes.** Open the popup, right-click → **Inspect**,
check the title bar ends in `iicnf/popup/popup.html`, and run in its Console:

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
  "popup/popup.js": "2ee32d95a22d48cd689dec34445749e1b4cafd0d20e22d251f34cc28d49ba1d1",
  "manifest.json": "2c1a1d1215ddbeccdbeadbec64bf038f23ef446ecd28f479d06f0ca8f8134ea8",
  "icons/icon16.png": "21d306174ccdc81483a0b0ceefec1a20e9f829a43119b24ed76f054978f6f0c5",
  "icons/icon32.png": "1bd281347760ed4cbd9a79b5938b7fbfc7f43b260427d8043983979d4a82301b",
  "icons/icon48.png": "291b700b61d1f32297f6a309f4c62cd27ba644d3dc8acd30cb980225d9001fa7",
  "icons/icon128.png": "854432c73861dd49b5bb73b5b88fb397122e0465baf670126200dc607c7dbf7f"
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
JSON.stringify([chrome.runtime.id, chrome.runtime.getManifest().version, chrome.runtime.getManifest().minimum_chrome_version, Object.keys(got).length, Object.keys(want).filter(p => got[p] !== want[p])]);
```

| # | prediction | fails on | confidence |
| --- | --- | --- | --- |
| PRE-P3 | `["khjeofpciphjaclledledepfppaiicnf","0.3.0","116",19,[]]` | any build but `b4c95e0`'s, the store's v0.3.0 included (`grants.js`, `popup.js`, `popup.html`, `sw.js` differ) | high |

**If the last element is not `[]`, stop.**

**PRE-4. The starting state.** Same console:

```js
JSON.stringify([Object.keys(await chrome.storage.local.get(null)), (await chrome.permissions.getAll()).origins, (await chrome.declarativeNetRequest.getDynamicRules()).length, document.getElementById("status-line").textContent, document.getElementById("toggle-state").textContent]);
```

| # | prediction | confidence |
| --- | --- | --- |
| PRE-P4 | `[["hw:sync"],[],0,"0 profiles · 0/0 domains granted · paused","Off"]` | high; recorded, not counted |

**Close the popup:** close its DevTools, then click on the page.

## Row A — Save, then Grant, by keyboard (SV4)

**A-1. Fill the form.** Open the popup. **Add profile**. Name `probe`,
domains `hw.test`, one header: side `req`, operation `set`, name
`X-HW-Probe`, value `present`. Right-click → **Inspect**, check the title
bar, and check the form:

```js
JSON.stringify([document.getElementById("f-name").value, document.getElementById("f-domains").value, ...[...document.querySelectorAll("#header-rows .hrow")].map(r => [r.querySelector(".h-name").value, r.querySelector(".h-side").value, r.querySelector(".h-op").value, r.querySelector(".h-value").value])]);
```

It must read `["probe","hw.test",["X-HW-Probe","request","set","present"]]`.
A check on the form, not a prediction. **Close DevTools.** If the popup closes
with it, reopen it, press **Add profile** (the draft is restored), and read
the fields by eye before going on.

**A-2. Save, with no DevTools attached.** Click **Save profile** once, with
the mouse. **Do not click anything else.** Look, and take a screenshot.

| # | prediction | confidence |
| --- | --- | --- |
| A-P1 | **no permission dialog** opens; the popup stays open and shows the list | high |
| A-P2 | the card `probe`, `1 header`, `Off — nothing registered`, then the line `Access needed for hw.test (and its subdomains). Header changes won't apply on that domain until you grant access.`, then a button `Grant access to hw.test`, then a gray `hw.test` chip; the footer `1 profile · 0/1 domain granted · paused` | high |
| A-P3 | the Grant button shows a focus ring | medium; recorded, not counted |

**A-3. Grant, by keyboard.** Press **Enter**. Do not click. **Read the dialog
before clicking anything in it**, take a screenshot.

| # | prediction | confidence |
| --- | --- | --- |
| A-P4 | Chrome's permission dialog opens, reading *"HeaderWright — Modify HTTP Headers" has requested additional permissions. It could: Read and change your data on all hw.test sites and hw.test*, and the popup closes. A dialog reached by Enter shows that the focus was on the Grant button (A-P3's counted form) | high |

Click **Allow**.

**A-4.** Reopen the popup. Look, then switch the master toggle **ON**, and look
again.

| # | prediction | confidence |
| --- | --- | --- |
| A-P5 | before the toggle: the card `Off — nothing registered`, **no access-needed line, no Grant button**, a green `hw.test` chip; footer `1 profile · 1/1 domain granted · paused` | high |
| A-P6 | after the toggle: the Header rules table with one row, `req` · `set` · `X-HW-Probe` · `"present"`; footer `1 profile · 1/1 domain granted · registered 1`; badge `ON` | high |

**A-5.** Right-click → **Inspect**, check the title bar, and run:

```js
JSON.stringify([(await chrome.permissions.getAll()).origins.slice().sort(), (await chrome.declarativeNetRequest.getDynamicRules()).map(r => r.condition.requestDomains), document.querySelectorAll("#profile-list .access-needed, #profile-list button.grant").length, document.getElementById("access-notice").classList.contains("hidden")]);
```

| # | prediction | confidence |
| --- | --- | --- |
| A-P7 | `[["*://*.hw.test/*","*://hw.test/*"],[["hw.test"]],0,true]` | high |

**Close the popup:** close its DevTools, then click on the page.

## Row B — a real Deny (SV5)

**B-1.** Open the popup. On `probe` click **Edit**, change the domains to
`hw.test, other.test`, and click **Save profile**, with no DevTools attached.
Look, and take a screenshot.

| # | prediction | confidence |
| --- | --- | --- |
| B-P1 | **no permission dialog**; the popup shows the list | high |
| B-P2 | the card keeps its Header rules table (the `hw.test` rule), then the line `Access needed for other.test (and its subdomains). Header changes won't apply on that domain until you grant access.`, then `Grant access to other.test`; chips: `hw.test` green, `other.test` gray; footer `1 profile · 1/2 domains granted · registered 1` | high |

**B-2.** Click **Grant access to other.test** with the mouse. **Read the
dialog before clicking**, take a screenshot.

| # | prediction | confidence |
| --- | --- | --- |
| B-P3 | the dialog reads *… Read and change your data on all other.test sites and other.test*; the popup closes | high |

Click **Deny**.

**B-3.** Reopen the popup. Look. Then right-click → **Inspect**, check the
title bar, and run:

```js
JSON.stringify([document.querySelector("#profile-list .access-needed")?.textContent ?? null, document.querySelector("#profile-list button.grant")?.textContent ?? null, document.getElementById("access-notice").classList.contains("hidden"), document.getElementById("access-notice").textContent, (await chrome.permissions.getAll()).origins.slice().sort()]);
```

| # | prediction | confidence |
| --- | --- | --- |
| B-P4 | by eye: as B-P2, and no error or notice anywhere | high |
| B-P5 | `["Access needed for other.test (and its subdomains). Header changes won't apply on that domain until you grant access.","Grant access to other.test",true,"",["*://*.hw.test/*","*://hw.test/*"]]` | high |

**Close the popup:** close its DevTools, then click on the page.

## Row C — Import (SV6)

**C-1.** Open the popup. Click **Import**, choose `~/hw-v040-import.json`.
Read the confirmation, take a screenshot, then click **Replace**. Do not
attach DevTools first.

| # | prediction | confidence |
| --- | --- | --- |
| C-P1 | the confirmation reads `Replace your 1 profile with 2 profiles from "hw-v040-import.json"?`, with **Cancel** and **Replace** | high; recorded, not counted |
| C-P2 | after Replace: **no permission dialog**; the popup shows the list | high |
| C-P3 | two cards: `probe` with its Header rules table (`req` · `set` · `X-HW-Probe` · `"present"`), a green `hw.test` chip and no access-needed line; `imported` with `No rule registered for this profile`, the line `Access needed for import.test (and its subdomains). Header changes won't apply on that domain until you grant access.`, the button `Grant access to import.test` and a gray `import.test` chip | high; recorded, not counted |

**C-2.** Right-click → **Inspect**, check the title bar, and run:

```js
JSON.stringify([[...document.querySelectorAll("#profile-list .profile")].map(c => [c.querySelector(".name")?.textContent ?? null, c.querySelector(".access-needed")?.textContent ?? null, c.querySelector("button.grant")?.textContent ?? null]), (await chrome.permissions.getAll()).origins.slice().sort(), document.getElementById("access-notice").classList.contains("hidden")]);
```

| # | prediction | confidence |
| --- | --- | --- |
| C-P4 | `[[["probe",null,null],["imported","Access needed for import.test (and its subdomains). Header changes won't apply on that domain until you grant access.","Grant access to import.test"]],["*://*.hw.test/*","*://hw.test/*"],true]`: no grant was asked for or added by the import | high |

**Close the popup:** close its DevTools, then click on the page.

## Row D — the stale-scope revoke (SV7)

**D-1.** Open a new tab in `hw-v040` at
`chrome-extension://khjeofpciphjaclledledepfppaiicnf/popup/popup.html`. Open
DevTools there (**⌘ Option I**) → **Console**, and run:

```js
await chrome.permissions.request({ origins: ["*://stale.test/*", "*://*.stale.test/*"] });
```

**Read the dialog before clicking**, take a screenshot.

| # | prediction | confidence |
| --- | --- | --- |
| D-P1 | the dialog reads *… Read and change your data on all stale.test sites and stale.test*. If the console instead reports that the request needs a user gesture, D is NOT RUN and the error is recorded verbatim | medium |

Click **Allow**. The console prints `true`. Wait two seconds, then run in the
same console:

```js
JSON.stringify((await chrome.permissions.getAll()).origins.slice().sort());
```

| # | prediction | confidence |
| --- | --- | --- |
| D-P2 | `["*://*.hw.test/*","*://hw.test/*"]`: the `stale.test` grant is already gone | high |

**D-2.** Open `chrome://extensions` → the HeaderWright card → **service
worker**, and read its Console.

| # | prediction | confidence |
| --- | --- | --- |
| D-P3 | a line `HeaderWright: revoking 2 host grant(s) no profile references — ` followed by the two `stale.test` origins, in either order, and no `could not remove` line | high |

Close that DevTools window and the tab.

## Row E — close-out (SV8)

**E-1.** Open the popup. **Delete** `imported`, confirm; **Delete** `probe`,
confirm. Look.

| # | prediction | confidence |
| --- | --- | --- |
| E-P1 | no cards, *No profiles yet. Add one to start setting headers on a site.*, and no notice | high |

**E-2.** Right-click → **Inspect**, check the title bar, and run:

```js
JSON.stringify([(await chrome.permissions.getAll()).origins, await chrome.declarativeNetRequest.getDynamicRules(), document.getElementById("access-notice").classList.contains("hidden")]);
```

| # | prediction | confidence |
| --- | --- | --- |
| E-P2 | `[[],[],true]`: Delete removed the `hw.test` grant, and no removal failed | high |

Leave the profile; SV1 deletes it after the evidence is pushed. Delete
`~/hw-v040-import.json` then too.

## What moves in `LEDGER.md`

**AR-04 and AR-13a → `verified`** (both `open` at `b4c95e0`: the code commits left the ledger rows alone) if these hold:
PRE-P2, PRE-P3, A-P1, A-P2, A-P4, A-P5, A-P6, A-P7, B-P1, B-P2, B-P3, B-P5,
C-P2, C-P4, D-P2, E-P2. AR-13a's failure paths stay container evidence (C7,
C8), and the row says so. D-P1 NOT RUN leaves D-P2 and D-P3 NOT RUN; the
stale-scope case is then container-free and open, recorded, and does not
block the rows.

The recorded predictions (PRE-P1, PRE-P4, A-P3, B-P4, C-P1, C-P3, D-P3,
E-P1) are not counted: a miss among them is a finding about the prediction,
the popup or Chrome 158.

Nothing is tagged or packaged here. The release commit (version 0.4.0, the
tag, the package, DR-07's text) follows the evidence commit.

## Outcomes

*Recorded here during the sitting, one entry per prediction id. Nothing above
this heading is edited after commit.*

Recorded 2026-12-12 15:30 CT to 2026-12-14 09:15 CT (2026-12-12 21:30 UTC to
2026-12-14 15:15 UTC), with two breaks: 16:19–17:17 CT on 2026-12-12 between
PRE-4 and A-1, and 18:01 CT 2026-12-12 to 09:06 CT 2026-12-14 (00:01 UTC
2026-12-13 to 15:06 UTC 2026-12-14) between Row C and Row D. Sections above
are unedited from `90b20b5`. The full observations are in `test/EVIDENCE.md`,
*The v0.4.0 sitting — the Grant control on Chrome 158*.

**No counted prediction was wrong.** All sixteen held: PRE-P2, PRE-P3, A-P1,
A-P2, A-P4, A-P5, A-P6, A-P7, B-P1, B-P2, B-P3, B-P5, C-P2, C-P4, D-P2,
E-P2. A-P4 held on a redo (below). B-P4 and B-P5 were read against
`deny.test`, not `other.test` (below). Of the recorded ones, A-P3 was not
seen and the rest held.

**Clock times are the send times of the operator's messages**, to the
minute. Every result arrived as a screenshot unless a line says otherwise.

### Breaks

- The operator said at the start that breaks would be taken, and that
  Chrome would not be closed and the Mac not rebooted. J10's terms (GATE-0e)
  were applied on that statement: no checks after a break. Confirmed
  after the long break at 09:06 CT 2026-12-14: Chrome had stayed open and
  the Mac had not been rebooted.

### Before Chrome

- 15:30: `HEAD` = `origin/main` = `90b20b500b173bed6db1d3cb6456632e3ed62145`.
- 15:33: verify passed: 728 checks, 273 mutation scenarios, 7 gates.
- 15:37: the fixture `~/hw-v040-import.json` written, sha256 `3b17cf38…`, OK.

### PRE

- PRE-1, 15:59: Chrome `158.0.8127.108`; Profile Path `…/Chrome/Profile 27`.
- **PRE-P1 CORRECT** (16:12), recorded: only Google Docs Offline, enabled.
  It was then removed and the list was empty.
- **PRE-P2 CORRECT** (16:14): `HeaderWright — Modify HTTP Headers`, `0.3.0`,
  `khjeofpciphjaclledledepfppaiicnf`, no Errors button. The icon carries
  Chrome's red unpacked mark; noted.
- **PRE-P3 CORRECT** (16:18): `["khjeofpciphjaclledledepfppaiicnf","0.3.0","116",19,[]]`.
- **PRE-P4 CORRECT** (16:19), recorded: `[["hw:sync"],[],0,"0 profiles · 0/0 domains granted · paused","Off"]`.

### Row A

- A-1 (17:20): the form check read `["probe","hw.test",["X-HW-Probe","request","set","present"]]`.
  DevTools closed at 17:21; the popup stayed open with the form intact.
- **A-P1 CORRECT** (17:21).
- **A-P2 CORRECT** (17:21): every element, in order, the line word for word.
- **A-P3 NOT SEEN**, recorded: no focus ring visible in A-2's screenshot.
- **A-P4: departure, then CORRECT on a redo.** At 17:24 Enter did nothing:
  the operator had moved to another window to report A-2, so the key never
  reached the popup. Redo at 17:25, a step the runbook does not have:
  **Edit** on `probe`, no change, **Save profile**, then Enter at once with
  no other window touched. The dialog read *"HeaderWright — Modify HTTP
  Headers" has requested additional permissions. It could: Read and change
  your data on all hw.test sites and hw.test*, and the popup closed. A
  dialog reached by Enter puts the focus on the Grant button after Save
  (A-P3's counted form). Allowed at 17:26.
- **A-P5 CORRECT** (17:26).
- **A-P6 CORRECT** (17:27).
- **A-P7 CORRECT** (17:28): `[["*://*.hw.test/*","*://hw.test/*"],[["hw.test"]],0,true]`.

### Row B

- **B-P1 CORRECT** (17:31).
- **B-P2 CORRECT** (17:31). The Grant button showed a focus ring; noted.
- **B-P3 CORRECT** (17:32): the dialog named `other.test`.
- **Departure: Allow was clicked, not Deny** (17:32): `other.test` granted,
  `2/2 domains granted`. B-P4 and B-P5 could not run as written.
- **Recovery, approved 17:42:** from the popup's console,
  `chrome.permissions.remove` for the two `other.test` origins returned
  `true`, and the grants read `["*://*.hw.test/*","*://hw.test/*"]`. The
  card was back in B-P2's state at 17:43.
- **The silent re-grant** (17:44): **Grant access to other.test** opened no
  dialog, and `other.test` was granted again. Chrome keeps an origin the
  user approved in its granted set after `permissions.remove()`
  (FINDING-056). Row B could not produce a Deny for `other.test` in this
  profile.
- **Ruled 17:45 by the operator:** run Row B's Deny on a domain never
  approved, `deny.test`, and look into the silent re-grant. At 17:48,
  `probe` edited to `hw.test, deny.test` and saved: no dialog, the
  `deny.test` line and button, chips `deny.test` gray and `hw.test` green,
  `1/2 domains granted · registered 1`. At 17:49 the dialog named
  `deny.test`, and **Deny** was clicked.
- **B-P4 CORRECT** (17:49), recorded, against `deny.test`.
- **B-P5 CORRECT** (17:51), against `deny.test`: `["Access needed for deny.test (and its subdomains). Header changes won't apply on that domain until you grant access.","Grant access to deny.test",true,"",["*://*.hw.test/*","*://hw.test/*"]]`.
  Only the domain differs from the frozen prediction.

### Not in the runbook: Site access (17:52)

`chrome://extensions` → HeaderWright → Details → Site access listed
`*://*.hw.test/*` and `*://*.other.test/*`, each with a toggle drawn alike;
`deny.test` was not listed. Recorded, not counted.

### Row C

- **C-P1 CORRECT** (17:54), recorded. Shown inline in the popup.
- **C-P2 CORRECT** (17:54).
- **C-P3 CORRECT** (17:54), recorded. Not predicted: the footer amber,
  `2 profiles · 1/2 domains granted · registered 1 · 1 not registered`, and
  the badge an amber `!`.
- **C-P4 CORRECT** (17:55).

### Row D

- 09:06 CT 2026-12-14: resumed. A Chrome update was waiting (*Finish
  update*) and was not applied before Row E ended.
- **D-P1 CORRECT** (09:07): the console request opened the dialog; no
  user-gesture error.
- **D-P2 CORRECT** (09:09): the request returned `true`; the grants read
  `["*://*.hw.test/*","*://hw.test/*"]`.
- **D-P3 CORRECT** (09:11), recorded: the worker's console showed
  `HeaderWright: revoking 2 host grant(s) no profile references — *://*.stale.test/*, *://stale.test/*`
  at `sw.js:428`, and no `could not remove` line. The same line had already
  shown in the popup tab's console at 09:09.

### Row E

- **E-P1 CORRECT** (09:14), recorded.
- **E-P2 CORRECT** (09:15): `[[],[],true]`.

### Leftover state

The `hw-v040` profile and `~/hw-v040-import.json` stay until this commit is
pushed (SV1). The profile's granted set still holds at least `hw.test` and
`other.test` (FINDING-056).
