# Findings

Defects found in HeaderWright, what caused them, and what changed. One entry
per finding, in the order they were found.

This file exists because the reasoning was accumulating in the source. The
comments were individually good and collectively a problem: `grants.js`
reached 129 comment lines against 46 lines of code, and every future edit had
to navigate a miniature postmortem to reach the thing it was editing. The
history is worth keeping. It is not worth keeping inline forever.

The intended end state is that source comments carry the INVARIANT and this
file carries the STORY:

```js
// Permission coverage must equal DNR requestDomains coverage. See FINDING-018.
```

That extraction has not happened yet. As of v0.1.4 this file is written and
the comments are still in place; moving them is a separate mechanical pass,
scheduled before v0.2 rather than during it, because response-header work
will generate its own round of commentary and doing both at once makes each
harder to review.

## How to read an entry

**Symptom** is what a user would have seen. **Cause** is the mechanism, not
the blame. **Fix** is what changed. **Evidence** is what proves it, which for
this project means either a selftest name or a SMOKE part — a finding with
neither is not closed, it is only believed.

Numbering is historical and has gaps. Findings 11–17 were worked during the
v0.1.2 and v0.1.3 cycles and are recorded in the private handoff notes rather
than in the source; they are listed as stubs below so the numbering stays
honest rather than looking contiguous when it is not.

---

## FINDING-001a — Revocation behaviour was assumed, not observed

**Version:** v0.1.1
**Severity:** unknown at the time, which was the point

**Symptom.** The Details panel in `chrome://extensions` continued to list a
host after the profile referencing it was deleted.

**Cause.** Undetermined, and deliberately left that way. Three explanations
fit the same observation: `remove()` was never called correctly, Chrome
defers revocation until reload, or Chrome retains the grant conservatively.
The Details panel cannot distinguish them.

**Fix.** None directly. This became SMOKE Part 0, which runs FIRST and whose
result determines how every revocation expectation in Part 2 is read. A
finding that resolves into a test rather than a patch is still a finding.

**Evidence.** SMOKE Part 0, including the corollary check: re-create a profile
on the same domain, and no prompt means the grant never dropped regardless of
what the panel displays.

---

## FINDING-001b — The edit path had no grant reconciliation at all

**Version:** v0.1.1
**Severity:** high — silent over-permission

**Symptom.** Removing a domain from a profile by editing it left that
domain's host permission granted, permanently.

**Cause.** Create and delete had each grown their own inline version of the
grant reasoning. Edit had grown none. Three copies of a rule and one omission
is what an invariant looks like when it lives at call sites instead of in a
function.

**Fix.** `lib/grants.js` — one pure primitive, three call sites (save,
delete, import). The set arithmetic has no `chrome.*` calls; the caller
supplies the granted set and performs the actual request and remove.

**Fix note.** `diffDomainGrants()` diffs `toRevoke` against PROFILE
membership and then intersects with what is granted. Diffing against the
edited profile alone is the bug itself: a domain another profile still
references must be retained.

**Evidence.** Selftest, the `diffDomainGrants` group. SMOKE Part 2.

---

## FINDING-002 — A denied permission dialog had no in-app recovery

**Version:** v0.1.1
**Severity:** medium — dead-end state

**Symptom.** Deny the permission dialog once and the profile sat permanently
non-functional. The only way to re-fire `request()` was Edit then Save, which
works and which nothing in the interface suggested.

**Cause.** The grant was requested at save time and never again. The gray dot
reported the state correctly but was not actionable.

**Fix.** Ungranted domain chips are buttons. Clicking one re-fires
`request()` for that domain. Dashed border marks the affordance without
shouting.

**Evidence.** SMOKE Part 2. Note that Part 2's revocation rows are only
meaningful once Part 0 has established what revocation does in that browser.

---

## FINDING-003 — Storage was trusted as an input

**Version:** v0.1.1
**Severity:** medium — defence in depth

**Symptom.** None observed. Found by asking what happens if something writes
to `chrome.storage.local` without going through the form or the importer.

**Cause.** The validator ran on import and on form submit. Nothing validated
what `sw.js` read back out.

**Fix.** Validation on the read path too, with a `console.warn` when it
fires. The warning is the useful half: if it ever appears, something wrote to
storage that did not come through a checked path, and that is worth knowing
rather than silently surviving.

**Evidence.** Selftest validator group; acceptance criterion A2. This defence
later defeated the first attempt to inject a failure for FINDING-004, which
is the strongest evidence a defence-in-depth check can produce.

---

## FINDING-004 — The badge asserted success after a failed sync

**Version:** v0.1.1
**Severity:** high — false assertion

**Symptom.** Master toggle ON, badge showing ON, status line reading
"applying", and no DNR rules registered.

**Cause.** `syncRules()` awaited `updateDynamicRules()` with no catch. On
failure the promise rejected unhandled, the popup never learned, and every
surface kept reporting the last state it knew.

**Fix.** `lib/status.js` — a pure decision table for what the badge and
status line should say, including a failure state. Removing a false assertion
is a fix; this is the entry that established that framing for the project.

**Evidence.** Selftest status group. SMOKE Part 3, including failure
injection.

---

## FINDING-005 — Overlapping syncs collided on rule ids

**Version:** v0.1.1
**Severity:** medium — observed, not theorised

**Symptom.** An ordinary profile save produced "Rule with id 3 does not have
a unique ID" in the popup console on v0.1.0.

**Cause.** `syncRules()` is reachable from `onInstalled`, `onStartup`,
`storage.onChanged`, `permissions.onAdded` and `permissions.onRemoved`.
Nothing stopped two runs overlapping. Each run snapshots the existing dynamic
rules and then clears and replaces them, so two overlapping runs compute
`removeRuleIds` from the same snapshot and collide.

**Fix.** `lib/queue.js` — a serial queue primitive. Later reused for popup
renders, which had the same shape.

**Evidence.** Selftest queue group. SMOKE Part 3b.

---

## FINDING-006 — Over-cap imports were truncated instead of refused

**Version:** v0.1.2
**Severity:** high — silent data loss

**Symptom.** Import 5001 profiles: 5001 stored, 5000 registered, sync
reporting `{ok: true}`, green dots throughout, and no surface anywhere saying
one profile was inert.

**Cause.** `sw.js` truncated to the cap with a `console.warn` and nothing
else. The console is not a surface.

**Fix.** Refuse the import whole. For a configuration tool, refusing is
better than silently applying most of what was asked — the same instinct as
"lossless or no-op, never lossy".

**Fix note.** Counted in profiles rather than rules, deliberately
conservative.

**Evidence.** Selftest cap group. SMOKE Part 6.

---

## FINDING-007 — Domains were canonicalised but never deduplicated

**Version:** v0.1.2
**Severity:** medium — two counts of the same thing in one view

**Symptom.** Entering `example.com, EXAMPLE.com, example.com` stored all
three, rendering as three identical chips beside a status line reading
"1/1 domain granted".

**Cause.** `canonical.js` claimed set semantics for domains — "domains sorted
and lowercased within each profile (set semantics to DNR's requestDomains)"
— and canonicalisation lowercased and sorted but never deduped. The frozen
contract and the implementation disagreed.

**Fix.** `normalizeDomains()` lowercases, deduplicates and sorts, applied on
the read path as well as at save. Applying it on read is what makes the chip
count and the status-line count agree BY CONSTRUCTION rather than at two call
sites that happen to match.

**Evidence.** Selftest normalisation group. SMOKE Part 7. Decided
2026-08-05.

---

## FINDING-008 — The popup never re-read storage after opening

**Version:** v0.1.2
**Severity:** low — stale rather than false

**Symptom.** A sync failure arriving after the popup rendered left the status
line reading "applying" beside green dots while the toolbar badge was already
red.

**Cause.** The popup rendered once on open and never re-read. Reproduced in
both directions on a genuine failure, 2026-08-05: failure after render gives
stale, render after failure gives correct.

**Fix.** A `chrome.storage.onChanged` listener that re-renders, scoped to two
keys (`hw:sync`, `hw:profiles`) and debounced through the FINDING-005 queue
primitive, because renders were expensive.

**Consequence worth knowing.** Anything that must survive a re-render has to
live OUTSIDE `#profile-list`, which `renderListNow()` clears on every pass.
This constrained the delete confirmation (FINDING-010) and the migration
notice (FINDING-018).

**Evidence.** SMOKE Part 8.

---

## FINDING-009 — Generated rule ids could escape the valid range

**Version:** v0.1.2
**Severity:** high — silent latch

**Symptom.** One imported profile at exactly `MAX_RULE_ID` made the next save
generate `2147483648`, which was written to storage and rejected at
registration.

**Cause.** The generator computed `max(id)+1` and never checked the result
against `isValidRuleId`. Import legitimately accepts an id of exactly
`MAX_RULE_ID` — that is the boundary SMOKE 4a established — so the ceiling
was reachable by design.

**Fix.** Lowest-free id allocation. A ceiling profile no longer poisons the
id space, because the gaps below it are all still free. Plus a validity check
on the generated id before it is written.

**Fix note.** The check is unreachable in practice at any reachable profile
count. It is there because an UNCHECKED write to storage is what made this a
silent latch, and the check makes recurrence structurally impossible rather
than merely unlikely.

**Evidence.** Selftest id group. SMOKE Part 5. Confirmed at the wire
2026-08-05.

---

## FINDING-010 — Delete had no confirmation

**Version:** v0.1.2
**Severity:** low — but a RECORDED POLICY DEVIATION

**Symptom.** Delete was the only destructive action without a confirmation,
while import — which is recoverable, since the file still exists on disk —
had one.

**Cause.** Not an oversight in reasoning so much as an inconsistency nobody
had lined up side by side.

**Fix.** A confirmation on delete.

**Policy note, and the reason this entry matters beyond its severity.**
Adding a confirmation is NEW BEHAVIOUR, so under "patch = fixes only" it is a
feature and should have queued behind Rule Tester. It shipped in a patch
anyway. That is a deviation, recorded as one, and not a reclassification of
the rule. FINDING-018's migration notice was later argued NOT to be a second
such deviation, on the grounds that it adds no capability — see that entry.

**Evidence.** SMOKE Part 9.

---

## FINDING-011 through FINDING-017 — not yet transcribed

Worked during the v0.1.2 and v0.1.3 cycles. Recorded in the private handoff
notes; not carried into the source, and therefore not reconstructable from
this repository alone.

Listed rather than omitted so the numbering does not appear contiguous when
it is not. To be filled in from the handoff notes when convenient — this is a
transcription task, not an investigation.

---

## FINDING-018 — Host permission did not cover the hosts the rule matched

**Version:** v0.1.4
**Severity:** BLOCKER — a core advertised behaviour did not work

**Symptom.** A profile on `example.com` did not apply headers on
`api.example.com`, while the popup showed a green dot and the README, the
popup hint, and the store listing all said subdomains were included.

**Cause.** Two host sets that had to be identical and were not. DNR's
`requestDomains` matches a domain AND its subdomains. `originFor()` emitted
`*://example.com/*`, which is the exact host only — a match pattern needs a
`*.` host to cover subdomains. With
`declarativeNetRequestWithHostAccess`, the rule matched in DNR and then
no-opped for want of host access.

The failure direction was fail-CLOSED: fewer hosts than promised, never more.
That is why it survived three releases — smoke testing on apex domains passes
either way.

**Fix.** `originsForDomain()` returns a SET: `*://d/*` and `*://*.d/*`. The
wildcard alone covers the apex by specification; the apex pattern is emitted
anyway so the covered set does not rest on one sentence of documentation, and
so an existing install's grant stays inside the wanted set rather than being
orphaned by FINDING-019's sweep.

IPv4 literals get the apex pattern only. `isValidDomain()` accepts dotted
quads, and `*.192.168.1.5` is a syntactically valid pattern that matches
nothing real.

**Why the old test did not catch it.** The selftest asserted
`originFor("localhost") === "*://localhost/*"` — a faithful test of the wrong
thing. It pinned the bug and kept the suite green on it. A string-equality
test cannot catch a set-coverage bug. The replacement implements two oracles
and compares COVERED HOST SETS across a corpus that includes suffix
confusables, so over-application fails it too.

**Upgrade cost.** `permissions.request()` needs a user gesture and a service
worker has none, so the upgrade cannot be silent. Existing installs go gray
until each domain is re-approved. A self-expiring notice explains why — see
below.

**On the notice and the patch policy.** It was argued as remediation rather
than a feature, and therefore NOT a second deviation after FINDING-010: it
adds no capability, and a fix that breaks working configurations without
saying why is an incomplete fix. There is also no other channel — no
telemetry, no update page, no content script, and store release notes are not
read.

The notice is gated on STATE, not on a version constant:
`isLegacyOnlyGrant()` can only be true on an install that granted under
v0.1.3, and goes false permanently on re-grant. It deletes itself by
construction. A version-gated notice outlives its migration and becomes dead
code guarded by a number nobody remembers.

**Evidence.** Selftest F18 group, including the set-coverage invariant.
SMOKE Part 11, which covers apex, subdomain, deep subdomain, suffix-confusable
negative control, the real v0.1.3 upgrade, and the fresh-install false
positive.

---

## FINDING-019 — Historical stale grants were unreachable

**Version:** v0.1.4
**Severity:** medium — weakened the central privacy claim

**Symptom.** A host permission left behind by an older release stayed
granted forever, invisible to every code path.

**Cause.** `diffDomainGrants()` reconciles a CHANGE. It can only revoke a
domain that appeared in `previousProfiles`. A grant with no corresponding
profile in either set is outside its reach by construction.

**Fix.** `reconcileHostGrants()` in `sw.js`, run on install and startup,
diffing `chrome.permissions.getAll()` against the current profile set. This
moves the privacy property from "every new operation preserves the invariant"
to "the installed extension actively establishes it".

Revoke-only, necessarily: `request()` needs a gesture and a service worker
has none.

**Known limitation, stated because the first version of this comment
overclaimed it.** `isManagedOrigin()` is a SHAPE test, not a provenance test.
`chrome.permissions.getAll()` reports what is held, not who asked for it.
There is no way to distinguish a grant this extension requested from one the
user made through `chrome://extensions` → Site access. The all-hosts pattern
does not match the shape, so "On all sites" survives; whether Chrome's
site-access UI produces a matching shape is UNOBSERVED.

Read the guarantee as "shape confined", not "user grants are safe". SMOKE
Part 12 steps 6–7 settle it with one console line: if Chrome grants
scheme-specific patterns, the concern is theoretical and this stays a comment
fix. If it grants `*://x.test/*`, a provenance ledger becomes worth building.

A ledger was considered and deferred, not rejected — it cannot be written
from the popup (the dialog destroys that context, per the v0.1.0 Bug record),
and writing it from `permissions.onAdded` records user-initiated grants too,
which is the thing it exists to exclude.

**Evidence.** Selftest F19 group. The check named "an unreferenced
managed-shape grant is swept (provenance unknown)" PINS THE LIMITATION rather
than endorsing the behaviour; if a ledger lands, that is the check that must
change.

---

## FINDING-020 — A partially-held grant was released by nothing

**Version:** v0.1.4
**Severity:** medium/high — contradicted a stated README claim
**Introduced by:** FINDING-018's own fix, caught before release

**Symptom.** A user upgrading from v0.1.3 who deleted a profile before
re-approving it kept the old host permission until the next browser restart.
The README says deletion releases the permission immediately.

**Cause.** One function answering two different questions. FINDING-018
correctly made the grant check strict — all-of, so a partially-granted domain
cannot carry a DNR rule. But `reconcileGrants()` reused that same strict
result to decide what to REVOKE, and those are not the same question:

```
"granted enough to carry a rule?"    -> all-of     -> toRequest
"holds anything worth cleaning up?"  -> any-of     -> toRevoke
```

A domain mid-migration was simultaneously not granted enough to use and not
granted enough to release. It fell through both branches. v0.1.3 revoked it
correctly; the strict-everywhere version did not.

**Fix.** `diffDomainGrants()` takes `heldDomains` alongside `grantedDomains`,
defaulting to the latter so untaught callers keep the old behaviour.
`grantStateFor()` returns three facts per domain — `granted`, `heldOrigins`,
`legacyOnly` — and `reconcileGrants()` feeds the strict set to the request
side and the permissive set to the revoke side.

The direction matters and swapping them would re-break both at once.
Strict-for-request keeps the migration path open, because a legacy domain
reads as ungranted and Edit → Save re-fires `request()`. Permissive-for-revoke
keeps the cleanup path open.

**Fix note.** `remove()` is passed exactly the held origins rather than what
a full grant would look like. Chrome treats removing an unheld origin as a
no-op, but that is an observation, and the privacy invariant should not rest
on one when the state map already knows the true answer.

**Why the FINDING-018 tests did not catch it.** The legacy install is the
only state in which the two sets differ, and no test constructed one.

**Evidence.** Selftest F20 group — nine checks covering delete, edit, import,
shared-domain retention, and the migration path surviving the change.
Verified by re-collapsing the two sets, which fails four of them. SMOKE Part
12.

---

## FINDING-021 — Overlapping profiles had no defined precedence

**Version:** v0.1.5
**Severity:** high — silent, and enlarged by a shipped fix
**Enlarged by:** FINDING-018's own fix, after release

**Symptom.** Two profiles whose domains overlap and which both write the same
header produced exactly one of the two values on the wire, with the popup
showing green dots and the status line counting both as applying. Which one
won was not knowable from the UI, from the file, or from the documentation.

**Cause.** Every generated rule carries `priority: 1`. Chrome states that
ordering between rules with the same action and the same priority is not
standardised, so the winner is whatever the implementation happens to do.

The reach of this grew AFTER v0.1.4 shipped. Profiles on `example.com` and
`api.example.com` did not overlap before subdomain matching and do now, so
FINDING-018's fix silently enlarged the collision surface on installs that
had never had one. That is what moved this from a theoretical edge to a
consequence of shipped work, and it is why the fix could not be confined to
the write paths — see below.

**Fix.** Refusal, not precedence. `lib/collisions.js` detects cross-profile
collisions and the configuration is refused at three points: `saveProfile()`,
`parseProfilesFile()`, and `buildRules()`. A colliding pair applies NEITHER
header, and the popup marks both profiles with the header name and the other
profile's name.

**Why refusal rather than a documented winner.** The obvious fix — assign DNR
`priority` deterministically, "top of the list wins" — was tested against the
export format and failed. The frozen v1 file stores profiles sorted by id and
carries no ordering field, so list order is not expressible in it. Two
configurations that would behave differently serialize to identical bytes, and
an export/import round trip silently reassigns the winner. Measured with the
project's own `serializeProfiles()` rather than argued:

```
bytes identical for the two list orders: true
parsed order from the file: 1,2
storage order that produced it: 2,1
```

The only round-trippable key is `id`, which `nextRuleId()` allocates
lowest-free WITH REUSE — so deleting an unrelated profile could change who
wins, with nothing on screen saying so. A new silent surprise in a release
whose purpose is removing one.

Refusal also makes the mechanism moot, which matters because the mechanism was
never established. OBS-C10 observed a single winner but could not say what
chose it: profile-slot order, creation order, rule-id tie-break and storage
order all predicted the same answer in that configuration, so it has no
discriminating power by construction. A precedence fix would have been built
on an uncharacterised Chrome behaviour. Refusal never lets the ambiguous
configuration reach Chrome.

This is the FINDING-006 instinct applied again: if a configuration has
ambiguous meaning, refuse it rather than letting Chrome decide.

**Fail-closed, matching FINDING-018's direction.** A colliding pair applies
neither header rather than an arbitrary one of two values. Fewer headers than
promised is the failure this project accepts; a value the user did not choose
is not.

**Why the build path is not optional.** The write-path refusals cannot reach an
install that is ALREADY colliding, because no write is happening there — and
FINDING-018 created exactly those installs. `buildRules()` is the only half
that touches them.

**Strict, by decision.** Any shared header name on overlapping domains
collides, including two REMOVEs of the same header and two SETs of an
identical value, neither of which is ambiguous in result. The outcome-based
alternative was considered and set aside: "two profiles disagree about this
header" fits in a 360px popup and stays honest, while "…in a way that changes
the result" needs a table the user cannot see. The known cost is a false
positive on identical-value sets, which is plausible when someone splits
profiles by domain. Recorded as the revisit trigger.

**On the patch policy.** NOT a deviation, and this was checked rather than
assumed. Before v0.1.5 the popup showed green dots and counted a losing
profile as applying — a false assertion. Removing one is a fix by the same
test that classified FINDING-004's badge and FINDING-001a's Details panel.
FINDING-010's delete confirmation remains the only recorded deviation.

**Why the save refusal is scoped to the saved profile.** Refusing every save
while ANY collision exists would trap a user who upgraded into one: editing an
unrelated third profile would be blocked by a conflict it has nothing to do
with, leaving delete as the only exit. Same reasoning as FINDING-015's editing
exemption — a guard that refuses the escape route is worse than the bug.

**Why a mutation pass was needed to trust the tests.** Removing the
`a.id === b.id` guard in `findCollisions()` failed ZERO checks, and the
tempting reading was "equivalent mutant — `headerNamesFor()` returns a Set, so
a profile enters each bucket once and the guard is unreachable." Probing it
directly showed that reading was wrong: the guard does change behaviour on
duplicate-id input, and nothing exercised that path. `parseProfilesFile()`
rejects duplicate ids, so this is storage-shaped input, which A2 says to treat
as untrusted. A check was added rather than an equivalence claimed.

**Cost, measured not reasoned about.** `findCollisions()` buckets by header
name, then compares pairwise within a bucket. Node 22, 2026-09-01: 5000
profiles with distinct header names ~3 ms; 5000 sharing one header name across
distinct domains ~319 ms — one bucket, quadratic. The second needs a
deliberate import at exactly the cap and is the same order as the sync cost
already recorded at that profile count, so it is accepted rather than
optimised. FINDING-016's lesson: the debounce window was chosen by reasoning
and turned out wrong at scale.

**Consequence for the test fixtures.** SMOKE Part 6's generator pointed every
profile at one domain AND one header name, which v0.1.5 reads as a 5000-way
collision. The 5000-profile fixture is now refused for a collision, and the
5001 one still refuses but for the cap — reason precedence working as designed
and, in doing so, hiding the problem. The header name now varies per profile;
the shared domain, which is what keeps permission dialogs at zero, does not.

**Evidence.** Selftest F021 group (36 checks), including the suffix-confusable
negative control, the two-inputs property, both strict-decision checks, and
reason precedence against both the cap and a malformed header. Eleven-mutation
pass, all caught, re-runnable via `test/mutate-collisions.py`. On the wire:
SMOKE Part 13, run as sitting D (2026-09-01), 13 of 15 predictions right —
OBS-D3 through OBS-D11 in `test/EVIDENCE.md`. Plus OBS-D13 (2026-09-02, after
publish), which confirms the same behaviour on an install CHROME UPDATED rather
than one reloaded by hand — so the build-path refusal is evidenced on three
independent routes: the predicate by selftest and mutation, the build path via
a storage write, and the build path via Chrome's own update mechanism.

**A note on the before-state, added after sitting D.** OBS-C10 was the banked
before-state and it is now known to be misleading, not merely
non-discriminating. OBS-D1 re-took it on the genuine store 0.1.4 build with an
apex/subdomain pair and got the OPPOSITE winner: the second-created profile,
where OBS-C10's identical-domain pair gave the first. No order-based rule
explains both cells. Had the original precedence plan gone ahead, its mutation
test — reorder the profiles, confirm the winner follows the rule — would have
been anchored to a baseline pointing the wrong way in exactly the apex/subdomain
case FINDING-018 made common. Refusal makes the mechanism moot, which is why
the release is unaffected.

---

## FINDING-022 — The popup's header and footer scrolled out of view

**Version:** v0.1.6 — the NARROW fix only
**Severity:** low — nothing false is displayed, but the honesty surface leaves
the screen
**Enlarged by:** FINDING-021's own fix, after release

**Symptom.** With enough profiles the list overflowed and both the master
toggle and the status line left the viewport. The toggle is the primary
control; the status line is the `X/Y domains granted · applying` readout that
FINDING-003 and FINDING-008 exist to protect. A user who cannot see whether
headers are applying has this product's central claim off-screen.

**Cause.** The popup was three elements in normal flow. Chrome sizes an action
popup to its content up to a 600px ceiling and then scrolls the whole document,
so the header and footer scrolled with everything else. Nothing was pinned
because nothing had been asked to be.

**The threshold moved after v0.1.5 shipped, and BOTH numbers are now measured.**
The original entry estimated six profiles. OBS-D12 measured THREE, because
FINDING-021's collision marker costs roughly 110px per card and appears exactly
where the user needs to reach Edit. OBS-F1 later measured the plain case on a
published build: six profiles with no markers overflowed a 600px popup by 81px.
The two readings are consistent — two markers cost about a profile and a half
of vertical space, which is what was estimated. This is the
second time a shipped fix enlarged an unrelated finding — FINDING-018 did it to
FINDING-021 — and both times the enlargement was found by a browser sitting
rather than predicted.

**Fix.** Containment, not addition. The body became a bounded flex column
(`max-height: 600px` — see below; it shipped briefly as `min(600px, 100vh)` and
that broke the popup outright), `main` became the one scrolling region
(`overflow-y: auto` plus `min-height: 0`), and the header and footer became
`flex: none`. The list scrolls between two fixed elements. No new element, no
extra vertical space, four declarations.

**Why so small a fix, deliberately.** The v0.2.0 two-list card roughly doubles
card height, which drops the scroll ceiling again, and the redesign that
answers "how does this scale to many complex entries" is co-designed with
response headers. That redesign has to be able to REPLACE this cleanly rather
than unpick it, so the constraint on this fix was that it stay small enough to
delete.

**What is NOT fixed.** The scaling redesign — collapsing cards, a master/detail
split, or tabbed request/response lists. Open, and belongs to v0.2.0 with the
true card shape in front of whoever does it.

**THE CAP WAS BRIEFLY `min(600px, 100vh)` AND THAT BROKE THE POPUP
COMPLETELY.** OBS-E1, found on the first browser open of the sitting, before
any row: the popup rendered as a header, a footer, and a two-pixel sliver, with
Add profile entirely clipped. Unusable at ZERO profiles.

    innerHeight 107 · body max-height "107px" · main 22px · content 141px

`vh` is CIRCULAR in a popup that sizes to its content — Chrome derives the
viewport from the body height, the body height was capped by `100vh`, and
`min()` takes the smaller term, so each fed the other downward until it settled
at 107px.

**The reasoning that put it there was wrong in a way worth recording.** The
comment claimed that if `100vh` were dishonest, "600px still binds". That is
false for `min()`, which selects the SMALLER operand. It was reasoned rather
than measured, and it propagated into this entry and the session handoff before
a browser ever saw it. Fixed to a flat `600px`.

**The known limit that motivated `100vh` turned out to be unobservable.** P4
asked what happens when Chrome sizes the popup below 600px. Reducing the Chrome
window to roughly 380px still reported a 600px popup viewport — **Chrome sizes
an action popup independently of the parent window.** So a body taller than its
own viewport may not be reachable by resizing at all, and the limit is recorded
as untested rather than as a known defect.

**Evidence, and the strongest of it is OBS-F1.** The same store install,
the same five profiles, measured before and after Chrome updated it on its own:

    v0.1.5   docScrollH 681 vs innerHeight 600   mainCanScroll false
             headerTop -81 after scrolling — the toggle is OFF-SCREEN
    v0.1.6   docScrollH 600 vs innerHeight 600   mainCanScroll true
             headerTop 0 — pinned

`headerTop: -81` is the first numeric measurement of this defect; every earlier
observation was visual. It was taken on a published build through Chrome's own
update path, not a hand-swapped unpacked one, which is the question the
store-CRX row existed to answer.

Sitting E: P1, P2, P3 confirmed at eight profiles with
`docScrollH == innerHeight` proving the document itself does not scroll; P6
confirmed against OBS-D12's exact configuration, where v0.1.5 pushed Add
profile below the fold and v0.1.6 does not; P5 confirmed the cap releases at one
profile; P8 confirmed the editor scrolls with Save reachable at ten header rows.

Selftest: seven static declaration checks including
`F022: the body cap uses NO viewport unit`, added after OBS-E1. Seven mutants,
each killed, one of them reinstating the circular cap verbatim.

**THE STATIC CHECKS PASSED AGAINST THE BROKEN BUILD, AND THEY WERE RIGHT TO.**
They read the stylesheet as text and prove declarations exist, which is what
this entry and SMOKE Part 14 both say they do. 272/272 green, 30 mutants killed,
committed — and unusable on first open. That gap is the argument for the browser
sitting, and it is the reason the viewport-unit check exists: it was written
because a browser said so, not because the suite could infer it.

---

## FINDING-023 — WITHDRAWN: the domain chip's tooltip renders

**Status:** WITHDRAWN 2026-09-04, NOT REPRODUCIBLE
**Raised:** sitting D · **Withdrawn:** sitting E

**The claim.** "`chip.title` is constructed correctly for all three chip states
but no tooltip appears on hover, so the text is reachable only through
DevTools." Its stated harm was that the migration state's explanation — the
distinction between "granted under an older version" and "never granted" —
existed in the tooltip and nowhere else.

**It does not reproduce.** Sitting E hovered a migrating chip and the tooltip
rendered:

> p9.test: this domain was granted under an older version that did not cover
> subdomains. Headers will not apply until you click to re-approve.

The master toggle's tooltip rendered too. **That is the exact case the finding
was about** — the migration state, on a `<button>` chip — so this is not a
near-miss on a different state.

**What sitting D actually saw is unresolved, and is not guessed at here.**
Candidates: a granted `<span>` rather than a `<button>`, DevTools holding
focus during the hover, or too short a hover. None was tested. Recording the
question openly is better than closing it with a plausible story.

**What v0.1.6 shipped anyway, and why it stays.** The migration notice now ends
"Click any underlined domain below to re-approve it", and `.migrating` chips
are the only ones carrying a dashed underline — an ordinary ungranted chip has
a dashed BORDER and none. **The justification changes and the change stays.**
It was written as a mitigation for an unreachable channel; it is now simply a
second channel, in the DOM, for a distinction that matters. Cheap, verified,
and it makes the notice's wording and the stylesheet answerable to each other.

**The three selftest checks stay for that reason** —
`F023: the migration notice names the visual marker`,
`F023: .migrating is what carries the underline the notice names`, and
`F023: a plain ungranted chip is marked by its BORDER, not an underline`. The
second and third are the load-bearing pair: the notice's word is only true
while the stylesheet agrees, and two call sites remembering to agree is what
this codebase treats as a defect waiting to happen. Two mutants, both killed.

**The lesson is about the entry, not the tooltip.** This was written up for
v0.1.6 asserting the cause was "not established" and the text "reachable only
through DevTools". The first was honest; the second was an untested claim
stated as fact, and it survived into a public repo because nobody hovered a
chip until sitting E. **A finding is a claim, and an unreproduced claim is not
evidence** — the same standard this file applies to fixes.

**Evidence.** Sitting E, P14 falsified.

---

## FINDING-026 — The collision message was reused on surfaces it was not written for

**Version:** v0.1.6
**Severity:** low — confusing prose, not a false claim about system state

**Symptom.** `describeCollisions()` was written for the per-profile card
marker, where every word is correct: the profile exists, is granted, and is not
applying. It was reused unchanged in two write-path refusals where it is not.

On the save form the message opened "Not applying:" — but nothing had been
saved and the profile did not exist. On import it opened the same way, and
there the confusion was worse, because colliding profiles that genuinely are
not applying could be on screen at the same moment. The import message had two
further defects: it stated the problem twice, because the wrapper sentence and
the helper both said it, and it ended in a double period, because the wrapper
added punctuation the helper already supplied.

**Cause.** One function served three surfaces. The facts a collision message
must carry — which header, which other profile — genuinely are shared. The
sentence is not, and sharing it was the defect. Composing a new wrapper around
a helper written for a different surface is also what produced both grammar
defects.

**Fix.** `collisionFacts()` extracts the shared facts; three surfaces build
their own sentence from them. `describeCollisions()` keeps the card marker
wording unchanged — it was correct. `describeSaveRefusal()` reports a refused
ACTION and names the way out, making no claim about application in either
direction. `describeImportRefusal()` names both sides rather than speaking from
one profile's vantage point (during an import there is no current profile),
counts further collisions rather than listing them, states the problem once,
and — like every other message thrown from `canonical.js` — **is an
unterminated clause**, because `popup.js` renders every parse failure as
`Import failed: ${err.message}.` and supplies the full stop itself.

**The card marker was verified unchanged rather than assumed unchanged.** Old
and new `describeCollisions()` were run side by side over eight inputs covering
plural headers, the name fallback, and quotes inside profile names: eight
identical, zero differing. Lesson 3 — produce the artifact instead of arguing
about it.

**Observed in full as OBS-D3 and OBS-D8.** The contrast that proved the
diagnosis was the cap refusal message (OBS-D9), which was written for its own
surface and reads cleanly.

**Evidence.** Selftest: 21 checks across the two new functions and the
real throw site, anchored on the decided parts only — which header, which
profile, no claim about applying, the overlap stated once, no self-terminating
punctuation, and the rendered `Import failed: …` string ending in exactly one
full stop, which is OBS-D8's actual defect. Eleven mutants, each a deliberate
reintroduction of one of the three defects, all killed — including
`save refusal falls back to the CARD MARKER`, which is the finding itself and
would fail four checks. Rendering evidence is SMOKE Part 14 steps 6 and 7;
sitting D's P8 is the standing reminder that reading a string is not seeing it.

---

## FINDING-028 — a DELETE path issued a permission REQUEST — FIXED in v0.1.7

**Version:** v0.1.7
**Severity:** medium — grants the user never approved, offered from a
confirmation dialog for the opposite action

**Symptom.** With all grants denied, deleting a profile produced a
host-permission request dialog; one approval granted the full origin set for
every SURVIVING profile — four domains, from a delete confirmation. Observed as
OBS-E5, and corroborated on a STORE build as OBS-F2, where one approval moved
the status line from `0/5` to `2/5`. That second observation ruled out unpacked
loading, which was a live alternative explanation.

**Cause, and it is one line.** `diffDomainGrants()` computed the two sides from
different questions:

    const toRevoke = [...before].filter((d) => !after.has(d) && held.has(d));
    const toRequest = [...after].filter((d) => !granted.has(d));

`toRevoke` reads profile MEMBERSHIP. `toRequest` read GRANT STATE alone, making
it every ungranted domain in the resulting set with no reference to what the
user just did. A delete cannot add a domain, so there was nothing new to want —
and every ungranted survivor was requested anyway.

**FINDING-024 IS THE SAME LINE, and the two were never merely adjacent.** A
legacy-only domain reads as ungranted by construction once FINDING-018 enlarged
the required origin set, so the identical filter re-requested the whole legacy
set on any edit, delete or import. Per sitting C a previously-approved origin
re-grants SILENTLY, so the breadth was invisible: host access was observed
widening from apex-only to apex-plus-subdomains during a delete with no dialog
and no user interaction. **Both findings close on the same change.**

**WHY IT SURVIVED SIX RELEASES.** The shape was defended in `grants.js` on one
stated ground: narrowing it "would also silently delete the only recovery path
a denied domain has today — Edit -> Save re-firing request()". **That sentence
was false when it was written.** FINDING-002 — the same release, v0.1.1 —
records Edit -> Save as the pre-fix workaround, "which works and which nothing
in the interface suggested", and ships the clickable chip as the fix. Every
ungranted domain renders as a button that re-fires `request()` for itself. The
selftest carried the same error in a check name, `(finding 2 recovery path)`,
pinning the path finding 2 replaced — so the claim read as verified. An
absolute claim nobody checked, hiding a defect by making the fix look
expensive.

**Fix.** `toRequest` is diffed against membership first and grant state second:

    const toRequest = [...after].filter((d) => !before.has(d) && !granted.has(d));

Delete never requests. Save requests only newly-typed domains. Import requests
only domains the previous set did not reference. The grant intersection stays,
so an added-but-already-granted domain still causes no churn. Recovery for a
denied or legacy domain is the chip, exclusively — which is what the migration
notice already tells the user ("Click any underlined domain below to re-approve
it"), a sentence the pre-0.1.7 code contradicted by re-requesting all of them at
once. Rejected alternatives and the revisit trigger are in `antrixy/project-planning/decisions.md`.

**Evidence — set arithmetic.** Selftest 273 -> 281. Six new rows on the
narrowing, including OBS-E5's exact five-profile shape, plus two positive rows
that a request-nothing implementation fails, plus two rows pinning the chip
recovery path this fix now depends on. Two existing checks were REVERSED rather
than deleted, with their old assertions quoted at the site.

Seven mutants, `test/mutate-grants.py`, all matching expect. The first restores
the v0.1.6 line verbatim and kills six checks. **One mutant survived the first
pass with zero failures** — dropping the grant intersection and keeping only the
membership diff, which is correct for every ungranted case and requests a domain
already fully granted. Killed by a new row rather than recorded as equivalent.
Found by the mutation pass, not by review.

**Evidence — browser.** Sitting G, predictions pre-registered in
`test/RUNBOOK-2026-09-06-v017.md` and committed before Chrome opened. P1 is the
load-bearing row: a denied domain's chip must re-fire a dialog. If it does not,
this fix reintroduces FINDING-002 and the ruling reverts.

**The selftest proves the set arithmetic and nothing else.** It cannot show
what Chrome does with the result, and it did not catch the original defect
because no row asked what a delete should request.

---

## FINDING-024 — any profile mutation re-requested every remaining legacy
domain — FIXED in v0.1.7

Closed by FINDING-028's fix; see above for the mechanism and the evidence. The
two entries are kept separate because they were raised separately and from
different observations, and a future reader tracing either one should find the
other rather than a redirect.

The user-facing statement sitting C established is unchanged by this fix and
still worth carrying: a same-session-approved origin cannot be fully revoked by
deleting or re-importing its profile — access returns without a prompt —
whereas a never-approved or denied origin always prompts. That is Chrome's
per-origin approval cache, not a HeaderWright defect. What v0.1.7 changes is
that HeaderWright no longer TRIGGERS that silent re-acquisition from mutations
the user did not frame as a grant.

## FINDING-032 — the selftest's source-text scans cannot tell a use from a mention

**Version:** raised against v0.1.6 (`0481ff8`). Test suite only — no extension
code changes, so this is not by itself a release.
**Severity:** medium — one demonstrated FALSE PASS on the FINDING-022 tripwire,
and one demonstrated false alarm. Nothing user-facing.

**Symptom.** Every check from "popup.js references at least a dozen element ids"
down through the eight FINDING-022 containment checks is a regex over the raw
text of `popup.js` and `popup.html`. None of them excludes comments. Two mutants
taken on the shipped v0.1.6 tree:

- **False PASS, the direction that costs something.** Delete `overflow-y: auto`
  and `min-height: 0` from the `main` rule — FINDING-022's fix, removed — and
  add a CSS comment reading
  `/* FINDING-022: the scrolling region is main { overflow-y: auto; min-height: 0; } */`.
  Suite: **273/273, exit 0.** The two checks written to stop that exact
  regression returning silently both read the comment and passed. The popup no
  longer contains its list; nothing in the suite says so.
- **False alarm.** Add one line to the existing CSS comment above the `body`
  rule documenting the rejected form verbatim —
  `The rejected form was, verbatim: body { max-height: min(600px, 100vh); }` —
  and change no declaration. Suite: **1 of 273 FAILED, exit 1**, on
  `F022: the body cap uses NO viewport unit`. A guard firing on its own
  explanation, which is how a check gets called noisy and dropped.

**Cause.** reqtrail lesson 1, arriving here unmodified: a pattern match cannot
tell a use from a mention. The negative check (`NO viewport unit`) is the one
that fires on documentation; the positive checks (`main is the scrolling
region`, `main can shrink below its content`) are the ones a mention satisfies.
Both directions were live in the same file at the same time. The suite's own
header says these checks "read the stylesheet as text" — the defect is not that
they do, it is that nothing bounded what text they read.

**Not caught by the v0.1.6 mutation pass, and the reason is worth keeping.**
That pass planted defects in the *product*. These two mutants plant a defect in
the product and a *comment* in the same file, which is a shape the pass did not
have. Lesson 5 — check the component doing the checking.

**Fix.** Strip comments once, at the point of reading, so no individual check
has to remember to: a JS comment stripper that skips over string and template
literals, `<!-- -->` removal for the markup, and `/* */` removal for the
extracted `<style>` block. `test/selftest.mjs` only, two hunks, ~35 lines
including the comment. **Strings are deliberately NOT stripped** — the element
ids and class names being scanned live in string literals and are the thing
being looked for.

**Evidence.** Both mutants re-run against the patched suite: the false-alarm
mutant goes GREEN (273/273, exit 0), the FINDING-022 regression mutant goes RED
(2 of 273 FAILED, exit 1) naming `main is the scrolling region` and `main can
shrink below its content`. Clean tree stays at 273/273, so **EXPECTED_CHECKS is
unchanged and the count tripwire is untouched**.

**The instrument was mutated too.** An over-aggressive stripper that also
removes string literals was planted: **6 checks FAIL**, led by
`popup.js references at least a dozen element ids (the scan works)`. The two
"the scan works" floor checks that already existed are what covers this, and
they are now load-bearing rather than decorative.

**Committed as `test/mutate-scans.py`**, in the shape of
`test/mutate-collisions.py` with one difference stated at the top of the file:
the column is `expect`, not `fails`. Two of the four mutants are planted
COMMENTS with the product unchanged, and for those the correct outcome is zero
failures. A runner whose only verdict is "did anything fail" cannot score them.
The fourth mutant removes the strip itself and scores 0 on a clean tree, which
is why this survived three releases.

**One correction taken during the run.** The instrument mutant was first
recorded as 7 failing checks. It is 6 — the first count came from
`grep -c FAIL`, which also matches the `n of 273 checks FAILED` summary line.
Found by the mutation script disagreeing with the number written down, which is
the only reason it was found at all.

**Known limitation, stated at the check.** The stripper is character-scanning,
not a parser: a regex literal containing `//` or `/*` would be mangled.
`popup.js` contains no regex literals today (verified 2026-09-06); if one is
ever added, the floor checks above fail loudly rather than silently.

## FINDING-033 — neither test server serves the `index.mjs` its page loads

**Version:** raised against v0.2.0 candidate (`08639fc`). Test instruments only —
no `extension/` code involved, so this is not by itself a release.
**Severity:** high for the v0.2.0 sitting — it cost eleven of the eighteen
pre-registered rows. Nothing user-facing.

**Symptom.** Both oracle pages render their prose and their buttons, and neither
can measure anything. Observed in a browser on 2026-09-16, the first sitting in
which either page was opened:

- `http://hw.test:8790/` → `GET http://hw.test:8790/index.mjs` **404 (Not
  Found)**, `net::ERR_ABORTED`. The Measure button does nothing when clicked.
- `http://hw.test:8787/` → `GET http://hw.test:8787/index.mjs` **404 (Not
  Found)**. Both *Measure — CORS case* and *Measure — plain case* do nothing.

The module never loads, so no handler is ever bound. A user clicking Measure
gets silence, not an error.

**Cause.** `test/initiator/index.html` and `test/oracle/index.html` both end with
`<script type="module" src="./index.mjs"></script>`, and neither server has a
route for that path:

- `test/initiator/server.mjs` routes `/echo`, `/` and `/index.html`, then falls
  through to a 404.
- `test/oracle/server.mjs` routes `/`, `/index.html`, `/diff.mjs`, `/echo` and
  `/sent`, then falls through to a 404.

`diff.mjs` has a route because it predates the split. The 09-15 commits that
extracted page logic into a new `index.mjs` in **both** instruments added a route
for **neither**. One refactor, two instruments, the same omission.

**Why every gate missed it, which is the part worth keeping.** `oracle-selfcheck`
and `initiator-selfcheck` both PASS on the tree that cannot serve these files —
440 checks, 104 mutation scenarios, 7 gates, all green at `08639fc` before and
after the sitting. The selfchecks verify the **file**: it parses, it exports what
it should, its pure functions behave. Nothing asks the **server** for it over
HTTP. The gate proves the instrument's parts are correct and never proves the
instrument assembles, which is the same gap in a different costume as
FINDING-032 — lesson 5, check the component doing the checking.

**Fix — APPLIED in `307caf8` and `2030a2e` (2026-09-19).** Two parts, because the
route alone would have left the next added asset in exactly this position:

- **The route.** `/index.mjs` added to `test/oracle/server.mjs` and
  `test/initiator/server.mjs`, mirroring the existing `/diff.mjs` handler.
- **The gate.** Both selfchecks now fetch `/` over HTTP, extract every `./…`
  reference from the **served** HTML, fetch each one, and assert 200 plus a
  JavaScript content type. Expressed as **one row per assertion, not per asset**,
  so the tripwire count does not move when an asset is added;
  `EXPECTED_ROWS` in `test/oracle/selfcheck.mjs` goes 7 → 10. An empty reference
  list would satisfy both rows vacuously, so `refs.length > 0` is asserted with
  them.

**Residual, flagged and NOT fixed.** The `tree:` line reads its check count from
`EXPECTED_CHECKS` in `test/selftest.mjs` alone, so neither selfcheck's rows have
ever been counted in it — including the three new ones. The line understates the
suite, and on 2026-09-16 it understated it in the direction that made "seven
gates, 440 checks" sound broader than it was. Changing what `verify.mjs` tallies
is a separate decision from this fix.

**Evidence — the cost.** `test/RUNBOOK-2026-09-13-v020.md`, rows A2, B1, B2, B3,
C7, C8, C9, C10, C11 and the optional row — all NOT RUN, instrument defective.
The consequence worth naming: `test/initiator/` is the only instrument that can
observe HW-V6-01, and **it had never worked in a browser.** The defect was
therefore invisible to this project's entire automated surface, and HW-V6-01
remains ruled but unobserved until those rows are re-run.

**Evidence — the fix fails on the defect it was written for.** Each mutant
planted on the fixed tree and `node test/verify.mjs` re-run:

- **Oracle `/index.mjs` route deleted** → `oracle-selfcheck FAIL`, on
  `every asset the page references is served` and
  `every module is served as JavaScript`.
- **Initiator `/index.mjs` route deleted** → `initiator-selfcheck FAIL`, naming
  `[{"ref":"index.mjs","status":404,"type":"text/plain"}]`.

Clean tree: all seven gates PASS. A gate that cannot fail on its own defect is
what let this through in the first place, so the mutation pass is the evidence,
not the green run.

## FINDING-034 — `__TARGET_ORIGIN__` is substituted once, not twice

**Version:** raised against v0.2.0 candidate (`08639fc`). Test instruments only.
**Severity:** low — cosmetic, and confined to the initiator page's explanatory
text. It does not affect what gets measured.

**Symptom.** On `http://hw.test:8790/`, the "Same-origin control" bullet renders
the literal placeholder `__TARGET_ORIGIN__` instead of an origin. The
cross-origin bullet above it interpolates correctly. The page therefore instructs
the reader to "open this page on `__TARGET_ORIGIN__`".

**Cause.** `test/initiator/index.html` contains `__TARGET_ORIGIN__` twice, at
lines 33 and 52. `test/initiator/server.mjs` injects with
`html.replace("__TARGET_ORIGIN__", ...)` — `String.prototype.replace` with a
string pattern replaces only the first occurrence. Line 33 was substituted; line
52 kept the literal. `__INITIATOR_ORIGIN__` and `__THIS_HOST__` are injected the
same way and are single-occurrence today, so they are correct by luck rather than
by construction.

**Fix — APPLIED in `307caf8` and `2030a2e` (2026-09-19).** `replaceAll` for all
three tokens, and after injection the server matches `__[A-Z][A-Z_]*__` against
the result: if anything survives, it responds **500 naming the token** instead of
serving the page. A placeholder nobody wired up is a bug in the page's
instructions, and the reader is the last one who should find it. That covers both
the repeat-occurrence case and a future placeholder added to the HTML without
being added to the injection list. `test/initiator/selfcheck.mjs` asserts it as a
fourth row, `no unsubstituted placeholder reaches the reader`.

**Evidence.** Observed on screen during the 2026-09-16 sitting, in the same page
load that exposed FINDING-033. Found by reading the rendered page, not by any
gate — at the time, no check looked at served output.

**Mutation evidence.** `replaceAll` reverted to `replace` on the fixed tree →
`initiator-selfcheck FAIL` on three rows: `the page itself is served — status
500`, `every asset the page references is served — no assets found in the served
HTML`, and `no unsubstituted placeholder reaches the reader — __TARGET_ORIGIN__`.
The 500 is the server refusing to serve the defective page, so the regression
surfaces twice over: the guard fires, and the page it guards stops loading.


---

## Open

**FINDING-029 — the header name is echoed in canonical form, not as typed.**
Observed as OBS-E7, twice. A profile seeded with `X-Test` produces a card
marker reading `"x-test"`, and the SAVE REFUSAL reads `"x-test"` while the form
field directly above still shows `X-Test` as the user typed it.

Lowercasing for COMPARISON is correct and is why collisions are detected at
all. Echoing the canonical form back is the defect: a message quoting a header
the user did not write is harder to match against their own configuration, and
in the save-refusal case the contradiction is visible in one screenshot.

Small, and the fix is not obviously safe: the message would need the ORIGINAL
casing carried alongside the canonical form, and `findCollisions()` currently
has no reason to retain it. Whether to thread it through or re-derive it at the
message site is the open question.

**FINDING-030 — every transient message renders inside the scrolling region,
with no cue that the popup continues below.** **RESCOPED 2026-09-07 on sitting
G evidence.** The original title is kept because it is how the finding was
raised and how it will be searched for:

> **FINDING-030 — the delete confirmation lands below the fold with no cue.**

The delete confirmation is one surface of several, not the finding.

**Five independent sightings in sitting G**, four of them unprompted, by an
operator doing something else at the time:

1. **Delete confirmation**, during P3. Operator's wording, kept: *"when I delete
   the delete confirm button remains hidden. So to a user it will look like
   nothing happened."*
2. **Import confirmation**, Part 1 step 5 — and this one **cost a test**. The
   Replace button was never clicked, so the export→import→export round trip was
   taken against an unchanged config and the diff was empty by construction.
   A vacuous pass, caught only because the profile count was interrogated.
3. **Import result message**, Part 6.
4. **Part 9 step 3**, the formal row, at eight profiles.
5. **Part 14 step 3**, at a stated profile count with two collision markers on
   screen.

**Structural cause.** `header` and `footer#status-line` are `flex: none`
siblings of `main` and are pinned. Everything else lives inside `main`, which is
`flex: 1 1 auto; overflow-y: auto` — the profile list, the Add profile / Export
/ Import row, **and both `#import-confirm` and `#delete-confirm`**. The only
pinned surface below the list is the status bar, and per OBS-E3 it reads as the
end of the popup.

**NOT A REGRESSION, and the distinction matters for whoever fixes it.** Before
v0.1.6 the popup grew to Chrome's ceiling and then scrolled bodily, so the
confirmation was also off-screen. What changed is that the pinned footer now
sits flush at the bottom and READS as the end of the popup. **The defect is the
missing cue, not the position.**

**TWO INDEPENDENT PROBLEMS, and no single change closes both.**

*The action row.* Add profile / Export / Import scroll away with the list. The
operator proposed pinning them as the status row is pinned — structurally the
same one-line move that fixed FINDING-022. Real improvement; costs permanent
vertical space in a 600px popup, which is what FINDING-022 was about.

*The confirmations.* `#import-confirm` and `#delete-confirm` sit BELOW the list
inside `main`. **Pinning the action row leaves both exactly where they are.**
Three candidate shapes, not equivalent and not yet chosen: scroll the
confirmation into view, render it adjacent to the profile it concerns, or make
it modal. The one-line `scrollIntoView()` is new behaviour under the patch
policy.

**Ruled 2026-09-07: NOT in v0.1.7, and to be taken in the next release.** A UI
change mid-sitting invalidates the build every prior row was scored against, and
v0.1.7 was already code-complete when the fifth sighting landed. The evidence
above is what the fix should be designed against — in particular sighting 2,
which shows the defect is not merely confusing but capable of silently
invalidating a verification row.

**FINDING-031 — the master toggle's label is not associated with its input.**
Chrome's Issues panel, informational: the `.toggle` `<label>` wraps its
`<input>` without a `for` attribute, so a screen reader may not announce the
primary control. Not a regression and not raised by v0.1.6. Accessibility,
small, and the first such item recorded for this project.

**FINDING-027 — a colliding configuration exports but cannot be re-imported.**
`serializeProfiles()` does not validate. `parseProfilesFile()` now refuses
collisions. So v0.1.5 can produce a file it will not accept, and the export
button offers no warning.

The path that matters is the one a user is most likely to take: upgrading from
v0.1.4 into a collision created by FINDING-018's enlarged surface, seeing two
red markers, and clicking Export — the obvious move when something looks wrong.
The resulting file will not load back.

Observed as OBS-D8.

It is recoverable. The refusal names the header and the other profile, the
configuration is still in storage, and editing either profile clears it. But
the import model's contract is that the file is the config, and a
configuration that exports and will not import is an asymmetry in it.

Not obviously a bug, which is why it is recorded rather than fixed. Three
shapes are available and they are not equivalent: refuse the export (loses the
user's data-rescue path at the worst moment), warn on export and write the file
anyway (honest, and the file still fails later), or accept colliding files on
import and let the build path skip them (consistent with how an upgraded
install is already treated, and it removes the asymmetry entirely). The third
is the most coherent and is also the largest change, since it moves import from
refusing to marking. Needs a decision entry before any of them is built.

**Fixed in v0.2.4 (s5, 2026-10-10 in UTC and CT alike; AR-16, ruled S5-D1): the export is
refused.** The first shape above, decided as a portable config: Export refuses
any set Import would refuse (a collision, a duplicated id, more than 5,000
profiles), in the importer's order, with a sentence that names the cause and
the way out, and makes no file. Import is unchanged, and there is no second,
unchecked kind of file. The rescue path this entry worried about is the
editor: the collision can be resolved there, then exported. Checks 50–62 of
`test/PREDICTIONS-2026-10-09-s5.md`, and Chromium 141 refused a colliding
export with no file (§6, C14). Browser evidence on Chrome is owed to the s5
sitting.

**Browser evidence, 2026-10-12 (the s5 sitting, `test/RUNBOOK-2026-10-10-s5.md`,
Chrome 154.0.8037.98, profile `hw-s5`; every counted prediction held).** With a
colliding pair stored, Export showed the refusal word for word and made no
file: `chrome://downloads` stayed empty and `~/Downloads` gained nothing. With
one of the pair deleted, Export downloaded the file. AR-16 is `verified`.

**FINDING-025 — `originsForDomain()` requests a redundant pattern.**
`*://*.host/*` subsumes `*://host/*`. Confirmed at every layer:
`permissions.contains()` on the apex returns true with only the wildcard held;
`reconcileGrants()` opens no dialog for a profile on the apex; and the header
applies on both apex and subdomain on the wire. Evidence in
`test/EVIDENCE.md`, "Follow-up: wildcard subsumption".

Not a correctness defect — coverage is right either way, and FINDING-018's fix
is unaffected. The cost is a permission dialog one clause longer than it needs
to be ("Read and change your data on all hw.test sites and hw.test" versus
"...on all hw.test sites"), which for an extension whose thesis is permission
minimalism is worth removing. It also simplifies `heldOrigins`, which currently
tracks a distinction that does not exist in Chrome's coverage model.

The direction is untested: nothing establishes whether an apex-only grant
covers subdomains, and FINDING-018 implies it does not. Verify before
simplifying — the redundancy runs one way, and treating the two patterns as
interchangeable would re-introduce FINDING-018.

**FINDING-035 — WITHDRAWN 2026-09-20. Response-side `remove` was never broken.
Both sightings were the same operator error, reproduced.** Raised against the
v0.2.0 candidate (`58889bb`) in browser sitting 2, 2026-09-19, and carried
through two titles before it fell:

1. "response-side `remove` is accepted, stored, held by Chrome, and never
   applied" — falsified 2026-09-20 morning by E1 and E3, which removed the
   header from the wire.
2. "a response-side `set` suppresses every later `remove` in the same rule,
   including on a different header" — falsified 2026-09-20 afternoon by E4,
   which was C8's exact shape with the prediction committed in advance and
   removed the header anyway.

**Both titles are kept because what they claimed is the record.** The second
survived three reads and was written into this file as established. It was
killed by the first preregistered prediction anyone made against it.

**What the two original sightings actually were: UNDER-DETERMINED between two
product defects, and the choice between them is not settled.** Two mechanisms
in HeaderWright can each leave the operator believing a rule holds something it
does not, and each reproduces C8's numbers exactly:

- **FINDING-040** — the operation dropdown left on its `set` default with the
  intended operation typed into the VALUE field. Reproduced deliberately in E5
  and accidentally twice on 2026-09-20.
- **FINDING-042** — an in-progress edit discarded silently when the popup loses
  focus, which is what OPENING DEVTOOLS does. Confirmed 2026-09-20 by adding a
  row, opening the service worker console, and finding the rule unchanged and
  the row gone on reopen.

**E5 proved less than it first appeared.** It showed that ONE legal entry
reproduces C8's verdict line; it did not show that is what happened. The value
it used, `present`, was chosen because it reproduces C8's output — reasoning
backwards from the answer. `remove` typed into a value box is a natural slip
and was made twice in a day; `present` typed there is not natural at all.
FINDING-042 needs no improbable typing and fits the numbers just as well.

**Both explanations require C8's `getDynamicRules()` claim to be false**, which
is the part that does not vary. Under 040 the read would have shown
`operation: "set"` with a value; under 042 it would have shown no
`X-HW-Removable` entry at all. C8's Observed block reports neither.

**E5 reproduced C8 exactly, from a mis-built entry, with the prediction
committed first.** `responseHeaders` = `{X-HW-Oracle, set, rewritten}` at index
0 and **`{X-HW-Removable, set, "present"}`** at index 1, verified by
`getDynamicRules()` before the press. Result: `1 changed, 0 removed, 0 added`,
`x-hw-oracle` baseline → `rewritten`, `x-hw-removable` `present` → `present`.
That is C8's verdict line and all three of its table rows, byte for byte.

A `set` writing the value the fixture already sends is indistinguishable on the
wire from a removal that did not happen: the header arrives as `present`, the
diff reports no change, and the counter reads 1 because only `x-hw-oracle`
moved. **A `remove` entry that never reached storage produces the identical
reading**, which is why E5 confirms a possibility rather than a cause.

**Why the mis-build is the better explanation than a Chrome defect.** It was
produced TWICE on 2026-09-20 without anyone trying — once in the morning E1
attempt and once in the afternoon C8-build-path attempt — on a `popup.js`
byte-identical to sitting 2's. `git diff 58889bb HEAD -- extension/` returns
`manifest.json` alone, changed only in `name` and `description`, so every
behavioural file the browser loaded on 2026-09-19 is the file it loaded on
2026-09-20. The failure mode was available on the day, in exactly this form.

**What stands against it, stated rather than buried.** C8's Observed block
claims `getDynamicRules()` returned `operation: "remove"` with no stray value.
That claim and the four 2026-09-20 reads cannot both be true. The claim is the
weaker evidence: C9 sequence 4's own Observed line already records that its
stored state was not re-verified before the read, the morning's voided E1 press
went ahead on a `ReferenceError` from a bare `getDynamicRules()`, and the
afternoon's voided press was caught only because the pre-read ran. A
verification that is claimed and a verification that is performed are not the
same artifact, and this file cannot now distinguish them for C8.

**Response-side `remove` works.** Four reads on 2026-09-20 removed the header:
E1 (alone, at index 0), E3 (index 0 ahead of a `set`), E4 (index 1 behind a
`set` — C8's shape), and a rebuild of C8's three-save build path. Repeated
presses on an unchanged rule gave identical results, so the behaviour is
deterministic on a given state.

**Chrome is not implicated, and no bug report should be filed.** Every read was
on Chrome 153.0.8010.48 (arm64), macOS 26.5.2, extension
`khjeofpciphjaclledledepfppaiicnf`, profile `Profile 15` — the same build,
machine and profile as sitting 2. The divergence-from-documentation claim this
entry made on 2026-09-20 morning, that suppression is per-rule rather than
per-header, rests entirely on C8 and is withdrawn with it.

**This entry no longer blocks the v0.2.0 tag.** FINDING-040 does.

**THE SITTING-2 EXPORT WAS RECOVERED, 2026-09-20 evening, after being called
unrecoverable in this file.** `test/fixtures/sitting-2-post-c11-probe-state.json`,
sha256 `ff7a6a45a8d0c58d1626be9f586103d02b59569c7e77bf9eb6db347218a6a95e`,
matching the value recorded on 09-19. It had been sitting untracked on disk at
exactly the cited path the whole time and surfaced in a routine
`git status --porcelain`. Now committed.

**What it shows, and what it does NOT settle.** `probe` holds exactly two
header entries at the end of sitting 2: `X-HW-Probe` set/`present`, and
`X-HW-Oracle` set/`side: response` carrying C11's payload. **There is no
`X-HW-Removable` entry of any kind** — not a `remove`, not a mis-built `set`.
So the row C8 was read against was absent from stored state by the end of that
sitting.

That is consistent with FINDING-042 (an edit that never landed) and equally
consistent with C11 having simply overwritten the profile afterwards. **It does
not separate 040 from 042**, and it cannot: the export records the END of the
sitting, and C11 ran after C8. It does confirm one thing nobody had checked —
that stored state did not drift between sittings, since this file matches what
`getDynamicRules()` returned on 2026-09-20 morning before any edit.

**The error worth keeping.** "Unrecoverable" was inferred from the fact that
nobody had looked, not from any check. Storage was overwritten — true. The
exported file was gone — never tested. One `ls` would have settled it, and the
claim was written into this file twice before one was run. Same class as C8's
claimed-but-unperformed verification, which is the defect this very entry is
about.

Evidence: `test/RUNBOOK-2026-09-20-2-e4-request-side.md`, rows E4 and E5 and
the void block between them; `test/RUNBOOK-2026-09-20-f035.md`, rows E1, E2, E3
and its falsification banner; `test/RUNBOOK-2026-09-13-v020.md`, rows C8 and C9
sequence 4, now believed to be mis-built;
`test/fixtures/sitting-2-post-c11-probe-state.json`.
**FINDING-036 — a `set` following an `append` on the same header does not
apply.** Raised against `58889bb`, 2026-09-19, as C9 sequence 2, on
`x-forwarded-for` read via `/echo`. Three request-side sequences were measured.
`set alpha` then `append bravo` produced `alpha, bravo`, as predicted. `append
alpha` then `append bravo` produced `alpha, bravo`, as predicted. **`append
bravo` then `set alpha` produced `bravo`** where `alpha` was predicted — the
later `set` neither overwrote nor combined, it was discarded.

The setup was verified before the read, which is what makes the result
trustworthy: `getDynamicRules()` confirmed `requestHeaders[1] =
{X-Forwarded-For, append, bravo}` and `requestHeaders[2] = {X-Forwarded-For,
set, alpha}` — the specified order, in storage, before the navigation. The name
appears ONCE in `req.rawHeaders`, so Chrome combined rather than repeating.

**The mechanism may be documented Chrome behaviour, and that does not rescue
the claim.** `handoffs/headerwright/ROADMAP-v0.2plus.md` §v0.2.1 already records
the precedence interaction — once a rule has appended to a header, `set` and
`remove` behave differently than on an untouched one. If that also governs two
entries inside one rule's array, Chrome is working as specified. What fails
either way is the PROJECT's claim, stated in the C9 row: that repeated entries
on one header have their array order preserved on the wire. Two of three
sequences satisfy it; the one where a `set` follows an `append` does not. The
claim as written is too strong regardless of which side the mechanism sits on.

Not to be conflated with FINDING-035, whose second sighting is a `remove`
following a `set` on the response side. Whether they share a mechanism is
unknown and should not be assumed from their adjacency.

**CONFIRMED 2026-09-20 by re-reading, and it is the only thing from the 09-19
sitting that survived one.** `test/RUNBOOK-2026-09-20-3-f036.md`, rows S1, S2
and S3, on Chrome 153.0.8010.48 (arm64), macOS 26.5.2, `Profile 15`, tree
`988a1c7`. Every row verified with `getDynamicRules()` immediately before the
navigation and untouched after.

| row | one rule, one `requestHeaders` array | wire |
| --- | --- | --- |
| S1 | `set alpha` alone | `alpha` |
| S2 | `append bravo`, then `set alpha` | **`bravo`** — the `set` discarded |
| S3 | `set alpha`, then `append bravo` | `alpha, bravo` — both applied |

**The FINDING-042 explanation was tested and rejected.** This entry was
re-read because C9 sequence 2 could have been an edit that never reached
storage — which would produce `bravo` with no Chrome anomaly at all, and which
is what C8 turned out to be. It was not: both entries were verifiably in
storage when the request went out. Chrome received the `set` and did not apply
it.

**S1 had never been run in the project's history**, and it is what makes S2
clean. Without it, `bravo` is equally consistent with "a plain `set` on this
header never reaches the wire". C9 only ever measured this header in
combination.

**The asymmetry is the finding.** Same two operations, same header, same
values; array order alone decides between `bravo` and `alpha, bravo`.

Live state at the end of the sitting:
`test/fixtures/2026-09-20-s3-request-side-state.json`, sha256
`7e68d1889fe89085fb83a2c85e6ce71bd0dfb839612d8d3ac058c40173f50233`.

**Not a HeaderWright defect.** The mechanism is very likely documented Chrome
behaviour. What fails is this project's CLAIM, and the correction is a sentence
rather than a code change. `buildRules()` needs nothing.

**UPDATE 2026-09-20, twice in one day.** An earlier update here proposed that
this entry and FINDING-035 might be one mechanism, on the strength of a shared
shape: an earlier array entry suppressing a later one. **That is withdrawn
along with 035 itself.** There is no response-side suppression to share a
mechanism with — 035's two sightings were mis-built entries (FINDING-040), and
response-side `remove` applies in every position tested.

**This entry stands on its own evidence and is now the only sighting of its
kind.** It was read from `req.rawHeaders` via a navigation, its stored array
was quoted, and `append`-then-`set` on ONE header is the combination Chrome's
own precedence documents as disallowed — so unlike 035 it does not require
Chrome to be misbehaving to be true.

**But it has not been re-verified since 035 fell, and it was built in the same
sitting, in the same popup, by the same hand.** The mis-build that produced C8
would produce this entry's sighting too: an `append` row whose operation
dropdown was left on `set` with `alpha` typed in the value field is
indistinguishable in the result from a `set` that was suppressed. **Re-read it
before believing it.** The registered rows R1 and R2 in
`test/RUNBOOK-2026-09-20-2-e4-request-side.md` were written to test a
shared-mechanism hypothesis that no longer exists; what the request side needs
now is a plain reproduction of C9 sequence 2 with the stored array verified
before the press.

Also observed in passing: **the popup offers no way to reorder header entries.**
Changing the order required editing operation and value on both rows in place.
For a feature whose correctness claim is about array order, the absence of a
reorder control is worth a decision entry of its own.

Evidence: `test/RUNBOOK-2026-09-13-v020.md`, C9 table and sitting 2 Observed
block; `/echo` reads at ids `1789854983120`, `1789855270022`, `1789855452306`.
No fix, no selftest name, no SMOKE part.

**FINDING-037 — every gate can be green while the instrument serving the
browser is a different build.** Raised 2026-09-19 at the start of browser
sitting 2. Test instruments only, and high severity for any sitting: it is the
third time this project has lost time to a gap between what a gate checks and
what the browser talks to.

`http://hw.test:8787/` rendered, `GET http://hw.test:8787/index.mjs` returned
**404**, and both Measure buttons were inert — FINDING-033's exact signature,
after FINDING-033 was fixed, while `node test/verify.mjs` on the same clone
printed `tree: 440 checks, 104 mutation scenarios, 7 gates`, all seven PASS,
`oracle-selfcheck` included. Re-derived rather than inferred: `lsof` gave node
PID 13411 listening on 127.0.0.1:8787; `git rev-parse HEAD` gave
`58889bbf8ef259c1939ad483cd5b77a6b4665e9c`; `grep` found the `/index.mjs` route
present at lines 119-120 of `test/oracle/server.mjs`; `curl` returned 404 on
both `hw.test` and `127.0.0.1`. The route was in the file and absent from the
running process.

**Cause.** `server.mjs` is evaluated once at startup. PID 13411 was serving a
tree predating the route, and a later `git pull` cannot reach a process already
running. Killing it and restarting from `~/headerwright` cleared the 404, and
C7 measured on the next attempt.

**Why the gate could not have caught it, which is the part worth keeping.**
`test/verify.mjs` line 158 runs `oracle-selfcheck` by SPAWNING ITS OWN server
from the current tree on port **8788**, and `initiator-selfcheck` does the same
on **8789**. The browser talks to **8787** and **8790**. The selfchecks prove
the tree's server code serves what the page references, and prove nothing about
the process answering the browser. FINDING-033 was a gate verifying the FILE
rather than the SERVED ROUTE; its fix verifies the served route OF A SERVER IT
STARTS ITSELF. The gap moved from file-versus-route to route-versus-process and
was not closed — the same gap in a third costume, after FINDING-032 (lesson 5,
check the component doing the checking) and FINDING-033.

**No fix. Direction only, none ruled.** A sitting precondition that curls every
referenced asset against the LIVE ports before Chrome opens, rather than against
a spawned server — cheap, and it would have caught this in seconds. Or a build
identifier the running server reports, a `/whoami` route returning the sha or
mtime of its own source, so the process can be compared to `git rev-parse HEAD`
rather than assumed equal to it. Or making the selfchecks refuse to spawn when
the target port is already bound, so a stale process produces a gate failure
instead of a silent second server.

Carried forward from FINDING-033 and still not fixed: the `tree:` line reads its
count from `EXPECTED_CHECKS` in `test/selftest.mjs` alone, so no selfcheck row
has ever been counted in it.

**Provenance NOT captured.** PID 13411 was killed before `ps -o lstart` and
`lsof -d cwd` were run, so whether it predated the pull or came from a different
checkout cannot now be established. Recorded as missing rather than
reconstructed; the 404 alongside a green `oracle-selfcheck` is the load-bearing
evidence and does not depend on it.

**FIX, 2026-09-20. The second and third directions above, both taken; the first
declined.** Curling every referenced asset against the live ports was the cheap
option and it is the one that would have gone stale — a hand-maintained list of
assets in a runbook is the same artifact class as the hand-maintained counts
this project has already been burned by twice.

`test/instrument-stamp.mjs` hashes the files an instrument serves AT STARTUP,
which is the whole point: `server.mjs` is evaluated once, so the stamp inherits
exactly the staleness the process has. Both servers freeze that digest and serve
it at `/whoami`, with per-file hashes so a mismatch names the file rather than
just asserting one. The body also carries `pid` and `started`, because this
entry's own provenance paragraph records a process killed before it could be
identified; a process that reports its own pid and start time cannot take that
answer to the grave.

`test/preflight.mjs` is the caller and the new before-Chrome command. Four
checks per instrument, in order: reachable and identifying itself; its startup
digest equals the files on disk right now; **its own selfcheck passes against
THAT process rather than against a freshly spawned sibling**; and the hostnames
the browser will type resolve to that same pid.

**The fourth check exists because of a costume this entry did not name.** Both
selfchecks dial `127.0.0.1` with a spoofed `Host` header, so a hostname missing
from `/etc/hosts` is invisible to every gate and fatal to the browser, which
does a real lookup. Sitting 2 found both fixture entries absent on a machine
whose runbook called them "assumed present"; on 2026-09-20 a curl to `hw.test`
returned `000` and the hosts file had to be ruled out by hand. Route-versus-
process has a sibling in route-versus-resolution.

**NOT a gate in `test/verify.mjs`, deliberately.** It needs running servers and
a hosts file, neither of which exists in CI, and a gate that skips is a gate
that lies. The isolation that stops a stray process from faking a pass in
`verify.mjs` is the same isolation that stops a pass there from meaning anything
about the process the browser uses — a gate cannot test a process it does not
own. `verify.mjs` now says so in its green line and points at `preflight.mjs`.

**Evidence: two mutants, both run 2026-09-20.** Appending a line to
`test/oracle/index.mjs` without restarting the server — this finding's exact
scenario — produced `oracle-selfcheck` **13/13 PASS against the stale process**
while preflight failed with `running bbf78ddbddf8, on disk 33f5d4c08fa0,
differs in: index.mjs`. Removing `hw.test` from `/etc/hosts` produced
**13/13 rows passed** from the selfcheck and a preflight failure naming the
missing hosts entry. In both, the gate the project already had stayed green on
a state that would have cost the sitting.

**Still not fixed, carried forward again:** the `tree:` line reads its count
from `EXPECTED_CHECKS` in `test/selftest.mjs` alone, so no selfcheck row has
ever been counted in it — the oracle selfcheck moving 10 rows to 13 did not
move the printed total. Named here so it is not mistaken for closed by this
entry.

**FINDING-038 — editing one profile's domain list changes an untouched
profile's behaviour on the wire.** Raised against `58889bb`, 2026-09-19, across
rows B1, B2 and B3. **Not a DNR defect**; a candidate for reclassification as a
UI decision rather than a finding.

Two profiles, `legacy` and `probe`, both targeting `hw.test` only. Editing ONLY
`probe`'s domain list switched `legacy`'s rule on and off cross-origin, read
from `allReceivedNames` on the initiator page at `http://nothw.test:8790/`. With
only `hw.test` granted, both `x-hw-probe` and `x-hw-legacy` were absent. With
`nothw.test` added to `probe`, both were present. With it removed again, both
were absent. `legacy` was never opened, never edited, and never had
`nothw.test` in its domain list.

**The cause is correct behaviour.** A profile's domain list governs what its
rule MATCHES — `condition.requestDomains`, the target. The host grant governs
whether Chrome PERMITS the rule to apply, and Chrome requires permission for
the request URL AND the initiator for everything except navigations. The grant
is held by the EXTENSION, not by a profile, so adding `nothw.test` to `probe`
satisfied the initiator half for every rule in the extension. `testMatchOutcome`
confirms it without touching the wire: with initiator `http://nothw.test:8790`
and url `http://hw.test:8787/echo`, rules 1 and 2 both report matched, identical
to the same-origin call. Matching was never the variable in B1-B3. Permission
was.

**Why it still warrants an entry.** The domain list sits inside a per-profile
editor, with per-profile chips, under the label `Domains` and the help text
*Comma-separated. Subdomains of each domain match too.* Nothing on that surface
indicates that adding a domain there widens what OTHER profiles can do. For an
extension whose thesis is permission minimalism, a control that silently widens
the blast radius beyond the object being edited is a reporting gap even though
the model underneath behaves exactly as FINDING-018 established.

Direction, none ruled: the editor says what a domain addition grants
extension-wide, or the profile list shows which profiles a pending grant change
affects before it is saved, or the chips distinguish matched-and-permitted from
matched-only. All three are decision entries, not patches.

Evidence: `test/RUNBOOK-2026-09-13-v020.md`, rows B1, B2, B3 sitting 2 Observed
blocks, and the optional `testMatchOutcome` row. The on/off/on/off pair is what
makes it a finding rather than one anomalous reading. No fix, no selftest name,
no SMOKE part.

**FINDING-039 — the shipped user-facing copy described a request-only
extension, on the release whose subject is response headers.** Raised
2026-09-20 against `67035ae`. Not found by any gate: it was on screen in a
`chrome://extensions` screenshot taken for an unrelated precondition check, and
noticed there.

**Symptom.** HeaderWright 0.2.0, installed and enabled, displayed
`HeaderWright — Modify HTTP Request Headers` and `Set, append, and remove HTTP
request headers by profile. No webRequest — this extension cannot read your
traffic.` Both strings are user-visible in `chrome://extensions` and in a Chrome
Web Store listing. Wrong twice over: the release adds RESPONSE headers, and
`append` is refused on the response side by `validateHeaderEntry()` in this
release, so an unqualified "set, append, and remove" promises an operation the
product declines.

**Cause.** The same shape as `07d9763`, one file later. When v0.2.0 scope was
ruled, `SCOPE.md` was found stale and corrected; the manifest carries the same
claim and nobody looked. `58889bb` edited this exact file to bump `version` to
`0.2.0` and touched one line — the diff was read and verified, and the two
stale strings four lines away were not in it. **A one-line diff is evidence
about that line, not about the file.** Nothing in the suite read `description`
or `name`; the only manifest checks were `minimum_chrome_version` and the
permission list, added for R6.

**Fix, partial.** `description` corrected to `Set and remove HTTP request and
response headers by profile; append on request only. No webRequest — it cannot
read your traffic.` — 129 characters against Chrome's documented 132 limit.

**`name` was held as a RULING rather than patched, then ruled.** Renaming a
published extension affects store search and any existing link, so it was not
slipped into a defect fix. Ruled 2026-09-20 to `HeaderWright — Modify HTTP
Headers` — one word dropped, brand token kept, 34 characters against Chrome's
documented 75 limit. Alternatives and the reasoning:
`antrixy/project-planning/handoffs/headerwright/decisions-entry-manifest-name.md`.
**This tag blocker is now clear.**

**Evidence — four checks, all derived rather than pinned to prose.** A test
asserting the exact string would pass on any reword including a wrong one, and
would need editing every time the copy improves. These ask whether the copy
agrees with the CODE: two premise checks establish that `profileToRule()` emits
`responseHeaders` and that `validateHeaderEntry()` refuses response-side
`append`, and the copy checks are conditioned on them, so if the product ever
stops doing either the checks relax with it rather than going stale.
`selftest.mjs`, `F039:` prefix. Six checks once the name ruling landed:
`EXPECTED_CHECKS` 440 → 445 for the description pair plus premises, then
445 → 447 for the name pair, each bump in the edit that added its checks. The
pinned string-scan count in `mutate-scans.py` does NOT move — the new checks
read `manifest.json` separately and are untouched by the comment stripper.

The name checks take the same derived form: the name may not describe the
extension as request-side while `profileToRule()` emits `responseHeaders`, and
a name saying BOTH passes. That is deliberate — the check rejects the
request-only CLAIM, not the word "request", so the rejected alternative
`HeaderWright — Modify HTTP Request & Response Headers` would pass if a later
ruling reverses this one. Confirmed by mutation: the old name fails, the
both-sides alternative passes, an over-length name fails the limit check.

**The append-scoping check was too weak in its first draft, and mutation is
what said so.** It asked only that `request` appear after `append`, which the
stale copy `append, and remove HTTP request and response headers` satisfies
while making exactly the false promise — the mutant PASSED. It now demands an
explicit request-only qualifier and is deliberately brittle, the same trade the
oracle page's phase-inversion check makes. Three mutants confirm it: the
original stale description fails two checks, an unscoped `append` alongside
response support fails one, and an over-length description fails the limit
check.

**No SMOKE part.** A browser row would add nothing a source check cannot see,
and the browser is where this was found rather than where it can be prevented.

**FINDING-040 — the popup accepts an operation name typed into the value field,
and the result reads as a platform defect.** Raised 2026-09-20. **This blocks
the v0.2.0 tag.**

**Symptom.** The operation control is a `<select>` defaulting to `set`; the
value control sits immediately beside it. Typing `remove` into the value field
while leaving the dropdown alone yields a stored entry
`{header, operation: "set", value: "remove"}`. It is accepted without
complaint, registered by Chrome without complaint, and applied on the wire
without complaint. The user asked for a removal and got a `set`.

**Why the validator cannot catch it.** `validateHeaderEntry()` is correct here:
`set` with the value `remove` is a legal entry, and a header whose value is
genuinely the string `remove` is a thing a user may want. Nothing in the data
distinguishes intent. The defect is in the control layout and the absence of a
challenge, not in validation.

**Why it is worse than the header-value bug it resembles.** The output looks
plausible. A mis-built `remove` produces either the literal word on the wire
(`x-hw-removable: remove`) or, when the typed value happens to match what the
server already sends, NO VISIBLE DIFFERENCE AT ALL — which reads as "the
operation did not apply". That is how it was mistaken for a Chrome defect for
two sittings, written into this file twice under two mechanisms, and nearly
reported upstream.

**Frequency, measured rather than estimated.** Three occurrences in two
sittings by an operator who knew the control intimately: C8 and C9 sequence 4
(believed), the morning E1 attempt, and the afternoon C8-build-path attempt.
Two of the 2026-09-20 occurrences were unintentional and unprompted.

**What caught it, each time.** Only `getDynamicRules()` read BEFORE the press.
The morning press went ahead after a bare `getDynamicRules()` threw
`ReferenceError: getDynamicRules is not defined` — the namespace prefix was
missing — and produced a void row that looked like data. The afternoon
occurrence was caught by the pre-read and cost nothing. **The verification step
is the entire defence, and it is a habit rather than a mechanism.**

**Not fixed. Three candidate directions, all of them rulings, none obviously
right:**

- **Refuse the smell.** Reject at save time a `set` whose value equals the name
  of another operation. Cheap, catches this exact case, and refuses a legal
  configuration a user may legitimately want. Also does nothing for `set` with
  value `present`, which is how C8 failed — and that is the dangerous variant,
  because it is invisible.
- **Challenge rather than refuse.** A confirmation on the same smell keeps the
  configuration reachable. Adds a modal to a popup whose whole design is
  directness.
- **Change the control.** Make the operation choice explicit before the value
  field is reachable, or default the dropdown to nothing. Costs a click on
  every row, including the overwhelming majority that are `set`.

The invisible variant is the one that cost two sittings, and none of the three
addresses it fully. **No ruling yet; `decisions.md` entry needed before any
patch.**

**No selftest name, no SMOKE part.** A source check cannot see intent, and the
browser is where this manifests. What a gate CAN do is make the pre-read
mandatory rather than habitual — the runbook rows now say "verify before you
press" and that instruction has been skipped once and honoured twice. That gap
is the same class as FINDING-037's, and it is not closed.

**RULED AND FIXED IN CODE 2026-09-21: the registered rule, one line per entry, on every profile card — the
`getDynamicRules()` pre-read moved from the service worker console onto the
card. `extension/lib/readback.js` (new, pure) plus the list render in
`popup.js`. Ruled 2026-09-21 in `antrixy/project-planning` `decisions.md`,
*HeaderWright v0.2.0 — FINDING-040 and FINDING-043*; design and predictions
frozen first in `test/PREDICTIONS-2026-09-21-readback.md`. `selftest.mjs`
`RB:` prefix, 19 checks; M1–M12 in the mutation harnesses. **Browser-unverified
until `SMOKE.md` Part 16 runs.**

**The tag line above is SUPERSEDED.** This entry does not block v0.2.0 on its
own: the `set` default and the three-operation dropdown shipped unchanged in
v0.1.7, and an operator slip is required. FINDING-043 blocks, and the change
that clears 043 covers this entry too. The input-side directions are ranked
in the ruling; none was built. The slip remains possible — what changed is that
its result is now legible on the card without opening DevTools.

**FINDING-041 — the loaded manifest is pinned at load and a `git pull` cannot
reach it; nothing says so.** Raised 2026-09-20 as a by-product of
FINDING-039's fix, under the title "a `git pull` cannot reach the loaded
unpacked extension" — **which was too broad and was corrected the same day by
experiment.**

**Symptom.** After `git pull` to `7e0280e`, `chrome://extensions` showed
`HeaderWright — Modify HTTP Request Headers` with the pre-039 description.
Chrome does not reload an unpacked extension when its files change on disk. The
loaded build was from before the pull and nothing in the browser, the tree or
`preflight.mjs` indicated it.

**This is FINDING-037's shape in a fourth place, and the closest one to the
product.** 032 was file-versus-route; 033 was route-versus-process; 037 was the
instrument processes, now covered by `test/preflight.mjs`; this is the
extension process. A pull reaches the disk. It does not reach the oracle
server, the initiator server, or the loaded extension, and only the first two
are now checked.

**`manifest.version` could not have caught it.** It read `0.2.0` before and
after; the bump landed at `58889bb`, long before. The only reason this was
visible at all is that FINDING-039's fix changed `name`, which gave the project
its first accidental staleness marker for the loaded build: if the card reads
"Request", the build predates 2026-09-20.

**It did no harm on this occasion, and that is luck rather than design.**
`git diff 58889bb HEAD -- extension/` is `manifest.json` alone, changed only in
`name` and `description`, so the loaded binary was behaviourally identical to
the tree. Had `rules.js` or `popup.js` moved in that window, every read of the
afternoon would have been against an unknown build.

**SCOPE CORRECTED BY TWO EXPERIMENTS, 2026-09-20 evening.** The original title
assumed the whole loaded package was pinned. It is not.

1. **Hashing through `fetch(chrome.runtime.getURL(...))`** in the service
   worker console, before and after appending a line to `popup.js` on disk with
   no reload: `popup/popup.js` moved `a07b110c2a18` → `b2e15a84943f` while
   `lib/rules.js`, `lib/draft.js` and `manifest.json` held. The fetch reads
   from disk.
2. **A visible string**, because `fetch()` and the popup's own resource loading
   are different paths through the same layer and the first result was
   suggestive rather than decisive. `+ Add header` was edited to
   `+ Add header!` on disk; the popup was opened without a reload; the button
   showed the `!`. **Popup resources are read from disk when the popup opens.**

So only `manifest.json` is pinned: `chrome.runtime.getManifest()` serves an
in-memory copy taken at load. That is exactly why the card showed the
pre-FINDING-039 name for hours while every other file tracked the tree, and it
is the whole of the defect.

**A claim made on the strength of the original scope was also wrong.** During
FINDING-042's verification the instruction was given that the extension MUST be
reloaded before testing, because `popup.js` had changed. The reload was
harmless and made the manifest current, so that verification stands — but the
requirement was asserted, not established, and experiment 2 shows it was
unnecessary. A reload is needed only when `extension/manifest.json` has moved.

**FIXED 2026-09-20.** `test/preflight.mjs` now prints, before any instrument
check can fail the run, the `name` and `version` that `chrome://extensions`
should show, read from `extension/manifest.json` on disk. It also carries the
warning that the RELOAD arrow is the correct control and **Remove is not** —
Remove destroys `storage.local` and with it every saved profile, which would
have cost the entire sitting-2 state had anyone reached for it today.

**It prints rather than checks, and that is the ceiling.** Nothing outside the
browser can read the loaded manifest. Adding a page or a message channel to the
SHIPPED extension so a test could ask it would be the wrong trade for a product
whose pitch is minimal surface. The comparison is a runbook step by necessity,
and is marked as one rather than dressed up as a gate.

`selftest.mjs`, `F041:` prefix, two checks reading `preflight.mjs` as text —
`preflight.mjs` is not itself a gate, so nothing else would notice if the block
were deleted. `EXPECTED_CHECKS` 464 → 466. **The pinned string-scan count in
`mutate-scans.py` does NOT move**, because these read the file raw and the
comment-stripper mutant never touches them — predicted 17, measured 15, and
the harness was right.

**A third silently-weakened scan, in a check written minutes earlier.** The
first version of the first check matched `/reportExtensionExpectation\(\)/`,
which the function DEFINITION satisfies, so a mutant deleting the CALL SITE
survived it. Now bound to the call. That is three instances in one day — the
`readForm` side scan, the `storage.session` draft scan, and this — and in every
case the check kept passing, which is indistinguishable from it working.
**Only a mutation harness tells the two apart.**

**FINDING-042 — the popup discards in-progress edits when it loses focus, with
no warning, no autosave, and no restore.** Raised 2026-09-20. **This blocks the
v0.2.0 tag**, and it is the more serious of the two editor defects.

**Symptom.** Open a profile for editing, add or change a header row, do not
press Save, then move focus away from the popup — click the page, click
DevTools, click anywhere. Chrome closes the popup. The edit is gone. Reopening
the profile shows the pre-edit state with no indication that anything was
discarded, and `getDynamicRules()` confirms storage never saw it.

**Confirmed directly, not inferred.** A header row was added to `probe` and
left unsaved; the service worker console was opened, which closed the popup;
`getDynamicRules()` returned rule 2 unchanged; reopening the popup showed the
row absent.

**Chrome closing the popup on blur is standard and is not the defect.** The
defect is what HeaderWright does about it: nothing. No dirty-state prompt, no
draft persisted to `storage.session`, no restore on reopen. `f-cancel` is wired
to `showView("list")` and discards as well, which is at least an explicit
action; focus loss discards identically without the user having chosen
anything.

**It is aimed squarely at this project's own verification discipline.** Every
runbook here instructs the operator to verify stored state with
`getDynamicRules()` in the service worker console BEFORE pressing Measure.
Opening that console is precisely the action that destroys an unsaved edit. The
step written to prevent bad data is a step that can silently change what is
being measured.

**Why it is worse than FINDING-040.** 040 requires an operator slip; this
requires only using the tool in the documented way. It also affects ordinary
users, not just testing — anyone who edits a profile and clicks away to check a
site loses the edit. And its output is invisible rather than wrong: the user
believes a change is live, the rule is unchanged, and the wire agrees with the
rule, so nothing anywhere contradicts the user's belief.

**Interaction with FINDING-035, stated plainly.** This is now an equal
candidate with 040 for what happened at C8 and C9 sequence 4, and the two
cannot be separated from the surviving record. Neither can be confirmed; both
are live.

**FIXED 2026-09-20.** `extension/lib/draft.js` (new, pure) snapshots the RAW
form and restores it; `popup.js` persists to `chrome.storage.session` on every
input and change, keyed by profile id, and clears the draft on Save and on
Cancel. Opening the editor for a profile with a draft paints the draft and
shows an inline `Showing unsaved changes — Revert to saved`. The profile's card
in the list carries a quiet `Unsaved changes` marker.

**Ruled before it was built:** the list opens normally and is never hijacked by
a draft. See
`antrixy/project-planning/handoffs/headerwright/decisions-entry-draft-restore.md`.

**The draft is the RAW form, not `readForm()`'s output.** `readForm()`
normalizes domains and drops blank rows because it produces something fit to
SAVE. Restoring that would rewrite the user's typing mid-edit — a quieter
version of this defect. Four selftest checks pin it.

**Keyed by profile rather than one-at-a-time.** The first design kept a single
draft and prompted when the user opened a different profile, which makes the
popup ask a question in order to throw work away. A map has no destructive case
and removes the prompt rather than writing one.

**Written on every event, never on a timer.** The popup dies the instant focus
leaves it and a pending debounce dies with it. **Known limit, stated rather
than implied:** `storage.session.set` is async, so a write dispatched at the
moment the popup closes may not land and the last keystroke or two can still be
lost. Closing that window entirely needs a synchronous storage API, which MV3
does not have.

**The marker only appears when the draft DIFFERS from the saved profile.**
Opening the editor and closing it again leaves a draft identical to storage;
marking that would teach the user to ignore the marker, which is the one thing
it cannot afford.

**Known limit: a draft for a NEW profile gets no marker**, because there is no
card to mark. It is still restored when Add profile is next pressed.

`selftest.mjs`, `F042:` prefix. `EXPECTED_CHECKS` 447 → 464. The pinned
string-scan count in `mutate-scans.py` moves 12 → 15.

**Two checks in this fix were weakened by substring collision, and mutation
found both.** The pre-existing `0.2.0: readForm reads the side control` scan
asked only whether `querySelector(".h-side")` appeared anywhere in `popup.js`;
adding `readFormRaw()` gave it a second place to find that substring, so the
mutant that blanks `readForm`'s side read stopped failing anything.
`mutate-collisions.py` reported it as a ZERO-FAIL mutation on the first run
after the change. Minutes later the same shape appeared in a check written for
THIS fix: `chrome.storage.session` appearing anywhere satisfied it, so a mutant
switching the draft READ to `storage.local` survived. Both are now bound to the
statements they mean.

**The lesson is general and belongs with R15's family.** A bare substring scan
is weakened by any new occurrence anywhere in the file, and the weakening is
SILENT — the check keeps passing, which is what it looks like when it is
working. Only a mutation harness distinguishes the two.

**SMOKE part — verified in the browser 2026-09-20, seven steps, all passed.**
Chrome 153.0.8010.48 (arm64), macOS 26.5.2, `Profile 15`, extension
`khjeofpciphjaclledledepfppaiicnf` reloaded from `6b5a040`. The reload
confirmed itself: the card changed to `HeaderWright — Modify HTTP Headers`,
which is FINDING-039's manifest fix becoming visible for the first time and
FINDING-041's accidental staleness marker doing the job it created.
`module-syntax` moved 21 → 22 files, so `draft.js` was loaded rather than
merely present.

1. Popup opens with NO marker on `probe` when no draft exists.
2. Row added to `probe`, left unsaved.
3. Service worker console opened — **the exact action that produced this
   finding**.
4. Popup reopened: `probe` carries `Unsaved changes — open Edit to resume`.
5. Edit shows the row restored, with `Showing unsaved changes — Revert to
   saved` above the header rows.
6. `Revert to saved` clears the row, the notice and the card marker.
7. The same sequence with `Cancel` discards the draft and clears the marker.

Step 7 covers the Cancel sub-ruling, which was made without escalating: 042 is
about work vanishing without the user CHOOSING it, and Cancel is choosing it.
Step 1 and step 6 cover the marker staying silent when a draft matches storage
— a marker that nags is one people learn to ignore, which is the one thing it
cannot afford.

**Not covered by any gate, and verified by hand only:** that the domains field
restores character-for-character rather than normalized. The four raw
round-trip checks in `selftest.mjs` pin the module's behaviour, but nothing
automated connects the module to the actual `f-domains` input.

**FINDING-043 — the popup's header-name field truncates with no indication, so
a wrong name is indistinguishable from a right one.** Raised 2026-09-20 during
the FINDING-036 re-verification, which it nearly turned into a false
confirmation.

**Symptom.** The name input shows roughly eight characters. `X-Forwarded-For`
and `X-Forwarded` both display as `X-Forwa…`. Nothing marks the field as
holding more text than it shows, and the list card shows a header COUNT, not
names, so nothing downstream surfaces the difference either.

**How it surfaced, which is the part that matters.** Row S2 was built as two
entries on `X-Forwarded-For`. `getDynamicRules()` showed index 0 on
`X-Forwarded-For` and index 1 on `X-Forwarded`. On screen the two rows were
identical.

**It would have read as a CONFIRMATION, not as a failure.** Two entries on
different headers produce `bravo` on `x-forwarded-for` and `alpha` on
`x-forwarded` — and `bravo` is precisely what FINDING-036 predicts. The row
would have "reproduced" the finding while measuring something else entirely.
Only the console read caught it, and only because the read happens before the
press.

**Third distinct way this popup produces a wrong entry that looks right**,
after FINDING-040 (an operation name typed into the value field) and
FINDING-042 (an edit discarded on focus loss, since fixed). The common shape:
the UI accepts something legal, the stored rule differs from what the operator
believes, and the wire result is plausible rather than obviously broken.

**Ranking is open.** 040 needs an operator slip. This needs only a header name
longer than the field, which is most real header names —
`Access-Control-Allow-Origin`, `Content-Security-Policy`, `Strict-Transport-Security`.
Whether it blocks the v0.2.0 tag is not yet ruled.

**Not fixed. Candidate directions, none ruled:** widen the field and let the
grid reflow; show the full name in a `title` attribute on hover; render the
name in the list card so a wrong one is visible without opening the editor;
validate against a known-header list and warn on near-misses. The last is the
only one that catches a typo rather than merely displaying it, and it is also
the one most likely to be wrong about a legitimate custom header.

**No selftest name, no SMOKE part.** A source check cannot see a field that is
too narrow. A `title` attribute or a list-card name COULD be pinned by a source
scan once the direction is ruled.

**RULED AND FIXED IN CODE 2026-09-21: the registered rule, one line per entry, on every profile card — the
`getDynamicRules()` pre-read moved from the service worker console onto the
card. `extension/lib/readback.js` (new, pure) plus the list render in
`popup.js`. Ruled 2026-09-21 in `antrixy/project-planning` `decisions.md`,
*HeaderWright v0.2.0 — FINDING-040 and FINDING-043*; design and predictions
frozen first in `test/PREDICTIONS-2026-09-21-readback.md`. `selftest.mjs`
`RB:` prefix, 19 checks; M1–M12 in the mutation harnesses. **Browser-unverified
until `SMOKE.md` Part 16 runs.**

**This entry blocked the v0.2.0 tag**, because this cycle narrowed the name
field (v0.1.7 grid `1fr 82px 1fr 24px`, now `1fr 56px 82px 1fr 24px`; the
`.hrow` comment records 100.5px → 70px). **The editor field still clips** —
widening it is deferred to v0.2.1 — so the card is where a name is read in
full, and its lines wrap rather than clip.

**The editor field is widened in v0.2.4 (s5, 2026-10-10 UTC (2026-10-09
CT); UI-03, ruled S5-D3).** The editor's row is two lines: the name has the
first, beside the remove button, and at the 380px popup its field is 293px
wide instead of 70px. `X-Forwarded-For`, `Access-Control-Allow-Origin` and
`Content-Security-Policy` fit, measured in Chromium 141
(`test/PREDICTIONS-2026-10-09-s5.md`, §0 and §6, C9). The card's readback
line, the v0.2.0 fix, is unchanged. Browser evidence on Chrome is owed to the
s5 sitting.

**Browser evidence, 2026-10-12 (the s5 sitting, `test/RUNBOOK-2026-10-10-s5.md`,
Chrome 154.0.8037.98, profile `hw-s5`; every counted prediction held).** With
three header rows, every name field was 293 px wide, and the three names fit
in the Mac's `system-ui` 13 px. A name typed short in the sitting,
`Access-Control-Allow`, showed as short at a glance: this entry's case,
caught by the fix. UI-03 is `verified`.

**FINDING-044 — `README.md` described a request-only extension, the same drift
FINDING-039 found in the manifest, in the same release cycle.** Raised
2026-09-20 while adding an unrelated section to the same file.

**Symptom.** At `1a64aa8`, with the manifest already at `0.2.0` and its copy
corrected by FINDING-039, `README.md` still opened with "setting, appending,
and removing HTTP request headers", listed "set / append / remove request
headers" under what it does, and listed "No response header modification — a
later version" under what it deliberately does not do — on the release whose
entire subject is response headers.

**Found by accident, again.** FINDING-039 surfaced because the manifest copy
happened to be on screen in a screenshot taken for an unrelated precondition.
This surfaced because an unrelated section was being added to the file. Neither
was found by looking.

**FIXED in the same edit**, because adding an accurate section two lines below
a known falsehood is worse than not editing. The intro and feature list now
name both sides; the not-yet list now says "No response-side `append` — request
headers only, for now", which is what `validateHeaderEntry()` actually
enforces.

**No ruling was needed, unlike FINDING-039's name.** Renaming a published
extension costs store search and existing links. Correcting prose in a README
costs nothing and has no alternative worth weighing.

**R15 IS NOW AT FOUR INSTANCES AND STILL UNBUILT.** A release-consistency check
covering manifest version, manifest copy, README capabilities, `SCOPE.md`,
export format version and visible popup features would have caught `SCOPE.md`
in September, the manifest copy on 2026-09-20 morning, this on 2026-09-20
evening, and `manifest.version`, which nothing reads even now. Four instances,
fixed one field at a time, each found by accident. **The general check has
never been attempted.** At four, "we keep finding these" stops being an
observation and becomes the finding.

**Not guarded.** Nothing in `selftest.mjs` reads `README.md`. A scan could
assert that the file does not claim request-only while `profileToRule()` emits
`responseHeaders` — the same derived form as the FINDING-039 manifest checks —
and that is the obvious next step, but it would be the fifth one-field patch
rather than R15. **Deliberately left for the R15 ruling** so the choice between
another point check and the general one is made on purpose.

**R15 — BUILT 2026-09-20, after four instances found by accident, and it caught
a fifth on its first run.** Ruled as option (b): derived facts plus a coverage
tripwire, not five point checks with a shared header.

**Why (b).** Every one of the four instances — `SCOPE.md` promising a refused
`append`, the manifest copy, `README.md` (FINDING-044), and `manifest.version`
which nothing read — was a FORGETTING rather than a falsehood. Nobody wrote
something untrue on purpose; someone updated one artifact and did not think of
the next. Per-artifact assertions close four known cases and change nothing
about the mechanism that produced them. **The registry and its tripwires are
the deliverable.** A new root `.md`, or a new derived capability, fails the
suite until it is registered — even when the honest answer is "this file makes
no capability claims", which must then be SAID. Forgetting becomes an error.

**The cost was accepted, not discovered.** A `CONTRIBUTING.md` will fail the
suite until someone adds it with `claims: false`. Same shape as
`EXPECTED_CHECKS` and `EXPECTED_ROWS`, both of which caught real drift on
2026-09-20.

**Fifth instance, caught by the check on its first run: `test/SMOKE.md` had no
response-header part.** The manual script run before a tag did not exercise
v0.2.0's headline capability, and nothing had noticed. **Part 15 written**, in
the house form, carrying the save-verify-measure ordering and the three popup
defects that make a stored rule differ from what the operator believes
(FINDING-040, -042, -043). It is unverified until the next sitting; it is a
script, not evidence.

**What R15 cannot do, stated rather than implied.** Its wording — "manifest
version ... must describe the same release" — reads as though versions can be
cross-checked. They cannot: there is no second version string in the repository
to compare `manifest.version` against. It is PINNED in the registry instead,
which catches a value left at `0.1.7` through a tag and a `0.20` typo, and is
weaker than the wording suggests.

**The per-artifact half is best-effort and the file says so.** You cannot
reliably assert "this document does not claim X" about prose, because documents
legitimately discuss X while not claiming it.

**FOUR MORE SUBSTRING-WEAKENED SCANS, ALL IN CODE WRITTEN FOR THIS RULING.**
The README rule asked whether `response` appeared anywhere in the file, and a
mutant reverting the intro survived because the word remained further down. The
SCOPE rule asked whether `v0.2.1` and `append` shared a line, which the sentence
"Append moved from v0.2.0 to v0.2.1" satisfies, so a mutant moving the bullet
back survived. The SMOKE rule asked for `response header` anywhere, and a
heading rename survived it. All three now read the SECTION or the LINE that
makes the claim, via a `section()` helper that returns "" for a missing heading
so a renamed section fails rather than passing vacuously.

**That is seven instances of the same weakness in one day** — the `readForm`
side scan, the `storage.session` draft scan, the `reportExtensionExpectation`
call scan, and these four. **The pattern is now a standing rule for this
project: a scan that pins behaviour must match the line that DOES the thing,
never a substring that merely names it.** In every case the check kept passing,
which is indistinguishable from it working, and only the mutation harnesses
told them apart.

**A harness gap surfaced with it.** `mutate_common.py` copies only
`README.md`, `SCOPE.md` and `PRIVACY.md` into its sandbox. R15's registry reads
`FINDINGS.md`, which was absent there, so every scan mutant failed at once with
an empty restore line — selftest never reached its summary. **The symptom
pointed at the mutants and the cause was a missing copy**, and the harness
reports that shape indistinguishably from a real failure. `FINDINGS.md` added
to `ROOT_FILES`, and the comment now says that any root file the SUITE READS
must be added, not only any root file a MUTANT TARGETS.

`test/release-consistency.mjs` (new). `selftest.mjs`, `R15:` prefix, seven
checks. `EXPECTED_CHECKS` 466 → 473. The pinned string-scan count in
`mutate-scans.py` does not move — these read files raw.


**FINDING-045 — `SMOKE.md` row 15.5 claimed a result its fixture cannot
produce.** Raised 2026-09-21 in Sitting H (`test/EVIDENCE.md`).

**Symptom.** Row 15.5 ran 15.4's rule (`set X-HW-Oracle`, then `remove
X-HW-Removable`) through the oracle's CORS case, and expected "same as 15.4":
`1 changed, 1 removed`. It measured `1 changed, 0 removed, 0 added`. The
`X-HW-Removable` row was absent from the table altogether.

**Cause: the fixture, not the product.** `test/oracle/server.mjs` defines the
CORS case as the three `Access-Control-*` headers and `X-HW-Oracle`.
`X-HW-Removable` exists only in the plain case: it was added on 2026-09-14 so
that response `remove` would have something to remove, and it was added to that
one case only. So in 15.5 the `remove` entry had nothing to act on, and
`0 removed` is NOT OBSERVED. HeaderWright behaved correctly on everything the
row could see. `x-hw-oracle` was rewritten, the CORS family was unchanged, and
nothing was added.

**The same shape as FINDING-032, 033 and 037, a fifth time: what a written
procedure claims to exercise is not what the instrument contains.** The oracle's
own comment block records this lesson for its tampers ("what the gate
exercises is not what the browser exercises"). The row was written from the
feature's point of view, meaning a CORS response with both entries, without
reading which headers the CORS case sends. **The operator then restated the
wrong expectation before the press, also without reading the fixture.** Two
readers repeated it, and a measurement caught it.

**Harmless here, and only by luck.** Had `remove` been broken in the CORS path
alone, this row would have reported it as the expected result being missed, a
FAIL pointing at the product. Had the row been read loosely, `0 removed` could
have been taken as a CORS-specific failure of `remove`, which is FINDING-035's
withdrawn claim coming back through a different door.

**FIXED in `SMOKE.md`.** 15.5's expectation now names what the CORS case can
show and marks the `remove` as NOT OBSERVABLE, with the original wording kept
in the note beside it. **Not fixed: the fixture.** Adding `X-HW-Removable` to
the CORS case would make the row observable, but it changes the oracle build
stamp, and with it every preflight identity on record. Whether CORS-path
`remove` needs its own wire proof is a question for v0.2.1, not a reason to
move the instrument now.

**Not guarded.** Nothing checks that a `SMOKE.md` expectation names only
headers its fixture case sends. A check could parse the row tables against
`CASES` in `server.mjs`. That is a derived-fact check of the R15 kind, and it
is noted, not built.

**The fixture is fixed in v0.2.4 (s5, 2026-10-10 in UTC and CT alike; F-045, ruled S5-D8).**
The CORS case in `test/oracle/server.mjs` now sends `X-HW-Removable: present`
as the plain case does, so row 15.5 observes the `remove` and expects
`1 changed, 1 removed`. `test/oracle/selfcheck.mjs` gains a CORS floor row and
a CORS removal row (13 → 15), and `selftest.mjs` checks the fixture and the
row's expectation (checks 63–64 of `test/PREDICTIONS-2026-10-09-s5.md`). The
general check named above is still not built. The oracle's build stamp moved,
so the instruments restart after the pull; one browser observation of row
15.5 is owed to the s5 sitting.

**Browser evidence, 2026-10-12 (the s5 sitting, `test/RUNBOOK-2026-10-10-s5.md`,
Chrome 154.0.8037.98, profile `hw-s5`; every counted prediction held).** With the
instruments restarted (oracle build `c098c223e3b1`), row 15.5 on the CORS
case read `MODIFIED — 1 changed, 1 removed, 0 added`, `x-hw-removable`
`present` → `—` beside the unchanged CORS family. F-045 is `verified`.

**FINDING-046 — the serial queue reported a failed task as success, and three
popup handlers depended on it.** Raised 2026-09-24 in v0.2.1/s1 as AR-05
(`LEDGER.md`).

**Symptom.** None observed by a user. `createSerialQueue()` returned the
chain's tail, which had already caught any rejection, so a failed task
resolved `undefined` to its caller: failure reported as success. Its own
docstring said the returned promise "still settles with the task's outcome".
The suite depended on the defect too: `await q2(true)` and `await q4()` were
only safe because the rejection never reached them.

**Cause.** `return tail` where `return run` was meant.

**The defect was load-bearing, and that is the finding.** The delete, save
and import handlers in `popup.js` write profiles, `await renderList()`, then
`await reconcileGrants(...)`. The swallowed render failure is what let
reconciliation run after a failed render. Fixing the queue alone would stop the
handler at the render instead, and a skipped revoke leaves a host grant that no
profile uses until the worker's startup sweep, `reconcileHostGrants()`. That is
FINDING-001b's symptom: silent over-permission. **Found by reading the ten
`await renderList()` call sites before applying the fix, not by a test:** no
test reaches the popup handlers.

**Fix.** `return run`, with the docstring rewritten to state the contract.
New `runThenAlways(first, then)` in `lib/queue.js`: `then` starts only after
`first` settles, whatever `first` did; a single failure reaches the caller as
that step's own error; two failures reach it as an `AggregateError`, first's
first. The three handlers call `runThenAlways(renderList, () =>
reconcileGrants(...))`. The other seven `await renderList()` sites have nothing
after the await, so the only change there is that a render failure now
propagates instead of vanishing. `onError` still logs it, so a failed render
appears twice in the popup console: once from `onError`, once as the click
handler's unhandled rejection. Showing it in the UI is the action-outcome half
of s1 (AR-07a), not this entry.

**Measured, 2026-09-24.** A queued call nobody awaits raises no unhandled
rejection after the fix, because the chain's catch is attached to the promise
the caller receives. So the worker's bare `syncRules()` calls are unaffected.
An earlier claim in the same session that they would be affected was wrong.

**Evidence.** `selftest.mjs`: four `AR-05:` checks and seven `runThenAlways:`
checks, `EXPECTED_CHECKS` 492 → 502. Two red runs recorded before any fix was
applied: against `ba0d0d1`'s `queue.js`, 1 of 495, the first `AR-05:` check;
against a stub holding the popup's sequence verbatim, 3 of 502. Wrong fixes
were run in a sandbox and each failed named checks: dropping the chain's catch
(chain poisoned), rethrowing a wrapped error, dropping values, a plain
`try/finally` (loses the render error), swallowing the first error, and
running both steps concurrently. **The drop-the-catch mutant first crashed the
suite with no FAIL line printed**, because `await q2(false)` was uncaught. That
await is caught now, and the comment beside it says why.

**Not guarded.** Nothing checks that the three handlers call `runThenAlways`.
Reverting any one of them to the bare two-await sequence passes every gate. No
browser evidence exists, so AR-05 is `fixed-unverified`.

**Browser evidence, 2026-09-27 (Sitting I, `test/EVIDENCE.md`).** The delete
path was run with a render failure forced from the popup's DevTools console:
a read of `hw:sync` was made to reject, and `extension/` was unchanged. The
`api.example.com` grant was revoked after the failed render, and the caller
received `AggregateError: both steps failed` from `runThenAlways`. The gate
reopened afterwards. The predictions were frozen in
`test/RUNBOOK-2026-09-27-s1.md` before Chrome opened, and all held. AR-05 is
`verified`. **Save and import were not run under the fault.** They share the
wiring but are not what was observed. The "not guarded" note above still
stands: a browser pass shows the wiring is right today, and nothing stops it
being reverted.

**FINDING-047 — no mutating control in the popup was ever disabled while its
work ran.** Raised 2026-09-24 in v0.2.1/s1 as AR-07a (`LEDGER.md`).

**Symptom.** Not reported by a user. `.disabled` appeared once in `popup.js`,
on the header value input. Save, Delete's confirm, Import's Replace, the master
toggle, the grant chip, Cancel and Revert all stayed live while their own work
ran, so two clicks gave two overlapping read-modify-write transactions in one
popup. The earlier downgrade of this row rested on two popups being
impossible. That is true and irrelevant, because one popup re-enters itself.

**Cause.** No mutation boundary existed. Each handler was wired straight to its
function, and nothing knew another was running.

**Ruled 2026-09-24: REFUSE, NOT QUEUE.** A queued second click would still run
its read-modify-write once the first finished, so a double-click would do the
action twice. A queued grant-chip click would reach `permissions.request()`
after an await, outside the click's gesture, and fail.

**Fix.** New `createActionGate(onBusyChange)` and `ACTION_REFUSED` in
`lib/queue.js`. A call made while another action is in flight never runs, and
its caller receives `ACTION_REFUSED`. The action starts inside `run()` with no
await first, so the chip's `request()` stays the first act of its click. The
busy signal fires before the action starts and once after it settles, on
either outcome, before the caller resumes. A refused call leaves the signal
alone. `popup.js` holds ONE gate, `runMutation`, for all seven controls: the
interim contract says one popup UI mutation at a time across controls, not per
control. `setMutationBusy` sets `disabled` on the six static controls and
toggles `body.mutating`. **Grant chips read the body class rather than taking
`disabled`**, because chips are rebuilt on every render, and a render can start
while an action runs and append its chips after the gate reopens. A
build-time `disabled` would leave a chip stuck, and that chip is the only
in-app recovery for an ungranted domain (FINDING-002). If the master toggle's
change is refused, the checkbox is flipped back, since the click has already
changed it. `popup.html` gains `button:disabled` and `body.mutating
button.domain` rules, because the buttons carry their own colours and a
disabled one looked exactly like an enabled one.

**Not gated, deliberately.** Controls that write nothing: Edit, Add profile,
Export, the Import file chooser, and Delete's first button, which only opens
the confirmation. **Also not gated: `persistDraft()`,** which writes the draft
on every keystroke. Draft writes belong to s3 (drafts), not here.

**Evidence.** `selftest.mjs`: eleven `action gate:` checks, `EXPECTED_CHECKS`
502 → 513. Red run recorded before the fix, against a stub holding today's
behaviour (`run(action) => action()`): 5 of 513, the refusal and busy-signal
checks. Wrong gates were run in a sandbox, and each failed named checks:
awaiting before the action, reopening on success only, refusal resolving
`undefined`, refusal signalling idle, queueing instead of refusing, and
reopening a timer tick late. **The queueing gate first deadlocked the suite**:
the last check awaited the refused call while the first action was held,
under a queue each waited on the other, and Node exited 13 with no summary
line. Same hazard as FINDING-046's crash, from a different cause. The check
now waits a tick instead, and the comment beside it says why.

**Guarded, partly.** Nothing checks the popup wiring: reverting Save to
`addEventListener("click", saveProfile)` passes every gate, and so does
removing the `button:disabled` rule. The `body.mutating` rule IS guarded, by an
existing check that every class `popup.js` toggles is defined in `popup.html`.
An earlier draft of this entry claimed both rules were unguarded; running the
removal showed otherwise. No browser evidence exists, so AR-07a is
`fixed-unverified`. The browser rows this needs: a double-click on Save and on
Delete's confirm performs one write; every control greys out during a slow
save; and a grant chip still opens the permission dialog on first click.

**Browser evidence, 2026-09-27 (Sitting I, `test/EVIDENCE.md`).** With a save
held at DevTools breakpoints, all six static controls were disabled,
`body.mutating` was set, Save's opacity read `0.45`, and an ungranted grant
chip read opacity `0.45` and `pointer-events: none`. All of it cleared once
the save finished. The call stack at the pause ran through the gate's `run()`,
so the Save wiring the note above calls unguarded is the one loaded. Two
`click()`s on Save in one task gave one `hw:profiles` write. A grant-chip
`click()` during a save opened no dialog, even with DevTools treating console
evaluation as a user gesture, so the gate refused it. A real first click on
the chip opened the permission dialog. The predictions were frozen in
`test/RUNBOOK-2026-09-27-s1.md` before Chrome opened, and all held. AR-07a is
`verified`. **Two of the rows named above cannot fail on the build before
s1**: a mouse double-click on Save, because a normal save finishes inside the
double-click gap, and a double click on Delete's confirm, because
`confirmDelete` already cleared `pendingDeleteId` synchronously. Both were
run, both passed, and neither is counted. The wiring stays unguarded.

**FINDING-048 — FINDING-042's drafts were keyed by reusable rule ids, never
purged or re-checked, written without ordering, and accepted any side or
operation.** Raised 2026-09-22 by the architecture review as AR-02
(`LEDGER.md`). Reproduced and fixed 2026-09-29 in v0.2.3/s3.

**Symptom.** Not reported by a user. A draft left by a deleted profile
marked the card of the next profile to take its id, painted itself into that
profile's editor, and could be saved over it. An import did the same to every
id it reused. Two draft writes issued close together could lose one of them,
and a keystroke typed while Cancel, Revert to saved or Save was dropping a
draft could write it back. A draft row with an operation the form does not
offer was restored as `set`.

**Cause.** The draft key was the profile id, and a profile's id is its DNR
rule id: reused lowest-free, and rewritten by every import. `rules.js` states
the scope in so many words — ids are "identity within one profile set and one
export file, nothing wider" — and drafts, in session storage, outlive both.
Nothing dropped a draft when its profile was deleted or replaced. `openEditor`
bound a restored draft to whatever profile was stored at that moment, the gap
AR-01b recorded when it was split, so the digest check could not tell the
draft's profile from its successor. `putDraft` and `dropDraft` each read and
rewrote the whole map with nothing ordering them, and `persistDraft` issued
them from input events without waiting. `isValidDraft` asked whether a row's
side and operation were strings, not whether the form could show them.

**Reproduced 2026-09-29** against `4b7d9b1`, before any code, and recorded in
§0 of `test/PREDICTIONS-2026-09-29-s3.md`:
- `nextRuleId([{id: 1}, {id: 3}])` returned 2, the id of a deleted profile.
- For a draft written against one profile 2 and a new, different profile 2,
  `checkEditBase([new2], 2, digest(new2))` returned `{ ok: true }`: Save would
  have written the old draft over the new profile.
- `popup.js`'s own draft functions, run unchanged against a fake session
  store, kept only one of two overlapping puts, and wrote a dropped draft
  back.
- `isValidDraft` accepted side `sideways` and operation `delete`.

**Ruled 2026-09-29 (S3-D1–D6),** `antrixy/project-planning` `decisions.md`,
"HeaderWright v0.2.3 — s3, drafts". The predictions were frozen at
`4324111`, before the first check was written.

**Fix.** In `lib/draft.js`:
- `DRAFT_VERSION` 2. A draft stores `baseDigest`, the base its editor was
  bound to when the draft was written. `isValidDraft` requires one for a saved
  profile and none for a new profile, and accepts a row only if its side and
  operation are in `rules.js`'s own sets, which are exported now rather than
  copied.
- `draftKeyFor` moved here from `popup.js`. `draftFor` returns a draft only if
  it is valid and names the same profile as its key.
- `baseForEditor`: a restored draft binds the editor to its own base, so
  `checkEditBase` refuses a stale one at Save as `changed`, through s2's D4
  path, with Revert to saved already on screen.
- `retainDraftsFor`: Replace keeps the new-profile draft and the drafts whose
  profile the import holds unchanged. It fails closed.
- `createDraftStore`: every read and write goes through one
  `createSerialQueue`. A failed read fails the call and writes nothing; the
  old write path treated it as an empty map and would have written that back,
  erasing every other draft.
- `createDraftSession`: Save, Cancel and Revert to saved end the session
  synchronously before issuing the drop, so a write that arrives later is
  refused, and every write issued earlier is already queued ahead of it.

`popup.js` builds one store on `chrome.storage.session` and one session on
that store. Delete purges the deleted profile's draft, and Replace re-checks
the drafts, each after the profile write and before grant reconciliation; a
failure there is logged, not thrown.

**Evidence.** `selftest.mjs`: fifty `AR-02:` checks, `EXPECTED_CHECKS`
556 → 606. Four existing checks changed, for stated reasons: s2's check 39
follows the new binding line, and the F042 round-trip checks gained null
guards so that an unrestorable draft fails them instead of crashing the suite.
Red first, against the unchanged product: 50 of 606, the predicted checks
exactly. Green: 606 of 606, all 7 gates, 171 mutation scenarios.
`mutate-collisions.py`: 40 new mutants, each failing exactly the predicted
checks, none crashing. One prediction was wrong, about the red tree only: two
mutants that insert a draft call ahead of an existing profile write applied
before s3 existed. No browser evidence yet, so AR-02 is `fixed-unverified`.

**Guarded, partly.** The lib rules are exercised by behaviour, the queue
included, against a fake storage that interleaves whatever is not
serialized. The popup wiring is pinned by source scans and their mutants, not
by a browser harness: the scans prove the calls are there and in order, not
that Chrome runs them as read.

**Browser evidence, 2026-09-30 to 2026-10-02 (Sitting K, `test/EVIDENCE.md`).**
On Chrome 154.0.8037.58, with `extension/` unchanged and the other writer
simulated from the popup's DevTools console. A draft left on a profile was
restored after that profile had been changed, and Save refused it as
`changed` with nothing written; Revert to saved loaded the current version,
dropped the draft and reopened the session on the new base. Replace kept the
draft of the profile its file held unchanged and dropped the draft of the
one it changed. A confirmed Delete dropped that profile's draft and left
another profile's, and a new profile that took the deleted id showed no
marker. A stored draft whose operation was changed to `delete` lost its card
marker, and Edit opened the saved profile with no notice. A reload of the
extension cleared the drafts, which is the premise for refusing version 1
drafts. The predictions were frozen in `test/RUNBOOK-2026-09-29-s3.md`
before Chrome opened, and all fourteen counted ones held. AR-02 is
`verified`. **Two things were not exercised in the browser:** the store's
write ordering, because nothing there overlapped two draft writes or typed
during a drop, and the refusal of a draft stored under another profile's
key. Both rest on the lib-level checks, the ordering under adversarial
timing, and on their mutants (ruled K6). The known limits below were not
tested either, and the "guarded, partly" note above still stands.

**Not changed, and stated.** If a draft drop fails after Save, Cancel or
Revert to saved, the error still propagates as it did before s3: the view does
not switch, and after Save grant reconciliation is skipped. That is
FINDING-046's class, and it predates s3. Raised as `AR-05b` (low,
`slice:scope`), ruled 2026-09-29, and not fixed in s3.

**Known limits.** Keystrokes typed while a Save is writing are not kept. A
draft orphaned by a delete made outside the popup is not purged; if its id is
reused, the draft restores into the new profile's editor and Save refuses it.
FEAT-1's durable profileUid is what closes that. The popup can close between
a profile write and the draft cleanup that follows it; the binding catches the
leftover draft.

**The lesson.** An identifier's scope is part of its meaning. `rules.js`
wrote the scope down, and a store that outlived that scope borrowed the
identifier anyway. The repair was not a better key but carrying what the key
never promised: the version the draft was written against.

**FINDING-049 — the manifest floor named one API's version, and a request
append failed on every Chrome before 143 unless its name was typed in
lowercase.** Raised 2026-09-22 by the architecture review as AR-11
(`LEDGER.md`), for `storage.session`. The append half was found 2026-10-06
while measuring for s5, and raised as AR-23. Fixed 2026-10-09 in v0.2.4/s5.

**Symptom.** Not reported by a user. An append typed the way the form's
placeholder invites, `X-Forwarded-For`, made the footer read `sync failed —
previous rules may still be applying` with the badge on `!`, and every later
change to any profile failed to register as well, until the name was retyped
in lowercase. The manifest let Chrome 101 install an extension that used
capabilities from 102 and 108.

**Cause.** `minimum_chrome_version` was `"101"` because `requestDomains` is
Chrome 101, and a check pinned that number, so nothing compared it with the
rest of what the extension asks of Chrome: `optional_host_permissions`
arrived in Chrome 102, `storage.session` is documented from 102, and a request
`append` registers on no Chrome below 108. Separately, `rules.js` validated an
appended name in lowercase and then sent it as typed, while Chrome compares the
name with its lowercase allowlist as spelled until 143 (crbug 449152902). One
rule Chrome refuses fails the whole atomic update, so a single append took
every later change down with it.

**Reproduced** before any code, and recorded in §0 of
`test/PREDICTIONS-2026-10-09-s5.md`:
- From Chromium's source at release tags: `requestDomains` first at
  101.0.4951.41; `optional_host_permissions` absent at 101.0.4951.74 and
  102.0.4952.0, present at 102.0.5005.61; a request append refused for every
  header at 107.0.5304.150 and 108.0.5359.40, a 20-name allowlist from
  108.0.5359.50, `user-agent` added at 116.0.5845.0, and the name lowercased
  before the comparison from 143.0.7499.0, not at 142.0.7444.273.
- In headless Chromium 141.0.7390.37, on the unchanged product: a profile
  setting `X-Debug` registered; a second profile appending `X-Forwarded-For`
  failed the sync, with Chrome's error in the footer's hover text; a change to
  the first profile then did not register either; retyping the append's name
  in lowercase registered both.

**Ruled 2026-10-06 (S5-D4, option B),** `antrixy/project-planning`
`decisions.md`, "HeaderWright v0.2.4 — s5, compatibility and truth language".
Option A, a floor of 143, was rejected: it drops Chrome 116–142. The
predictions were frozen at `be458fa`, before the first check was written.

**Fix.**
- `extension/manifest.json`: `minimum_chrome_version` is 116.
- `lib/rules.js`: `headerEntryToModifyHeaderInfo` sends an appended name in
  lowercase and every other name as typed. What is stored, exported, digested
  and fed to `configRevision` keeps the name as typed. The card shows what
  Chrome registered, so an appended header reads in lowercase there.
- `test/platform-floor.mjs`, new: 73 requirements, each with its Chrome
  version, its basis and its source. The selftest collects what the extension
  uses (every `chrome.*` API in its code, every manifest key and permission,
  every part of a built rule, every appendable name), requires each one to be
  registered, and requires the manifest to equal the highest. That is 116, set
  by `append user-agent`.
- README's Install section says `Requires Chrome 116 or later.`

**Evidence.** `selftest.mjs`: fourteen `AR-11:` and `AR-23:` checks, the
pinned floor check removed, `EXPECTED_CHECKS` 606 → 619. Red first, against
the unchanged product: 5 of 619, the predicted checks exactly. Green: 619 of
619, all 7 gates, 182 mutation scenarios. `mutate-collisions.py`: eleven new
mutants and two rewritten, each failing exactly the predicted checks. In
headless Chromium 141 (§6 of the predictions, C1–C5): the build loads with its
manifest asking for 116; with `X-Debug` set and an append typed
`X-Forwarded-For`, the footer read `2 profiles · 1/1 domain granted ·
applying 2`, the card read `req · append · x-forwarded-for → "203.0.113.7"`,
and the server received both headers; a set and then an append of
`X-Forwarded-For`, both typed with capitals, reached the server as
`x-forwarded-for: alpha, bravo`.

**What rests on what.** The versions 101, 102, 108, 116 and 143 are reads of
Chromium's source at release tags. Chromium 141 is the one version run. That
Chrome 116 accepts each lowercase name rests on the source read.

**Known limits.** The store listing still says "Requires Chrome 102 or later"
until v0.2.4's release session (DR-03b). A user on Chrome 101 to 115 cannot
run v0.2.4; what the store shows such a user who already has v0.2.3 was not
checked.

**The lesson.** A pinned number records one fact and then stops listening.
The floor depends on everything the extension asks of Chrome, so it is now
computed from a table of those asks, and the suite fails when the table misses
one.

**FINDING-050 — a header rule does not apply to a response a page's service
worker serves from its cache or builds itself.** Raised 2026-09-22 by the
architecture review as part of AR-17 (`LEDGER.md`; HW-V6-15, HW-V6-17,
HW-V6-20), as a limitation nothing documented. Measured 2026-10-09 while
preparing s5, and documented in v0.2.4/s5.

**Symptom.** Not reported by a user. On a site with a service worker, a
profile's headers apply to some responses and not to others, and nothing in
HeaderWright said why. A response the worker answers from its cache, or builds
itself, never reaches the network. A response it cached while a profile was on
keeps the changed header after the profile is turned off.

**Cause.** Not a defect in the code. `declarativeNetRequest` rules act on
network requests, and a worker's cache or its own `Response` involves none.
The defect was that no user-facing document said so, and that `PRIVACY.md`
described the extension as sending nothing at all.

**Measured** in headless Chromium 141.0.7390.37, on the unchanged product,
and recorded in §0 of `test/PREDICTIONS-2026-10-09-s5.md`. A page on
`localhost` controlled by a service worker; one profile setting the request
header `X-HW-Probe: present` and the response header `X-HW-Oracle: rewritten`;
the server sending `X-HW-Oracle: baseline`:
- from the network, the worker not answering: the request header reached the
  server, and the page read `rewritten`;
- from the worker passing the request on with `fetch()`: the same;
- from the worker's cache, stored while the profile was off: no request, and
  the page read `baseline`;
- from a response the worker built itself: no request, and `baseline`;
- from the worker's cache, stored while the profile was on: no request, and
  `rewritten`, still `rewritten` after the profile was turned off.

**Ruled 2026-10-06 (S5-D6),** `antrixy/project-planning` `decisions.md`,
"HeaderWright v0.2.4 — s5, compatibility and truth language".

**Fix.** Documentation. README's new section "Pages with a service worker"
gives the cases above, and how to tell which one a request is in: DevTools,
Network, the Size column. `PRIVACY.md` is replaced: it says what is stored
and where, naming both storage areas, and what is sent and where, by side. It
no longer says that no data leaves the device: the request headers a user
configures are sent to the sites they are configured for. That is the
extension's purpose.

**Evidence.** `selftest.mjs`, checks 19–24 of the predictions: `PRIVACY.md`
names every storage area the code uses, says what request headers do, says the
manifest has no `webRequest` permission and no content scripts, which the
manifest is read to confirm; no extension code makes a network call; README's
section lists the cases and names this finding; README names every badge a
user can see. `release-consistency.mjs` now holds `PRIVACY.md` to the same two
facts as README. Each check has a mutant that fails it alone.

**What rests on what.** The five cases are one measurement, on Chromium 141.
Nothing in the suite re-runs them. Other browsers, and Chrome's handling of a
navigation preload, were not measured.

**The lesson.** A limit of the platform is still the product's to state. The
user meets it as the product's behaviour.

**FINDING-051 — a write the browser refused was silent, and nothing bounded
what HeaderWright stores.** Raised as DR-02 (`LEDGER.md`): at the Chrome 102
floor the storage quotas are 1 MB and 5 MB, not 10 MB. Measured 2026-10-09
while preparing s5, and fixed in v0.2.4/s5.

**Symptom.** Not reported by a user. With the profiles near Chrome's quota, a
Save through the form left the editor open, with no error and no message, and
stored nothing. With session storage near its quota, a draft write was dropped
and the editor carried on as if its edits were kept. In both cases the only
trace was in the console.

**Cause.** No budget of HeaderWright's own: the only input limit was the
5,000-profile cap, so what could be stored was whatever a given Chrome
allowed, and the write paths did not report the browser's refusal.
`saveProfile` awaited a write that threw into nothing on screen, and
`persistDraft` logged the failure and returned.

**Measured** in headless Chromium 141.0.7390.37, on the unchanged product,
and recorded in §0 of `test/PREDICTIONS-2026-10-09-s5.md`:
- with `hw:profiles` filled to 135 bytes under the local quota, a new profile
  saved through the form: the editor stayed open, nothing on screen, nothing
  stored, and the page error `Resource::kQuotaBytes quota exceeded`;
- with 1,000 bytes of session storage left, 412 characters typed over a
  stored 7-character draft: the draft kept the 7, nothing on screen changed,
  and one console line;
- how Chrome counts `storage.local`: the key, plus the value as JSON written
  by Chromium's own writer, reproduced exactly for twelve fixtures; and that
  `storage.session` charges an estimate of memory instead, up to five times
  the JSON.

**Ruled 2026-10-06 (S5-D2),** `antrixy/project-planning` `decisions.md`,
"HeaderWright v0.2.4 — s5, compatibility and truth language".

**Fix.** `lib/budget.js`: 4,194,304 bytes of `hw:profiles`, counted as Chrome
counts them, and 131,072 bytes of the drafts map's JSON. Save refuses in the
form error, with the overage. Import refuses when the file is chosen, so
Replace is never offered, and again at Replace. A write that does not make the
set larger is never refused, so an over-budget set can always be edited back
under. A draft that would take the drafts map over its budget is not written,
the stored one stays, and the editor says its latest edits are not kept; a
draft write the browser refuses shows the same notice. Both budgets sit under
every quota since Chrome 102, so the user meets HeaderWright's sentence, not
the browser's silence.

**Evidence.** `selftest.mjs`, checks 29–49 of the predictions: the budgets;
the count against Chrome's for all twelve fixtures; the boundaries, one byte
either side; the way back for an over-budget set; the overage's rounding and
the three sentences word for word; the drafts budget in bytes; the store and
the session, against a fake budget; and the wiring of Save, Import, Replace
and the notice. Each of the twenty-three mutants added with them fails the
checks predicted for it. Chromium 141 ran the four refusals end to end (§6,
C10–C13).

**What rests on what.** The count is Chromium 141's, read with
`getBytesInUse`, and the rule is Chromium's JSON writer; no other version was
measured. The session charge is not modelled: the drafts budget is set so far
under the quota that it does not need to be. Other writes the browser refuses
(the master toggle, Delete, Replace's write) still show only a console error:
that is AR-05c, not this fix.

**The lesson.** A quota the product never states is a limit the user finds by
losing work. A budget of its own, below the platform's, turns the limit into a
sentence.

**Browser evidence, 2026-10-12 (the s5 sitting, `test/RUNBOOK-2026-10-10-s5.md`,
Chrome 154.0.8037.98, profile `hw-s5`; every counted prediction held).** Chrome 154
counted the stored set exactly as `storedBytes` does (4,194,244 bytes); Save
and Import refused on screen with the overage and wrote nothing, Import
without offering Replace; the draft notice showed for a draft over the budget
and for one the browser refused, and the stored draft stayed both times.
DR-02 is `verified`.

**FINDING-052 — the store listing promised a badge state the extension never
shows.** Raised as DR-04 (`LEDGER.md`) on 2026-10-12, in v0.2.4's release
session, while reading the listing's Description against the copy s5 changed.

**Symptom.** Not reported by a user. The Description, read on the dashboard
on 2026-10-12, said the badge shows "a pending mark while a change is being
registered". No user could see one: while a change is being registered the
badge keeps its previous state, and it changes when the sync ends.

**Cause.** `lib/status.js` has a `stale` state with its own badge
(`BADGE_STALE`, `…`), and the sentence described the states `computeBadge`
can return. The worker paints the badge only at the end of its own sync, and
passes the record's own `desiredRevision` as the current one, so `classify`
cannot return `stale` there. Only the popup's footer, which compares the
stored record with the configuration it reads, can show stale. The badge
sentence was rewritten with DR-01 on 2026-09-24; when this clause entered it
is not recorded word for word.

**Read** from the source at `f86f18b`: the `updateBadge` call at the end of
the sync in `background/sw.js`, and `classify` in `lib/status.js`. s5's
predictions recorded the same at §0, from `4d087f2`: "The badge's `…` is
never shown." s5 rewrote README's badge bullet without it; the listing was
not in s5's commits.

**Ruled 2026-10-12 (U7),** `antrixy/project-planning` `decisions.md`, the
v0.2.4 release session.

**Fix.** The listing's bullet ends "ON or OFF when it succeeded, and a
warning when it failed or left some profiles unregistered". A Description
edit, submitted with v0.2.4 on 2026-10-12 and read back from the dashboard's
draft. No code changes: whether the badge should show a pending state is not
ruled.

**Evidence.** Pending: the public listing, read back on the Mac after
v0.2.4 publishes.

**The lesson.** A description written from a function's return values claims
every state the function can return. What a user can see is decided at the
call sites.

**FINDING-053 — the repository's About text carried three leading spaces,
and the read-back could not see them.** Raised as HW-DESCb (`LEDGER.md`) on
2026-10-12, in v0.2.4's release session, and fixed the same day.

**Symptom.** None a reader could see: GitHub's page shows the About text
without them. The release session's check, "the About text equals
`manifest.description`" (S5-D7), failed byte for byte: the text was 132
characters, three U+0020 and then the manifest's 129.

**Cause.** The text was set by hand on 2026-10-10 (HW-DESC); how the spaces
got in is not known, and GitHub stored them as given. The read-back that
closed HW-DESC was a screenshot of the About box. A screenshot cannot show
leading whitespace, so a claim of equality was checked by a means that
cannot see the difference.

**Read** through GitHub's API on the Mac, with the manifest fetched from
GitHub at `f86f18b` and hash-checked: both lengths, the code points of any
leading and trailing whitespace, and equality as stored and as trimmed.

**Ruled 2026-10-12 (U8),** `antrixy/project-planning` `decisions.md`, the
v0.2.4 release session.

**Fix.** Deleted in place on the repository page: the cursor before `Set`,
three Backspaces, Save changes. Nothing was retyped or pasted.

**Evidence.** The same read at 10:47:01 CT: 129 characters, no leading or
trailing whitespace, equal to `manifest.description`. A read in the same
minute as the ruling still showed 132; whether it ran before the save is not
known.

**The lesson.** Text that must equal another text is compared by its bytes.
A screenshot shows what a reader sees, which is the wrong instrument for
equality.

**FINDING-054 — the card's readback line showed a run of spaces in a value
as one space.** Raised 2026-10-14 UTC (2026-10-13 CT) in UI-05a's
predictions as UI-09 (`LEDGER.md`), found while measuring the card for
v0.3.0, and fixed by UI-05a's table.

**Symptom.** Not reported by a user. A value with two spaces between words,
or at either edge, read on the card with one: `"a  b"` as `"a b"`, and
`"  padded  "` as `" padded "`. The quotes FINDING-040's fix put around a
value, so that edge whitespace would be visible, showed it collapsed.

**Cause.** The line was written with `textContent`, exactly, and its CSS was
`white-space: normal`, which collapses a run of spaces when the text is
painted. The selftest compared the line's text, which was right; nothing read
what was painted.

**Measured** in headless Chromium 141.0.7390.37 on the unchanged product at
`f5d94ff`, and recorded in §0 of `test/PREDICTIONS-2026-10-13-ui05a.md`: with
request `X-Pad` set to `  padded  ` and `X-Gap` to `a  b`,
`getDynamicRules()` returned both values exactly, and each line's
`textContent` held them; the lines' `innerText` read `req · set · X-Pad → "
padded "` and `req · set · X-Gap → "a b"`. The validator accepts such values,
and the form does not trim them.

**Ruled** with UI-05a's rulings, UA1–UA10, 2026-10-13: put to Ash before the
predictions were frozen, and not objected to. `antrixy/project-planning`
`decisions.md`, "HeaderWright v0.3.0 — UI-05a".

**Fix.** From v0.3.0 the readback is a table, and its Value cell is
`white-space: pre`: every space is painted, on one line, and a value too long
for the cell is cut with a visible ellipsis. The popover that shows a cut
value whole (UI-05a's commit 4) is `pre-wrap` by design.

**Evidence.** `selftest.mjs`, check 14 of the predictions, requires
`white-space: pre` on the Value cell, and its mutant T11, the cell back to
`nowrap`, fails it. Chromium 141 ran C7 on the commit's own build: each Value
cell's `innerText` equals its `textContent`, `"  padded  "` and `"a  b"`.

**What rests on what.** One browser, Chromium 141. UI-05a's sitting on Chrome
154 is owed.

**The lesson.** A check that reads a text node proves what was written, not
what is painted.

**Browser evidence, 2026-10-15 (UI-05a's sitting, `test/RUNBOOK-2026-10-14-ui05a.md`,
Chrome 154.0.8037.98, profile `hw-ui05a`; every counted prediction held).** On a
card with request `X-Pad` set to `  padded  ` and `X-Gap` to `a  b`, each Value
cell's `innerText` equalled its `textContent`, `"  padded  "` and `"a  b"`,
compared in the console by its bytes, and a screenshot showed the gaps. UI-09
is `verified`.

**FINDING-055 — the store listing's only screenshot shows the readback as
lines; from v0.3.0 the card shows a table.** Raised as DR-06 (`LEDGER.md`) on
2026-10-17, in v0.3.0's release session, while reading the listing against
the new card.

**Symptom.** Not reported by a user. The listing carries one screenshot: a
headline, "See what Chrome actually registered.", a caption, and a popup
whose profile card shows the registered rule as three lines. From v0.3.0 the
card shows the rule as a table captioned "Header rules", so once v0.3.0
publishes, the listing's only image shows a layout the extension no longer
draws, beside a Description that says table (DR-05).

**Cause.** By its content, the image is the one uploaded with v0.2.0 on
2026-09-22: a real capture of the popup, cropped to the header and an
`api-staging` demo card, scaled 1.6x, with a caption
(`headerwright-0.2.0-screenshot-1.png`, 1280x800, sha256 `c09e7da3…` in the
planning handoff's v0.2.0 artifacts). The file is in neither repository. On
2026-09-27, Sitting I's runbook and handoff recorded that it "gets redone when
s4 changes the popup anyway". On 2026-10-10 UTC (2026-10-09 CT), S5-D15 put
UI-05a, which changes the card, ahead of s4 as v0.3.0, and the note stayed
with s4. v0.3.0's release session was handed the Description to read against
the new card, not the image.

**Read** on the dashboard's Store listing tab on 2026-10-17 at 09:33 CT, in a
screenshot of its graphic assets sent in the session, the thumbnail enlarged:
the card's three readback lines and the headline legible, the caption not.
The image itself was not opened at full size or hashed.

**Ruled 2026-10-17 (UR9),** `antrixy/project-planning` `decisions.md`, the
v0.3.0 release session: v0.3.0 submitted as it is, and the image replaced by
a dashboard edit after v0.3.0 publishes, in a session of its own, since a new
image needs the popup in a browser and the listing cannot change while a
submission is pending review. Rejected: holding the submission for a new
image.

**Fix.** Not yet made.

**Evidence.** The dashboard read above. Closes on the public listing showing
the card with its table.

**The lesson.** A to-do tied to a release by its slice's name stays with the
name when the releases are reordered. Tie it to the change it waits on: here,
any release that changes how the card looks.

**FINDING-056 — HeaderWright's revoke is a soft revoke: Chrome gives the
grant back without a dialog, and Site access keeps listing it.** Observed
on 2026-12-12 in the v0.4.0 sitting, Row B's recovery.

**Symptom.** In profile `hw-v040`, `other.test` had been approved once in
Chrome's dialog. It was then removed with `chrome.permissions.remove()` (the
call `reconcileGrants()` and the worker's sweep make), and `getAll()` no
longer returned it. **Grant access to other.test** then granted it again
with no dialog. Later, with `other.test` removed again by a Save, Site
access on `chrome://extensions` still listed `*://*.other.test/*` beside the
active `*://*.hw.test/*`, with nothing to tell them apart.

**Cause.** Chrome's documented behaviour. Chrome keeps two sets per
extension: the active permissions, and the granted permissions, everything
the user has approved and not revoked themselves. `permissions.remove()`
called by the extension removes from the active set only (Chromium's
`REMOVE_SOFT`); a removal made by the user in Chrome's own UI is meant to
remove from both. A later `request()` for a permission in the granted set
needs no prompt. Since Chrome 130, `chrome://extensions` shows the granted
set, not the active one. Sources: Chrome's permissions API docs ("After a
permission has been removed, calling permissions.request() usually adds the
permission back without prompting the user."); Chromium's
`extensions/docs/permissions.md`; `permissions_updater.h` (`REMOVE_SOFT`,
`REMOVE_HARD`); the Chrome 130 PSA on the chromium-extensions group.

**Effect on HeaderWright.**
1. Nothing that HeaderWright reports is wrong: the card, the footer and
   `getAll()` all read the active set, and the extension cannot use a
   soft-revoked origin.
2. A domain removed from every profile and later added back is granted by
   one click with no dialog. The Grant button still asks first, so nothing
   is granted without a user action.
3. A user who checks Site access after deleting a profile sees the domain
   still listed, and may think HeaderWright kept access. Only Chrome's own
   UI can remove it from the granted set.
4. The sitting's own predictions assumed a dialog on every Grant. That holds
   only for a domain never approved in the profile.

**Fix.** Not decided. Options: say it in README's Permissions section; say
it in the popup; or nothing, since it is Chrome's behaviour. There is no
`permissions.remove()` option for a hard revoke.

**The lesson.** "Revoked" means revoked from the active set. A test that
needs a dialog needs a domain never approved in that profile.

**Correction, 2026-12-14.** The silent re-grant is not new, and this entry
was written without reading the records that say so. Sitting B concluded,
and sitting C (2026-08-29) confirmed and bounded, that a request for a
previously accepted origin is silent, that a never-accepted origin always
prompts, and that a denial does not prime (`test/EVIDENCE.md`, *O-1 /
approval-cache, restated for the clean profile*). FINDING-024's entry and
v0.1.7's GitHub release notes say the same, and it is why sittings use fresh
hosts in a new profile. The v0.4.0 runbook kept that rule: `other.test` was
fresh, and only Row B's accidental Allow primed it; `deny.test`, never
accepted, prompted. What this entry adds is the cause, from Chrome's
documentation and Chromium's source (`REMOVE_SOFT` keeps the origin in the
granted set), and that since Chrome 130 Site access on `chrome://extensions`
keeps listing a domain HeaderWright has revoked, with nothing to tell it from
an active grant. Effect 2 and the lesson's second sentence restate sitting
C's rule. The text above is left as written.

**FINDING-057 — For a public suffix, HeaderWright's Grant wording names one
domain while Chrome grants all websites.** Observed 2026-12-15, the AR-06b
sitting.

**Symptom.** A profile on `com` saves (AR-06), and its card says *Access
needed for com (and its subdomains)* above **Grant access to com**. Chrome's
dialog for that button reads *Read and change all your data on all websites*.
After Allow, `getAll()` reports `*://*.com/*` and `*://com/*`, while Site
access on `chrome://extensions` reads **On all sites**, and keeps reading so
after HeaderWright releases the grant. `co.uk` behaves the same.

**Cause.** Two things together. HeaderWright's domain validator accepts a
registry-controlled suffix as a domain (AR-06), and its wording assumes every
domain is one site and its subdomains. Chrome treats a host pattern whose host
has no registrable domain as effectively all-host: it warns and lists it that
way, and grants it under the optional `*://*/*`.

**Effect.** The only accurate description of the grant is Chrome's own
dialog. The store Description's *"that domain and its subdomains only"* is
false for these inputs. After one Allow, the user's approval stays in Chrome's
granted set (FINDING-056), so a later Grant in that profile would carry no
warning at all.

**Fix.** v0.4.1 (AR-06, AR-06b): the policy, reject at Save and Import or
accept and never offer Grant, is to be ruled; warn-only does not meet it.

