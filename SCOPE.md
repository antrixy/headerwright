# Scope

What HeaderWright will do next, and what it will not do at all.

This exists because "and more are planned" is not a plan, and because the
useful half of a roadmap is the part that says no. Written 2026-08-13, at
v0.1.3.

## The constraint everything follows from

HeaderWright is built on `declarativeNetRequest` and holds no `webRequest`
permission. That is the product, not an implementation detail. Chrome applies
the rules internally; no extension code observes any request.

Every decision below is downstream of that. Where a feature would require
`webRequest`, it is not a roadmap item that hasn't been reached yet — it is
permanently unavailable, and saying so plainly is more useful than leaving it
open.

## The second constraint, added 2026-09-13

`declarativeNetRequestWithHostAccess` requires host permission for the request
URL **and for the request's initiator** — the page that made the request —
before Chrome will act. Navigations (`main_frame`, `sub_frame`) are the
exception and need only the target.

HeaderWright grants the target domain only. The consequence, stated plainly
because it has been true since v0.1.0 and was not documented until now:

| Request | Applies? |
| --- | --- |
| Loading the domain itself | Yes |
| A request from a page on that same domain | Yes — one grant covers both |
| A request from a page on a different site | **No**, unless that site is also granted |

So a profile scoped to `api.example.com` does nothing when `app.example.com`
calls it. That is the canonical CORS case, and it is the one v0.2 exists to
serve — which is why separating target and initiator domains is now a planned
feature rather than a possibility.

**Not fixable by widening the rule.** Adding `initiatorDomains` to the rule
condition changes what the rule MATCHES; it does not grant anything, and the
permission is what Chrome enforces. And putting the initiator into the target
list would send the profile's headers — Authorization, Cookie — to the
initiator site. The fix is a second, separately granted list.

## v0.2 — response headers

One feature, per the versioning rule. It shipped in part.

- **v0.2.0 — response `set` and `remove`.** Published.
- **Response `append` — not numbered.** Planned, after v0.5.0.

`declarativeNetRequest` supports response header modification. The profile
schema extends rather than changes: a second header list per profile, same
domain scoping, same permission model, same canonical export.

**Append moved from v0.2.0 to v0.2.1 on 2026-09-13**, under the change rule
below. Chrome is not the constraint; this project is. The
`APPENDABLE_REQUEST_HEADERS` constant in `extension/lib/rules.js` was verified
against the DNR reference on 2026-07-30 for REQUEST headers — the constant's
name says so. Reusing that list for responses would ship an allowlist nobody
checked, which is FINDING-020's shape. `validateHeaderEntry()` refuses
response-side `append` outright until its own list exists; that is the
fail-closed side. Establishing the list from the reference is append's
precondition, and it is a precondition rather than a date.

**Append lost its version number on 2026-09-27.** v0.2.1 was given to fixes
instead, under the release plan below. Append keeps its precondition and its
place in scope. Which version it takes is decided with the open
version-policy question in `LEDGER.md` (FEAT-2), not assigned here.

What had to be settled during v0.2.0, not assumed:

- Export format changes shape. Import of a v0.1 config must keep working, and
  the canonical output must stay byte-stable. This is the part most likely to
  break something.
- The popup already carries a full-width header list. A second one needs a
  layout answer that does not turn the popup into a form.

Not in v0.2.0: append, and anything else.

## Release plan from 2026-09-27

Recorded under the change rule below. The reason: correctness fixes reach
users as soon as each is verified, instead of waiting for a bundle.

| Version | Contents | Kind |
| --- | --- | --- |
| v0.2.1 | queue and action outcomes | fixes; published 2026-09-27 |
| v0.2.2 | canonical identity and stale writes | fixes; published 2026-09-28 UTC (2026-09-27 CT) |
| v0.2.3 | drafts | fixes; published 2026-10-03 |
| v0.2.4 | compatibility and truth language | fixes; published 2026-10-13 |
| v0.3.0 | a table of each profile's header rules, in a 480px popup | feature; published 2026-10-18 |
| v0.4.0 | an explicit Grant control; Save stops prompting for permission | feature; published 2026-12-15 |
| v0.5.0 | separate target and initiator domains | feature |

After v0.5.0, not numbered: response `append`.

The v0.2.x rows fix defects and add nothing. v0.4.0's Grant control is a new
control, so it takes a minor version under the versioning rule, not a patch.
`LEDGER.md` names the rows in each version and is authoritative for their
status.

**Renumbered 2026-10-10 UTC (2026-10-09 CT).** The table of header rules is
the first step of a redesign of the popup. It is a new view, so it is
v0.3.0's one feature under the versioning rule, not a patch. The Grant
control moved from v0.3.0 to v0.4.0, and separate target and initiator
domains from v0.4.0 to v0.5.0. Nothing had been published under either
number.

## Direction, ruled 2026-12-12

HeaderWright keeps growing, inside the two constraints above, in features
that are about headers and that `declarativeNetRequest` does natively:

- **Separate target and initiator domains** (FEAT-1, v0.5.0, above).
- **Temporary, per-tab activation** of a profile, with predictable cleanup.
- **An "active and why" view:** what is turned on, where it can act, and why
  a rule did or did not apply. How much of this needs
  `declarativeNetRequestFeedback` is the open *Rule match feedback* question
  below, still to be decided on its merits.
- **A per-entry on/off switch** (FEAT-3).
- **Response `append`** (FEAT-2).

Each is its own minor version under the versioning rule. Only FEAT-1, FEAT-2
and FEAT-3 have rows in `LEDGER.md`; the others are raised when they are
scoped, not before.

**Redirects and blocking stay declined**, for the reasons recorded under
"Out of scope by choice". This ruling does not move them. Neither does
anything in "cannot be built" move.

**Why.** The 2026-10-04 TrafficWright evaluation (project-planning) ruled
that HeaderWright takes fixes only and that the broader product, with the
target/initiator model, is built as a separate extension, TrafficWright.
Ash revisited that on 2026-12-12, weighing HeaderWright's published listing,
its users and its name against a fresh start, and ruled a split by trust
boundary instead: HeaderWright grows in header-shaped features that keep its
promise ("No webRequest — it cannot read your traffic"), and TrafficWright
keeps everything that needs another engine or another trust story: body
changes, mocks, captured traffic, redirects, blocking, cases and controlled
runs. For HeaderWright, this supersedes that evaluation's "fixes only".
FEAT-1 stays in HeaderWright at v0.5.0.

## Permanently out of scope — cannot be built

These require `webRequest`, the debugger API, or a native host. Adopting any
of them would end the property the extension exists to have.

- **Request or response interception.** Watching traffic as it happens.
- **Response body modification, mocking, or stubbing.** Bodies are not
  reachable through `declarativeNetRequest`.
- **A traffic log or request viewer.** HeaderWright does not receive request
  events and so has nothing to show.
- **Conditional rules based on response content.** Requires reading the
  response.
- **Throttling, delaying, or failing requests on a timer.** Requires holding
  the request.

If any of these becomes necessary, the honest answer is that a different
extension is the right tool, and this one should say so rather than grow a
`webRequest` permission.

## Out of scope by choice — possible, declined

`declarativeNetRequest` could do these. They are excluded anyway.

- **URL redirection.** Technically available. Excluded because it widens the
  blast radius of a compromised profile from "a header was wrong" to "traffic
  went somewhere else," and because it makes the extension's name a lie.
- **Blocking requests.** Same reasoning. Content blockers exist and are better
  at it.
- **Accounts, sync, or any backend.** Profiles are local. JSON export is the
  sharing mechanism, and it is deterministic and byte-stable specifically so
  git can be the sync layer.
- **Telemetry or analytics of any kind.** Including anonymous, including
  opt-in. The claim "no network requests of its own" is worth more than any
  usage data it would buy.
- **A paid tier or ads.** Not a revenue project.
- **Team features, shared profiles, permissions management.** Export the JSON
  and put it in a repo.

## Open, not decided

- **Rule match feedback.** Showing which rules actually fired would need the
  `declarativeNetRequestFeedback` permission. That is a real diagnostic gap —
  users currently cannot confirm a rule applied — but it adds a permission to
  an extension whose thesis is permission minimalism. Unresolved, and it
  should be resolved on the merits rather than by drift.
- **Cookie header handling.** `Cookie` is in the appendable request-header
  allowlist, so this partly works today. Whether it deserves explicit
  affordances or stays a general-purpose header is undecided.
- **Firefox.** The `declarativeNetRequest` implementation differs. No
  investigation done.

## Rules for changing this document

- A feature moves from "out of scope by choice" to a version only with a
  written reason and a date. Silent additions are how the scope above stops
  meaning anything.
- Nothing moves out of "cannot be built" without adopting `webRequest`, which
  is a different product and should be named as such.
- Evidence of demand does not by itself override an exclusion. The permission
  model is the thesis; if it turns out nobody wants a tool built that way,
  the correct response is to record that, not to dissolve the constraint.
