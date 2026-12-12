// grants.js
// Pure host-permission set arithmetic: profile sets -> which origins to
// request and which to revoke. No chrome.* calls — the caller supplies the
// currently-granted domain set and performs the actual request/remove.
//
// Why this file exists (finding 1b, v0.1.1): create and delete each grew
// their own ad-hoc version of this reasoning inline, and edit grew none at
// all, so a domain dropped during an edit kept its grant forever. One pure
// primitive, three call sites (save, delete, import), one selftest.
//
// Why "grants" and not "permissions": nothing here touches the
// chrome.permissions API. This is set arithmetic over domain strings.

/**
 * Every domain referenced by any profile in the set, deduplicated and
 * sorted. This is the "what SHOULD be granted" side of the invariant.
 */
export function referencedDomains(profiles) {
  return [
    ...new Set((profiles || []).flatMap((p) => p.domains || [])),
  ].sort();
}

/**
 * True for an IPv4 dotted quad. isValidDomain() accepts these (digits and
 * dots are legal label characters), and they are the one host shape where
 * the subdomain pattern below is wrong: "*.192.168.1.5" is a syntactically
 * valid match pattern that matches nothing real, and an IP literal has no
 * subdomains for DNR to match either. IPv6 cannot reach here — isValidDomain
 * rejects colons.
 */
export function isIpLiteral(domain) {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(domain || "");
}

/**
 * The host permission patterns for one configured domain — PLURAL, and that
 * is the whole point of finding 18.
 *
 * THE INVARIANT: the host set covered by these patterns must equal the host
 * set covered by the same domain in DNR's requestDomains. DNR matches the
 * domain AND its subdomains ("example.com" also matches "api.example.com").
 * Through v0.1.3 this function returned "*://example.com/*" alone, which is
 * the exact host only, so every subdomain rule matched in DNR and then
 * no-opped for want of host access — silently, with the popup dot green.
 * See test/selftest.mjs "permission set == DNR host set" for the oracle.
 *
 * Both patterns are emitted, not just the wildcard. "*.example.com" is
 * documented to cover the apex too, so the first entry is redundant by
 * spec — it is kept because (a) it makes the covered set unarguable at the
 * call site rather than resting on one sentence of Chrome documentation,
 * and (b) it is byte-identical to what v0.1.3 granted, so an existing
 * install's grant stays inside the wanted set and is never orphaned by
 * reconcileHostGrants(). Dropping it would turn every upgrade into a stale
 * grant of exactly the kind finding 19 exists to sweep.
 *
 * Ports are deliberately absent: match patterns ignore them, so
 * "*://localhost/*" already covers localhost:3000.
 */
export function originsForDomain(domain) {
  const exact = `*://${domain}/*`;
  return isIpLiteral(domain) ? [exact] : [exact, `*://*.${domain}/*`];
}

/**
 * Flattened, deduplicated, sorted patterns for a domain list. Sorted so the
 * request path and the revoke path produce byte-identical arrays —
 * chrome.permissions.remove() silently does nothing useful if handed a
 * pattern that differs from the granted one.
 */
export function originsFor(domains) {
  return [...new Set((domains || []).flatMap(originsForDomain))].sort();
}

/**
 * The origin patterns v0.1.3 and earlier granted for a domain.
 *
 * Kept as a NAMED HISTORICAL SHAPE rather than inlined at the one call site,
 * because it is not a general-purpose helper and should read as what it is:
 * the old format, retained only long enough to recognize an install that
 * still carries it. If a future release ever changes the pattern set again,
 * this is the seam to extend — not another version constant.
 */
export function legacyOriginsForDomain(domain) {
  return [`*://${domain}/*`];
}

/**
 * Is this domain carrying a pre-0.1.4 grant that no longer suffices?
 *
 * @param {string} domain
 * @param {{legacyGranted: boolean, currentGranted: boolean}} state
 *
 * SELF-EXPIRING BY CONSTRUCTION, and that is the design requirement, not a
 * side effect. A migration notice gated on a version constant outlives the
 * migration and becomes dead code guarded by a number nobody remembers —
 * exactly the accretion SCOPE.md exists to prevent. This is gated on the
 * STATE instead: it can only be true on an install that granted under
 * v0.1.3, and it goes false permanently the moment that domain is
 * re-granted. Nothing has to remember to delete it.
 *
 * The IP guard is belt-and-braces: for an IP literal the legacy shape and
 * the current shape are the same single pattern, so currentGranted false
 * already implies legacyGranted false. Stated explicitly so a future reader
 * does not have to re-derive it.
 */
export function isLegacyOnlyGrant(domain, { legacyGranted, currentGranted }) {
  if (currentGranted) return false;
  if (isIpLiteral(domain)) return false;
  return legacyGranted === true;
}

/**
 * Does this origin pattern have the shape HeaderWright itself generates?
 *
 * A SHAPE TEST, NOT A PROVENANCE TEST, and the distinction is load-bearing
 * enough to state plainly: chrome.permissions.getAll() reports what is held,
 * not who asked for it. There is no field saying whether a grant came from
 * this extension's permissions.request() or from the user working
 * chrome://extensions -> Site access. This function CANNOT tell them apart
 * and does not claim to.
 *
 * What it does establish is narrower: the sweep is confined to patterns of
 * the exact form this extension emits. The all-hosts pattern from
 * optional_host_permissions does not match, so "On all sites" survives. A
 * scheme-specific pattern does not match either, which MAY mean Chrome's own
 * site-access grants are already outside the sweep — that depends on what
 * shape Chrome actually produces, which is an observation nobody has made
 * yet. See SMOKE.md Part 12. Until it is made, read the guarantee as "shape
 * confined" and not as "user grants are safe".
 */
export function isManagedOrigin(pattern) {
  return /^\*:\/\/(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*\/\*$/.test(
    pattern || ""
  );
}

/**
 * Host patterns granted to this extension that no current profile asks for.
 *
 * @param {Array} profiles          the current profile set
 * @param {Array<string>} grantedOrigins  chrome.permissions.getAll().origins
 * @returns {string[]} sorted patterns safe to revoke
 *
 * diffDomainGrants() can only revoke a domain that appeared in
 * previousProfiles, so a grant left behind by an older release — or by an
 * upgrade that changed the pattern shape — is invisible to it forever. This
 * turns the privacy property from "every new operation preserves the
 * invariant" into "the installed extension actively establishes it".
 */
export function staleManagedOrigins(profiles, grantedOrigins) {
  const wanted = new Set(originsFor(referencedDomains(profiles)));
  return (grantedOrigins || [])
    .filter((o) => isManagedOrigin(o) && !wanted.has(o))
    .sort();
}

/**
 * Reconcile host grants across a profile-set change.
 *
 * @param {object} args
 * @param {Array}  args.previousProfiles  profile set before the change
 * @param {Array}  args.nextProfiles      profile set after the change
 * @param {Array<string>} args.grantedDomains  domains holding the COMPLETE
 *   origin set from originsForDomain() — the all-of question
 * @param {Array<string>} [args.heldDomains]  domains holding ANY managed
 *   origin, complete or not — the any-of question. Defaults to
 *   grantedDomains, which is correct whenever the two cannot differ.
 * @returns {{toRequest: string[], toRevoke: string[]}} sorted, deduplicated
 *
 * THE TWO SETS ARE DIFFERENT QUESTIONS, and collapsing them into one was
 * finding 20 — a regression introduced by finding 18's own fix and caught
 * before release, not a pre-existing gap. That fix correctly made the grant
 * check strict so a
 * partially-granted domain could not carry a DNR rule. But this function
 * was still fed that same strict set to decide what to REVOKE, and those
 * are not the same question:
 *
 *   "granted enough to carry a rule?"      -> all-of  -> toRequest
 *   "holds anything worth cleaning up?"    -> any-of  -> toRevoke
 *
 * A domain upgraded from v0.1.3 holds the apex pattern but not the
 * subdomain one, so under a single strict set it was simultaneously not
 * granted enough to use and not granted enough to revoke. It fell through
 * both branches and survived deletion. v0.1.3 revoked it correctly; the
 * strict-everywhere version did not. Verified against the exact README
 * claim it would have broken: "deleting a
 * profile ... releases that domain's permission ... immediately".
 *
 * Three deliberate asymmetries, all load-bearing:
 *
 * 1. toRevoke is diffed against PROFILE membership (referenced before but
 *    not after), then intersected with what is actually HELD. Diffing
 *    against the edited profile alone is the finding-1b bug: a domain
 *    another profile still references must be RETAINED.
 *
 * 2. toRequest is diffed against membership AND grant state, and REVISED in
 *    v0.1.7 — through v0.1.6 it read grant state alone, which made it every
 *    ungranted domain in the surviving set on ANY mutation. A delete cannot
 *    add a domain, so it had nothing new to want and requested anyway:
 *    FINDING-028, where one approval on a delete confirmation granted four
 *    domains the user never approved (OBS-E5, corroborated on a store build
 *    as OBS-F2). The same line re-requested the whole legacy set on any edit,
 *    which is FINDING-024. One line, two findings; they were never adjacent.
 *
 *    THE CLAIM THIS REPLACES WAS FALSE AND IS KEPT HERE IN ITS OWN WORDING,
 *    because it is why the shape survived six releases: "would also silently
 *    delete the only recovery path a denied domain has today — Edit -> Save
 *    re-firing request()". FINDING-002 — the SAME release, v0.1.1 — records
 *    Edit -> Save as the pre-fix workaround "which works and which nothing in
 *    the interface suggested", and ships the clickable chip as the fix. Every
 *    ungranted domain renders as a button that re-fires request() for itself.
 *    It was a second path, never the only one. An absolute claim nobody
 *    checked is what hid this.
 *
 *    Churn-free for the all-granted case still falls out: nothing to request.
 *
 * 3. toRequest uses the STRICT set and toRevoke the PERMISSIVE one, and
 *    the direction matters. Strict-for-request means an added domain that
 *    holds only the legacy apex pattern still reads as ungranted and is
 *    requested in full. Permissive-for-revoke keeps the cleanup path open:
 *    the same domain reads as held, so deleting it releases what it has.
 *    Swapping them would re-break both at once.
 *
 *    WHAT V0.1.7 GIVES UP, STATED SO IT IS A DECISION AND NOT A DISCOVERY:
 *    a legacy or denied domain that is in both profile sets is no longer
 *    re-requested by an unrelated save. Its recovery is the chip, which is
 *    what FINDING-002 built and what the migration notice already tells the
 *    user to use ("Click any underlined domain below to re-approve it") —
 *    a sentence the pre-0.1.7 code contradicted by re-requesting all of them
 *    at once. See antrixy/project-planning/decisions.md, and the chip rows in the v0.1.7 runbook.
 */
export function diffDomainGrants({
  previousProfiles,
  nextProfiles,
  grantedDomains,
  heldDomains,
}) {
  const before = new Set(referencedDomains(previousProfiles));
  const after = new Set(referencedDomains(nextProfiles));
  const granted = new Set(grantedDomains || []);
  // Defaulting to grantedDomains rather than to the empty set is the safe
  // direction: a caller that has not been taught the distinction keeps the
  // pre-finding-20 behaviour instead of silently revoking nothing.
  const held = new Set(heldDomains || grantedDomains || []);

  const toRevoke = [...before].filter((d) => !after.has(d) && held.has(d));
  // FINDING-028 / FINDING-024, v0.1.7. Both diffs now read from MEMBERSHIP
  // first: a domain is only requested if this change ADDED it. What changed is
  // the second clause; the grant intersection stays, so an added-but-already-
  // granted domain still causes no churn.
  const toRequest = [...after].filter((d) => !before.has(d) && !granted.has(d));

  return { toRequest: toRequest.sort(), toRevoke: toRevoke.sort() };
}

// ------------------------------------------------- v0.4.0: the Grant control
//
// AR-04, ruled V4-1 to V4-9 on 2026-12-12 (LEDGER.md, "Decision record —
// v0.4.0"). Save and Import no longer ask for site access; each card that has
// an ungranted domain carries a Grant button and a line naming what it will
// ask for. The pieces that can be pure are here, so the suite can run them.

/**
 * The profile's domains Chrome does not fully hold, in the profile's own
 * order, each once. A domain missing from the grant map counts as ungranted:
 * the chip's own default (popup.js), because understating a grant is
 * correctable and overstating one is the lie finding 18 was.
 *
 * @param {{domains?: string[]}} profile
 * @param {Map<string, {granted: boolean}>} grants  grantStateFor()'s map
 * @returns {string[]}
 */
export function ungrantedDomains(profile, grants) {
  const seen = new Set();
  const out = [];
  for (const domain of (profile && profile.domains) || []) {
    if (seen.has(domain)) continue;
    seen.add(domain);
    const state = grants && typeof grants.get === "function" ? grants.get(domain) : undefined;
    if (!(state && state.granted)) out.push(domain);
  }
  return out;
}

const listInProse = (items) =>
  items.length === 1
    ? items[0]
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/**
 * The card's access-needed line (V4-2, V4-4), word for word as frozen in
 * test/PREDICTIONS-2026-12-12-v040.md §1. Visible text, so the scope reaches
 * keyboard and screen-reader users: the Grant button points at it with
 * aria-describedby, and no part of it lives only in a hover.
 *
 * @param {string[]} domains  ungrantedDomains(), never empty
 * @returns {string}
 */
export function accessNeededText(domains) {
  if (domains.length === 1) {
    return `Access needed for ${domains[0]} (and its subdomains). ` +
      "Header changes won't apply on that domain until you grant access.";
  }
  const tail = "Header changes won't apply on those domains until you grant access.";
  if (domains.length <= 3) {
    return `Access needed for ${listInProse(domains)} (and their subdomains). ${tail}`;
  }
  return `Access needed for ${domains.length} domains (and their subdomains): ` +
    `${domains.join(", ")}. ${tail}`;
}

/**
 * The Grant button's label: the one domain by name, or the count.
 *
 * @param {string[]} domains  ungrantedDomains(), never empty
 * @returns {string}
 */
export function grantButtonLabel(domains) {
  return domains.length === 1
    ? `Grant access to ${domains[0]}`
    : `Grant access to ${domains.length} domains`;
}

/**
 * Asks Chrome for `origins` and names the outcome (V4-5): "granted",
 * "declined" for a request that resolved false, or { error } for one that
 * was rejected, which is an error and not a decline.
 *
 * NOT ASYNC, deliberately: request() is called before this function returns,
 * with nothing awaited first, so a click that calls requestAccess() as its
 * first await is still inside its gesture (V4-3). The dialog Chrome opens
 * destroys the popup's context, so a caller can rely on nothing after the
 * await.
 *
 * @param {(opts: {origins: string[]}) => Promise<boolean>} request
 * @param {string[]} origins
 * @returns {Promise<"granted" | "declined" | {error: unknown}>}
 */
export function requestAccess(request, origins) {
  let pending;
  try {
    pending = request({ origins });
  } catch (error) {
    return Promise.resolve({ error });
  }
  return Promise.resolve(pending).then(
    (granted) => (granted ? "granted" : "declined"),
    (error) => ({ error }),
  );
}

// ------------------------------------------------------- v0.4.0: AR-13a
//
// permissions.remove() resolves false, or rejects, when Chrome keeps the
// grant: a required permission, say, which "You cannot remove required
// permissions." names. Before v0.4.0 both callers discarded the result, so a
// revoke that did not happen read exactly like one that did (V4-6, V4-7).

/**
 * Removes `origins` and says whether Chrome actually did. Never throws.
 *
 * @param {(opts: {origins: string[]}) => Promise<boolean>} remove
 * @param {string[]} origins
 * @returns {Promise<{ok: true} | {ok: false, origins: string[], error: unknown}>}
 */
export async function removeOrigins(remove, origins) {
  if (!origins || origins.length === 0) return { ok: true };
  try {
    const removed = await remove({ origins });
    if (removed) return { ok: true };
    return { ok: false, origins, error: new Error("remove() returned false") };
  } catch (error) {
    return { ok: false, origins, error };
  }
}

/**
 * The popup's notice for a failed removal, word for word as frozen in
 * test/PREDICTIONS-2026-12-12-v040.md §1.
 *
 * @param {string[]} origins
 * @returns {string}
 */
export function removalFailureText(origins) {
  return `Could not remove access to ${origins.join(", ")}. ` +
    "Remove it in chrome://extensions → HeaderWright → Details → Site access.";
}
