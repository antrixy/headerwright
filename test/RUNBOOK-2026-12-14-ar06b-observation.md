# Runbook — AR-06b: what Chrome does with a Grant for a public suffix (2026-12-14)

Frozen on commit before Chrome opens. Rulings AB1 to AB6 confirmed by Ash on 2026-12-14 (21:42 CT). Outcomes are appended below; nothing above is edited after freezing.

## Why this sitting exists

AR-06 (reproduced): the domain validator accepts `com` and `co.uk`. Since
v0.4.0 such a profile's card shows **Grant access to com**. AR-06b (high,
source only): Chromium treats `*://*.com/*` as effectively all-host, but no
one has observed what `chrome.permissions.request()` does with it through
HeaderWright's optional permission (`optional_host_permissions: ["*://*/*"]`).
v0.4.1's PSL policy (reject, never offer Grant, or warn only) depends on the
answer, so the answer comes first. This sitting changes no code.

## What the predictions rest on

Chromium's permission messages warn "all websites" for a host pattern whose
host is itself a registry-controlled suffix: `ShouldWarnAllHosts`, which
checks whether the host has a registrable domain. This is from source
reading, not observed. Nothing in Chromium is known to refuse such a request
when the manifest's optional pattern (`*://*/*`) covers it. So the expected
result is the worst one: the prompt reads as all sites, and Allow grants
exactly what was asked.

## Rulings (confirmed 2026-12-14)

- **AB1. Profile.** A new Chrome profile, `hw-ar06b`, signed out, no other
  extension. Deleted after the evidence is pushed.
- **AB2. Build.** `main` at the freezing commit, loaded unpacked from
  `~/headerwright/extension`; manifest `0.4.0`; identity by bytes as in
  v0.4.0's PRE-3. The store's v0.4.0 is not needed: the code is the same.
- **AB3. Path.** Through HeaderWright's own Grant button, as a user would
  reach it, not a console request. The console is only for reading state.
- **AB4. Allow, then delete.** Row A and Row B click **Allow**, because the
  question includes what Chrome grants, not only what it says. The grant is
  in a throwaway profile, the master toggle stays Off (no rule is ever
  registered), and Row C deletes both profiles. The profile itself goes
  after the evidence is pushed (AB1).
- **AB5. Hosts.** `com` and `co.uk`: one bare TLD, one multi-label ICANN
  suffix. Never approved in this profile, so the dialog is not suppressed
  by Chrome's approval cache (sitting C, FINDING-024).
- **AB6. Breaks.** As in the v0.4.0 sitting: no checks after a break if
  Chrome stays open and the Mac is not rebooted.

## Counted predictions

Nine: PRE-P2, PRE-P3, A-P1, A-P2, A-P3, B-P1, B-P2, B-P3, C-P1. Every
other line is recorded, not counted.

## Before Chrome

- `git -C ~/headerwright rev-parse HEAD origin/main`: both the freezing
  commit.
- `node test/verify.mjs`: green (728 checks, 273 mutation scenarios,
  7 gates).

## PRE

- **PRE-1.** `chrome://version` in `hw-ar06b`: record version and Profile Path.
- **PRE-2.** `chrome://extensions`: Developer mode on, nothing else
  installed (remove Google Docs Offline if present), Load unpacked.
  - **PRE-P2** (counted): `HeaderWright — Modify HTTP Headers`, `0.4.0`,
    no Errors button.
- **PRE-3.** Popup → right-click → **Inspect**; check the title bar ends in
  `iicnf/popup/popup.html`; then in its Console:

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
  "manifest.json": "6f93b18e54372c930c5ade69cdd6c090652a86316bc9d07e199f7464d09ad82d",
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

  - **PRE-P3** (counted): `["khjeofpciphjaclledledepfppaiicnf","0.4.0","116",19,[]]`.
    The ID is the unpacked ID for `~/headerwright/extension`. **If the last
    element is not `[]`, stop.**
- **PRE-4.** Same console:
  `JSON.stringify([Object.keys(await chrome.storage.local.get(null)), (await chrome.permissions.getAll()).origins, (await chrome.declarativeNetRequest.getDynamicRules()).length]);`
  - **PRE-P4** (recorded): `[["hw:sync"],[],0]`.

## Row A — `com`

- **A-1.** Add profile `suffix-com`, domain `com`, one header
  `req set X-HW-Probe present`. Save.
  - **A-P1** (counted): saved with no dialog (AR-06 still holds in
    v0.4.0); the card shows *Access needed for com (and its subdomains).
    Header changes won't apply on that domain until you grant access.* and
    **Grant access to com**.
- **A-2.** Click **Grant access to com**. Read the dialog before clicking.
  - **A-P2** (counted, medium confidence): the dialog's permission line
    reads **"Read and change all your data on all websites"**, not
    "…on all com sites and com".
- **A-3.** Click **Allow**. Reopen the popup, Inspect, console:
  `JSON.stringify((await chrome.permissions.getAll()).origins.slice().sort())`
  - **A-P3** (counted, medium confidence): `["*://*.com/*","*://com/*"]`:
    granted exactly as asked, not widened to `*://*/*` and not refused.
  - **A-P4** (recorded): the card shows a green `com` chip and no
    access-needed line; the footer reads `1/1 domain granted · paused`.
  - **A-P5** (recorded, not counted): `chrome://extensions` → Details →
    Site access: what it lists.

## Row B — `co.uk`

- **B-1.** Add profile `suffix-couk`, domain `co.uk`, the same header. Save.
  - **B-P1** (counted): as A-P1, with `co.uk`.
- **B-2.** Grant; read the dialog.
  - **B-P2** (counted, medium confidence): as A-P2: "all your data on all
    websites".
- **B-3.** Allow; console as A-3.
  - **B-P3** (counted, medium confidence): `["*://*.co.uk/*","*://*.com/*","*://co.uk/*","*://com/*"]`.

## Row C — cleanup

- **C-1.** Delete both profiles; console:
  `JSON.stringify([(await chrome.permissions.getAll()).origins, await chrome.declarativeNetRequest.getDynamicRules()])`
  - **C-P1** (counted): `[[],[]]`.

## What a wrong prediction would mean

- **A-P2 or B-P2 wrong, in the narrow direction** ("all com sites"):
  Chrome does not flag the breadth itself, so HeaderWright must.
- **A-P3 or B-P3 wrong, refused** (an error, or `false`): Chrome guards
  this on its own; v0.4.1 still has to explain the refusal on the card.
- **A-P3 or B-P3 wrong, widened** (`*://*/*`): record exactly; it changes
  what AR-13b's sweep sees.

Either way, the outcome goes to AR-06b's row, and the PSL policy ruling for
v0.4.1 is taken after it.

## Outcomes


Recorded 2026-12-15 11:10–11:45 CT (17:10–17:45 UTC), no breaks. Sections
above are unedited from `820592c`. The observations are in `test/EVIDENCE.md`,
*AR-06b — a Grant for a public suffix on Chrome 158*.

**No counted prediction was wrong.** All nine held: PRE-P2, PRE-P3, A-P1,
A-P2, A-P3, B-P1, B-P2, B-P3, C-P1. Clock times are the send times of the
operator's messages, to the minute.

### Before Chrome

- 11:11: `HEAD` = `origin/main` = `820592ce49b48a63334744f7d3fa120c3bc19e09`;
  clean. The first verify run was stopped with Ctrl+C before it printed.
- 11:17: verify, rerun to the end: 728 checks, 273 mutation scenarios,
  7 gates, green.

### PRE

- PRE-1 (11:19): Chrome `158.0.8127.108` (Official Build, arm64), macOS
  27.0.1 (26A434), Profile Path `…/Chrome/Profile 28`.
- **PRE-P2 CORRECT** (11:20). Google Docs Offline was present and removed
  before Load unpacked; HeaderWright the only extension. Badge `OFF`.
- **PRE-P3 CORRECT** (11:22): `["khjeofpciphjaclledledepfppaiicnf","0.4.0","116",19,[]]`.
- **PRE-P4 CORRECT** (11:23), recorded: `[["hw:sync"],[],0]`.

### Row A

- **A-P1 CORRECT** (11:27): no dialog on Save; the card read *Access needed
  for com (and its subdomains). Header changes won't apply on that domain
  until you grant access.* with **Grant access to com**; a gray `com` chip;
  `1 profile · 0/1 domain granted · paused`.
- **A-P2 CORRECT** (11:28): *"HeaderWright — Modify HTTP Headers" has
  requested additional permissions. It could: Read and change all your data
  on all websites*.
- **A-P4 CORRECT** (11:30), recorded: a green `com` chip, no access line,
  `1 profile · 1/1 domain granted · paused`.
- **A-P3 CORRECT** (11:36): `["*://*.com/*","*://com/*"]`.
- **A-P5** (11:37), recorded: Site access read *Allow this extension to read
  and change all your data on websites you visit:* **On all sites**.

### Row B

- **B-P1 CORRECT** (11:40): no dialog; *Access needed for co.uk (and its
  subdomains)…*, **Grant access to co.uk**; `2 profiles · 1/2 domains
  granted · paused`.
- **B-P2 CORRECT** (11:41): a dialog, *Read and change all your data on all
  websites*, although Site access already read On all sites.
- **B-P3 CORRECT** (11:42): `["*://*.co.uk/*","*://*.com/*","*://co.uk/*","*://com/*"]`.

### Row C

- **C-P1 CORRECT** (11:43): `[[],[]]`. The empty popup was not in the
  screenshot; the empty grants show both deletes.

### Not in the runbook (11:45)

After C-1, Site access still read **On all sites** (FINDING-056: the
extension's removal leaves the origins in Chrome's granted set). A later
Grant for `com` in this profile was not tried.

### Leftover state

The `hw-ar06b` profile stays until this commit is pushed (AB1). Its granted
set holds the two suffix grants.
