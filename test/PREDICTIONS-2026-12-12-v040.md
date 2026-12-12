# PREDICTIONS — v0.4.0 code: the Grant control (AR-04) and AR-13a — 2026-12-12

> **FROZEN ON COMMIT.** Written against `933389c` before any line of the
> change exists, test or product. Nothing below may be edited after the code
> runs. Outcomes are recorded in the Outcomes section at the end, keyed by
> prediction id, and a wrong prediction keeps its original wording.
>
> Rulings: V4-1 to V4-9, ruled by Ash on 2026-12-12 with amendments to V4-2,
> V4-3, V4-4 and V4-5, and the two choices the amendments left open ruled
> "Yes" at 11:20 CT; recorded in `LEDGER.md` at `933389c`, "Decision record —
> v0.4.0, 2026-12-12". §1 restates them with the copy they fix. The points
> this file fixes beyond the rulings' words are listed at the end of §1; Ash
> approved them at 12:21 CT, before the freeze. No version bump, no tag, no package, no
> store upload, no listing edit and no browser sitting in this session. Not in
> scope: AR-13b's ownership problem (only noted), AR-14, AR-15, FEAT-1, DR-07's
> dashboard edit (made at submission, V4-8).

## 0. Baseline, measured at `933389c` before this file was written

**Tree.** `main` is `933389c`. `extension/` is unchanged since tag `v0.3.0`
(`721e4e7`); the commits after it touch `LEDGER.md`, `SCOPE.md`,
`FINDINGS.md` and `test/` only.

**Gates.** `node test/verify.mjs` at `933389c`: all 7 gates pass,
`tree: 700 checks, 270 mutation scenarios, 7 gates`; `selftest: 700/700
checks passed`; the syntax gate over 26 files.

**Where the popup asks for access today** (`extension/popup/popup.js` at
`933389c`):

- `reconcileGrants()` (`popup.js:293–342`) revokes, then calls
  `chrome.permissions.request()` for every domain the change added and Chrome
  does not hold (`popup.js:334`). It is reached from Delete (`popup.js:914`),
  Save (`popup.js:1342`) and Import (`popup.js:1482`), each through
  `runThenAlways(renderList, …)`. Delete never adds a domain, so only Save and
  Import can prompt.
- The gray chip of an ungranted domain is a `<button>` whose click calls
  `chrome.permissions.request()` for that one domain as the first await inside
  `runMutation` (`popup.js:831–841`). Its scope is said only in the `title`
  (hover) text.
- `chrome.permissions.remove()` is called at `popup.js:322` (in
  `reconcileGrants()`) and `background/sw.js:431` (in
  `reconcileHostGrants()`); both discard the result (AR-13a).
- The worker runs `reconcileHostGrants()` at install and at browser start only
  (`sw.js:441–446`); `permissions.onAdded` and `onRemoved` run `syncRules`
  (`sw.js:465–466`).
- `buildRules()` builds each profile's rule from its GRANTED domains
  (`grantedDomainsFor()`, `sw.js:63–74`), so a partly granted profile
  registers for those (the reason for the amendment to V4-4).

**Measured in a browser.** Chrome for Testing `158.0.8127.107` (headless,
Linux), the tree's `extension/` loaded unpacked. "The stand-in" is the same
copy with `host_permissions` `*://*.hw.test/*` and `*://hw.test/*` added to its
manifest, so `hw.test` is held without a dialog; nothing else differs. The
popup page runs as a tab; `chrome.permissions.request` and `remove` are
replaced from its console where a line says so, because a headless browser
cannot answer the permission dialog. The probes are container scratch, not
committed; their outputs are quoted.

| # | case | observed at `933389c` |
| --- | --- | --- |
| B1 | Save a profile on `hw.test, other.test`, `request` replaced by a recorder resolving `false` | `request()` called once, with `["*://*.hw.test/*","*://*.other.test/*","*://hw.test/*","*://other.test/*"]` |
| B2 | the card after B1, toggle ON | `No rule registered for this profile`; both chips are buttons; no table; footer `1 profile · 0/2 domains granted · registered 0 · 1 not registered`, hover text `Not registered: profile 1` |
| B3 | B1 in the stand-in | `request()` called once, with `["*://*.other.test/*","*://other.test/*"]` |
| B4 | the card after B3, toggle ON | the Header rules table, one row (`req` `set` `X-HW-Probe` `"present"`); chip `hw.test` a span (granted), chip `other.test` a button; no line saying `other.test` lacks access; footer `1 profile · 1/2 domains granted · registered 1` |
| B5 | Delete that profile in the stand-in, `remove` replaced by a recorder resolving `false` | `remove()` called with `["*://hw.test/*","*://*.hw.test/*"]`; the profile is gone; no notice anywhere |
| B6 | Delete a profile on `hw.test` in the stand-in, `remove` NOT replaced | Chrome rejects: `You cannot remove required permissions.`; it surfaces only as an uncaught page error; no notice; the profile is gone, footer `0 profiles · 0/0 domains granted · paused` |
| B7 | the worker's startup sweep in the stand-in, no profile stored | it logs `HeaderWright: revoking 2 host grant(s) no profile references — *://*.hw.test/*, *://hw.test/*`, then, from its `catch`, `HeaderWright: grant reconciliation failed — Error: You cannot remove required permissions.`; a `remove()` resolving `false` would log nothing (source, `sw.js:431`) |

B6 is a natural failing `remove()`: Chrome refuses to remove a permission the
manifest requires. The stand-in therefore gives the container a real
rejection, used again in §3.

## 1. The rulings, and the copy they fix

```text
V4-1  Save and Import never call permissions.request(); reconcileGrants()
      keeps its revoke on Save, Import and Delete
V4-2  a Grant button on each card with an ungranted domain, requesting all
      of that profile's ungranted domains in one dialog; the chips stay as a
      per-domain fallback; the scope is visible text the button points to
      with aria-describedby, not hover text
V4-3  the button's first await is the request; its origins are fixed when
      the card renders; the worker also runs reconcileHostGrants() on
      permissions.onAdded (the stale-scope case)
V4-4  the access-needed line is added, never substituted: the Header rules
      table, "Off" and sync-failure states stay; after a successful Save of a
      profile that needs access, focus moves to its Grant button
V4-5  request() resolving false: no message, the access-needed state stays;
      a rejected request(): an error, shown as one
V4-6  popup: remove() false or throwing: an inline notice naming the
      origins and pointing to chrome://extensions, and a log line; access is
      not reported as revoked
V4-7  worker: the same, logged with console.error naming the origins
V4-8  README's Permissions section: Save, then Grant; DR-07 for the store
      Description, at submission
V4-9  v0.4.0, one feature plus AR-13a; predictions before code; the
      sitting on Chrome 158; submit after the pending listing review clears
```

**The copy, word for word.** Domains are listed in the profile's own order,
ungranted ones only, each once.

| ungranted domains | access-needed line |
| --- | --- |
| 1 | `Access needed for hw.test (and its subdomains). Header changes won't apply on that domain until you grant access.` |
| 2 | `Access needed for hw.test and api.example.com (and their subdomains). Header changes won't apply on those domains until you grant access.` |
| 3 | `Access needed for a.test, b.test and c.test (and their subdomains). Header changes won't apply on those domains until you grant access.` |
| 4 or more | `Access needed for 4 domains (and their subdomains): a.test, b.test, c.test, d.test. Header changes won't apply on those domains until you grant access.` |

| | text |
| --- | --- |
| Grant button, 1 domain | `Grant access to hw.test` |
| Grant button, more | `Grant access to 2 domains` (the count) |
| a rejected `request()` | `Could not request access: <the error's message>` |
| a failed `remove()`, popup | `Could not remove access to <origins, comma-separated>. Remove it in chrome://extensions → HeaderWright → Details → Site access.` |
| a failed `remove()`, worker log | `HeaderWright: could not remove host grant(s) <origins, comma-separated> — <the error's message, or "remove() returned false">` |

**Points this file fixes beyond the rulings' words**, put to Ash before the
freeze and approved "Yes" at 12:21 CT:

1. The singular, three-domain and four-or-more forms of the access-needed
   line above. The rulings fixed the two-domain form and "for N domains"
   with a visible list; above three, the list is inline in the same line.
2. The Grant button's two labels, as above.
3. Both error texts and the log line, as above. Both popup errors appear in
   one new element, `#access-notice`, `role="alert"`, in the list view and
   outside `#profile-list` (so a render does not erase it). It is cleared
   when the next popup mutation starts.
4. The chip keeps its click, and from v0.4.0 it follows V4-5 too: a decline
   is silent, a rejection shows the same notice.
5. The new helpers live in `lib/grants.js`, so they are tested as functions:
   `ungrantedDomains`, `accessNeededText`, `grantButtonLabel`,
   `requestAccess`, `removeOrigins`, `removalFailureText`. No new module, so
   the syntax gate stays at 26 files and S-4's 14 code files stay 14.
6. `requestAccess(request, origins)` calls `request()` as its first
   statement, before any `await`, and the popup's two click paths call
   `requestAccess` as the first await inside `runMutation`.

## 2. The change, as five commits

Each commit adds its checks first and runs `node test/selftest.mjs` against
the unchanged product: that red run's failure count is predicted below, and
recorded under the prediction. Then the product change, and the suite must
read all-pass. New lib symbols come in through the suite's namespace import,
so a missing function fails its checks instead of crashing the run (the s2
rule, `selftest.mjs:80`). Each commit ends with `node test/verify.mjs` all
green.

### Commit 1 — V4-1: Save and Import stop asking

`reconcileGrants()` keeps its revoke and loses its request: a domain the
change added and Chrome does not hold is left ungranted. Its comment block is
rewritten to say why.

| # | check (source scan, comments stripped) | red |
| --- | --- | --- |
| P1.1 | `reconcileGrants()`'s body contains no `permissions.request(` | fails |
| P1.2 | `reconcileGrants()`'s body still removes: it contains `permissions.remove(` or `removeOrigins(` | passes |

**P1-red: 1 of 2 fails.** After: 702/702.

### Commit 2 — V4-2 to V4-5: the Grant button and the access-needed line

`lib/grants.js` gains `ungrantedDomains`, `accessNeededText`,
`grantButtonLabel` and `requestAccess`. The card gains, when
`ungrantedDomains` is not empty, a `.access-needed` line with an `id` unique to
the card, and a Grant button whose `aria-describedby` names that `id`; both are
added after the readback, which is unchanged. The button's origins are
`originsFor(ungranted)`, computed at render and kept on the button. The chip's
click goes through `requestAccess` too. `popup.html` gains `#access-notice`.
After a successful Save of a profile with an ungranted domain, focus moves to
that card's Grant button.

| # | check | red |
| --- | --- | --- |
| P2.1–P2.4 | `accessNeededText` for 1, 2, 3 and 4 domains returns §1's four lines exactly | 4 fail |
| P2.5–P2.6 | `grantButtonLabel(["hw.test"])` is `Grant access to hw.test`; for three domains, `Grant access to 3 domains` | 2 fail |
| P2.7 | `ungrantedDomains` keeps the profile's order and drops granted domains: `["b.test","a.test","c.test"]` with only `a.test` granted gives `["b.test","c.test"]` | fails |
| P2.8 | a domain missing from the grant map counts as ungranted (the chip's own default, `popup.js:776–779`) | fails |
| P2.9–P2.11 | `requestAccess`: a request resolving `true` gives `"granted"`; `false` gives `"declined"`; a rejection gives `{ error }` holding that error | 3 fail |
| P2.12 | `requestAccess` has called `request` by the time it returns its promise, before any microtask runs | fails |
| P2.13 | `popup.js` has exactly two sites matching `runMutation(async () => {` followed, comments and whitespace aside, by `const <name> = await requestAccess(` | fails |
| P2.14 | `popup.js` sets `aria-describedby` on an element it creates | fails |
| P2.15 | `popup.html` has an element `id="access-notice"` with `role="alert"` | fails |

**P2-red: 15 of 15 fail.** After: 717/717.

`mutate-scans.py` gains two rows for P2.13: an `await` placed before
`requestAccess` in one site (expect 1 failure), and a comment quoting the
pattern with the code unchanged (expect 0). **Mutation scenarios 270 → 272.**

### Commit 3 — V4-3: the worker sweeps on every grant

`sw.js` adds `chrome.permissions.onAdded.addListener(reconcileHostGrants)`
beside the existing listeners. `syncRules` stays on `onAdded`; a sweep that
revokes fires `onRemoved`, which syncs again.

| # | check | red |
| --- | --- | --- |
| P3.1 | `sw.js` (comments stripped) registers `reconcileHostGrants` on `chrome.permissions.onAdded` | fails |
| P3.2 | `staleManagedOrigins` reports a managed origin pair no profile references as stale, the stale-scope case's input | passes |

**P3-red: 1 of 2 fails.** After: 719/719.

### Commit 4 — V4-6, V4-7: AR-13a

`lib/grants.js` gains `removeOrigins(remove, origins)` and
`removalFailureText(origins)`. Both call sites use `removeOrigins`. The popup
shows `removalFailureText` in `#access-notice` and logs it with
`console.error`; the worker logs §1's line with `console.error`.

| # | check | red |
| --- | --- | --- |
| P4.1 | `removeOrigins` with a `remove` resolving `true` gives `{ ok: true }` | fails |
| P4.2 | resolving `false` gives `ok: false`, the origins, and an error whose message is `remove() returned false` | fails |
| P4.3 | rejecting gives `ok: false`, the origins, and that rejection as the error | fails |
| P4.4 | an empty origins list gives `{ ok: true }` and never calls `remove` | fails |
| P4.5 | `removalFailureText(["*://hw.test/*","*://*.hw.test/*"])` is §1's popup text with those two origins | fails |
| P4.6 | `popup.js` (comments stripped) contains no `chrome.permissions.remove(` | fails |
| P4.7 | `sw.js` (comments stripped) contains no `chrome.permissions.remove(` | fails |

**P4-red: 7 of 7 fail.** After: 726/726.

`mutate-scans.py` gains one row: a comment in `popup.js` quoting
`chrome.permissions.remove(` with the code unchanged (expect 0). **Mutation
scenarios 272 → 273.**

### Commit 5 — V4-8: README

README's Permissions section's first paragraph says that Save stores a
profile without asking, and that the card's Grant button asks for the
domains it names. The paragraphs about the prompt's wording and the
suppressed dialog stay, re-pointed at the Grant button.

| # | check | red |
| --- | --- | --- |
| P5.1 | README's Permissions section no longer contains "the browser prompts for permission on that domain" (whitespace normalised) | fails |
| P5.2 | that section contains both `Save` and `Grant` | fails |

**P5-red: 2 of 2 fail.** After: 728/728.

### The tree after commit 5

| | before | after |
| --- | ---: | ---: |
| selftest checks | 700 | **728** |
| mutation scenarios | 270 | **273** |
| syntax gate | 26 files | 26 files |
| gates | 7 | 7 |

**P-tree:** `node test/verify.mjs` reads `tree: 728 checks, 273 mutation
scenarios, 7 gates` and `ALL AUTOMATED GATES PASS`. No existing check
changes meaning; if one has to be edited, it is listed in the outcome with
its old and new wording.

## 3. What the container will show after commit 5

Same browser and stand-in as §0, `extension/` at commit 5.

| # | case | predicted |
| --- | --- | --- |
| C1 | B1 again: Save on `hw.test, other.test`, `request` recorded | **no** `request()` call; the editor closes and the card shows |
| C2 | the card after C1 | the access-needed line for two domains (§1's two-domain text with `hw.test and other.test`); a button `Grant access to 2 domains` whose `aria-describedby` is that line's `id`; both chips still buttons; the readback note `No rule registered for this profile` still shown; footer as B2 |
| C3 | focus after C1 | `document.activeElement` is that Grant button |
| C4 | click the Grant button, `request` resolving `false` | `request()` called once, first, with B1's four origins; no notice; the card unchanged |
| C5 | the same, `request` rejecting with `Error("boom")` | `#access-notice` visible, reading `Could not request access: boom` |
| C6 | B3 again, in the stand-in, toggle ON | no `request()` on Save; the Header rules table as in B4, AND the one-domain line for `other.test`, AND a button `Grant access to other.test`; footer as B4 |
| C7 | B6 again: Delete in the stand-in, `remove` not replaced | the profile is gone, and `#access-notice` reads `Could not remove access to *://hw.test/*, *://*.hw.test/*. Remove it in chrome://extensions → HeaderWright → Details → Site access.`; no uncaught page error |
| C8 | the worker in the stand-in at startup, no profile | the sweep's `remove()` is refused and the worker logs §1's line naming the two origins with `You cannot remove required permissions.` |

**Not testable in the container, left to the sitting on Chrome 158:** the
real permission dialog and its wording for the Grant button; the popup
closing when it opens; a real decline; Import with a new domain (its flow is
not driven here); and the stale-scope case, a grant for origins no profile
references revoked at once by the worker. The sitting's runbook is written
after the code, with its own predictions, frozen before Chrome opens.

## Outcomes

*Recorded here as the work runs, one entry per prediction id. Nothing above
this heading is edited after commit.*

### Commit 1

- **P1-red — CORRECT.** With the two checks added and the product unchanged,
  `node test/selftest.mjs` read `FAIL: V4-1: reconcileGrants() never calls
  permissions.request()` and `selftest: 1 of 702 checks FAILED`. P1.2 passed.
- **After — CORRECT.** `selftest: 702/702 checks passed`; `node
  test/verify.mjs`: all 7 gates pass, `tree: 702 checks, 270 mutation
  scenarios, 7 gates`. `EXPECTED_CHECKS` 700 → 702. `reconcileGrants()` no
  longer destructures `toRequest` and ends after its revoke; its comment
  block says why. `originsFor` stays imported in `popup.js` for commit 2's
  Grant button. No existing check changed.

### Commit 2

- **P2-red — CORRECT.** With the fifteen checks added and the product
  unchanged (`lib/grants.js`, `popup.js` and `popup.html` as at `13de755`),
  `node test/selftest.mjs` read all fifteen as `FAIL` and `selftest: 15 of
  717 checks FAILED`.
- **After — CORRECT, with one existing check edited and one mutant's count
  changed, neither predicted.** `selftest: 717/717 checks passed`; `node
  test/verify.mjs`: all 7 gates pass, `tree: 717 checks, 272 mutation
  scenarios, 7 gates`. `EXPECTED_CHECKS` 702 → 717.
  - **Edited check, meaning unchanged.** `F002: the chip's click handler
    requests THAT DOMAIN only` matched the old call,
    `permissions\.request\(\{\s*origins: originsForDomain\(domain\),?\s*\}\)`,
    and failed once the chip went through `requestAccess` (point 4). It now
    matches `requestAccess\(\s*\(opts\) => chrome\.permissions\.request\(opts\),\s*originsForDomain\(domain\),?\s*\)`:
    the origins asked for are still that one domain's.
  - **Edited mutant, meaning unchanged.** `mutate-grants.py`'s "the chip
    requests every domain, not its own" targeted the same old lines; its old
    and new text now target the `requestAccess` call's arguments.
  - **A mutant's expected count, NOT predicted.** `mutate-scans.py`'s "the
    comment stripper also eats string literals" went from 25 to 26 failures,
    because P2.14 reads the string `"aria-describedby"` in `popup.js`
    (confirmed by name: it is the one new `FAIL` under that mutant). Its
    expect is now 26, with the reason in its comment. Earlier releases
    predicted this count's moves; this one did not.
  - The two P2.13 mutants were added as predicted: "an await before the
    Grant button's request" (expect 1, observed 1) and "the request pattern
    quoted in a comment, code unchanged" (expect 0, observed 0). Mutation
    scenarios 270 → 272, as predicted.
- **A look in the container, not a prediction (§3 is after commit 5).**
  Chrome for Testing 158, the change at this commit: Save on `hw.test,
  other.test` made no `request()` call; the card read the two-domain line and
  `Grant access to 2 domains`, its `aria-describedby` the line's id
  `access-needed-1`, with focus on it; Grant with a request resolving
  `false` asked for the four origins and showed nothing; a rejection showed
  `Could not request access: boom`. In the stand-in the card kept its Header
  rules table and showed the one-domain line for `other.test`. No page
  errors.

### Commit 3

- **P3-red — CORRECT.** With the two checks added and `sw.js` unchanged,
  `node test/selftest.mjs` read `FAIL: V4-3: the worker runs
  reconcileHostGrants on permissions.onAdded` and `selftest: 1 of 719 checks
  FAILED`. P3.2 passed.
- **After — CORRECT.** `selftest: 719/719 checks passed`; `node
  test/verify.mjs`: all 7 gates pass, `tree: 719 checks, 272 mutation
  scenarios, 7 gates`. `EXPECTED_CHECKS` 717 → 719. `sw.js` adds
  `chrome.permissions.onAdded.addListener(reconcileHostGrants)` beside the
  existing listeners, with a comment naming AR-13b. No existing check or
  mutant changed.

### Commit 4

- **P4-red — CORRECT.** With the seven checks added and the product
  unchanged, `node test/selftest.mjs` read all seven as `FAIL` and
  `selftest: 7 of 726 checks FAILED`.
- **After — CORRECT, after one correction of my own.** The first version of
  the change passed `(opts) => chrome.permissions.remove(opts)` to
  `removeOrigins`, which still contains `chrome.permissions.remove(`, so P4.6
  and P4.7 failed (`2 of 726`). Both sites now pass the bound reference,
  `chrome.permissions.remove.bind(chrome.permissions)`: neither calls
  `remove()` itself, which is what the two checks say. Then `selftest:
  726/726 checks passed`; `node test/verify.mjs`: all 7 gates pass, `tree:
  726 checks, 273 mutation scenarios, 7 gates`. `EXPECTED_CHECKS` 719 → 726.
  The P4.6 mutant was added as predicted (expect 0, observed 0); mutation
  scenarios 272 → 273, as predicted. No existing check or mutant changed.
- **A look in the container, not a prediction.** Chrome for Testing 158,
  the stand-in, Delete of a profile on `hw.test` with `remove()` not
  replaced: the profile is gone; `#access-notice` reads `Could not remove
  access to *://hw.test/*, *://*.hw.test/*. Remove it in chrome://extensions
  → HeaderWright → Details → Site access.`; the console logs the same text
  with `Error: You cannot remove required permissions.`; no uncaught page
  error (B6 had one).

### Commit 5

- **P5-red — CORRECT.** With the two checks added and README unchanged,
  `node test/selftest.mjs` read both as `FAIL` and `selftest: 2 of 728
  checks FAILED`.
- **After — CORRECT.** `selftest: 728/728 checks passed`. README's
  Permissions section: its first paragraph now says Save stores the profile,
  the card says what access it needs and shows a Grant button naming exactly
  what it asks for, and a decline leaves the profile saved; the tradeoff
  paragraph says the extra click is on Grant and that v0.3.0 and earlier
  prompted at the end of Save; the suppressed-dialog note says "pressing
  Grant for a domain you previously removed". The prompt-wording note was
  already about the prompt itself and needed no change. `EXPECTED_CHECKS`
  726 → 728. No existing check or mutant changed.

### The tree after commit 5

- **P-tree — CORRECT.** `node test/verify.mjs`: all 7 gates pass, `tree:
  728 checks, 273 mutation scenarios, 7 gates`, `ALL AUTOMATED GATES PASS —
  no browser evidence is included`; the syntax gate over 26 files. Across
  the five commits, one existing check (F002's chip check) and two existing
  mutants (the chip mutant in `mutate-grants.py`, the string-literal
  mutant's expect) were edited, as recorded under commit 2.

### §3, the container, at commit 5

Chrome for Testing 158.0.8127.107, headless, Linux; `extension/` as at
commit 5, unpacked; the stand-in as in §0. Run 2026-12-12 in CT.

- **C1 — CORRECT.** Save on `hw.test, other.test` with `request` recorded:
  `[]`, no call. The editor closed and the card showed (my probe's check of
  the editor by id named the wrong element and threw; the card being drawn
  in the list is the observation).
- **C2 — CORRECT.** The line `Access needed for hw.test and other.test (and
  their subdomains). Header changes won't apply on those domains until you
  grant access.`, id `access-needed-1`; the button `Grant access to 2
  domains`, `aria-describedby` `access-needed-1`; both chips buttons; the
  readback note `No rule registered for this profile`; footer `1 profile ·
  0/2 domains granted · registered 0 · 1 not registered`, hover text `Not
  registered: profile 1`, as B2.
- **C3 — CORRECT.** `document.activeElement` was that Grant button, before
  and after the toggle.
- **C4 — CORRECT.** Grant with `request` resolving `false`: one call, with
  `["*://*.hw.test/*","*://*.other.test/*","*://hw.test/*","*://other.test/*"]`
  (B1's four); `#access-notice` hidden and empty; the line unchanged.
- **C5 — CORRECT.** With `request` rejecting `Error("boom")`:
  `#access-notice` shown, `Could not request access: boom`, `role="alert"`.
- **C6 — CORRECT.** In the stand-in: no `request()` on Save; the Header
  rules table with B4's row, the line `Access needed for other.test (and its
  subdomains). Header changes won't apply on that domain until you grant
  access.`, and the button `Grant access to other.test`; chips `hw.test` a
  span and `other.test` a button; footer `1 profile · 1/2 domains granted ·
  registered 1`, as B4.
- **C7 — CORRECT.** Delete in the stand-in, `remove` not replaced: no cards;
  `#access-notice` reads `Could not remove access to *://hw.test/*,
  *://*.hw.test/*. Remove it in chrome://extensions → HeaderWright → Details
  → Site access.`; no page error.
- **C8 — CORRECT.** The worker in the stand-in at install, no profile:
  `HeaderWright: revoking 2 host grant(s) no profile references —
  *://*.hw.test/*, *://hw.test/*`, then `HeaderWright: could not remove
  host grant(s) *://*.hw.test/*, *://hw.test/* — You cannot remove required
  permissions.` (B7's `grant reconciliation failed` no longer appears: the
  refusal is now handled, not thrown).
- No page error in any run.

**Every prediction in this file held,** with the departures recorded above:
commit 2's unpredicted edits (one check and two mutants) and commit 4's
first-version slip. Left to the sitting on Chrome 158, as §3 says: the real
dialog for the Grant button, the popup closing on it, a real decline, Import
with a new domain, and the stale-scope revoke.
