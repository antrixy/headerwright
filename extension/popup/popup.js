// popup.js — HeaderWright popup.
// Writes to chrome.storage.local only; sw.js owns rule sync and reacts to
// storage changes, so no messaging between the two is needed.
//
// The one thing that MUST live here and not in sw.js:
// chrome.permissions.request() requires a direct user gesture, so it is
// called inside the Save button's click handler. A service worker has no
// gesture to inherit, so this cannot move to sw.js no matter how much
// tidier that would be.

import {
  validateHeaderEntry,
  isValidDomain,
  isValidRuleId,
  nextRuleId,
  normalizeDomains,
  MAX_UNSAFE_DYNAMIC_RULES,
} from "../lib/rules.js";
import {
  serializeProfiles,
  parseProfilesFile,
  profileDigest,
  checkEditBase,
  describeEditRefusal,
} from "../lib/canonical.js";
import {
  diffDomainGrants,
  referencedDomains,
  originsForDomain,
  originsFor,
  legacyOriginsForDomain,
  isLegacyOnlyGrant,
  ungrantedDomains,
  accessNeededText,
  grantButtonLabel,
  requestAccess,
  removeOrigins,
  removalFailureText,
} from "../lib/grants.js";
import {
  findCollisions,
  collidingProfileIds,
  describeCollisions,
  describeSaveRefusal,
  sideOf,
} from "../lib/collisions.js";
import {
  classify,
  describeSync,
  configRevision,
  readSyncRecord,
} from "../lib/status.js";
import {
  formToDraft,
  draftToForm,
  draftDiffersFromProfile,
  profileToFormShape,
  draftKeyFor,
  draftFor,
  baseForEditor,
  createDraftStore,
  createDraftSession,
  DRAFT_NOT_KEPT,
} from "../lib/draft.js";
import {
  checkProfilesBudget,
  fitsDraftsBudget,
  describeSaveBudgetRefusal,
  describeImportBudgetRefusal,
  DRAFT_NOT_KEPT_NOTICE,
} from "../lib/budget.js";
import {
  createSerialQueue,
  createDebounced,
  runThenAlways,
  createActionGate,
  ACTION_REFUSED,
} from "../lib/queue.js";
import { decodeStoredState } from "../lib/stored.js";
import {
  describeReadback,
  readbackCells,
  READBACK_CAPTION,
  READBACK_COLUMNS,
  READBACK_NOTES,
  valueIsCut,
  placeValuePopover,
} from "../lib/readback.js";

const STORAGE_KEY_PROFILES = "hw:profiles";
const STORAGE_KEY_ENABLED = "hw:enabled";
const STORAGE_KEY_SYNC = "hw:sync";
// FINDING-042. chrome.storage.SESSION, not local: a draft that outlives the
// browser is stale confusion rather than rescued work, and session clears
// itself without us having to decide when a draft has gone off.
const STORAGE_KEY_DRAFTS = "hw:drafts";

const $ = (id) => document.getElementById(id);

let editingProfileId = null; // null = creating a new profile
// AR-01b. The digest of the profile the editor was opened on: what the user
// was SHOWN, not whatever storage holds by the time they press Save. null for
// a new profile, which has no base to compare against.
let editingBaseDigest = null;

// ---------------------------------------------------------------- storage

// Domains are normalized on the way OUT of storage, not only on the way in.
// Both write paths (form and import) already store a normalized set, so this
// is for profiles written by v0.1.1 and earlier, which could hold duplicates.
// Without it, finding 7's visible symptom would survive the upgrade for any
// existing profile until its owner happened to re-save it: the chip list
// renders profile.domains directly while the status line counts
// referencedDomains(), which has always deduplicated. Normalizing here is what
// makes those two counts agree BY CONSTRUCTION rather than by two call sites
// remembering to agree. Same posture as A2 — storage is untrusted input.
// THE SAME DECODER THE WORKER USES. This function used to hold the popup's own
// interpretation of stored data — `(stored[KEY] || []).map(...)` — which meant
// a truthy non-array threw here, and a nested malformed record could fail
// during render or collision computation. More importantly it meant the popup
// and the worker could DISAGREE about which profiles exist: the worker would
// drop a record the popup still listed and offered to edit.
//
// Both now route through lib/stored.js, which routes through lib/profile.js.
// If a profile is not shown here, it is because the worker will not apply it.
async function getProfiles() {
  const stored = await chrome.storage.local.get([
    STORAGE_KEY_PROFILES,
    STORAGE_KEY_ENABLED,
  ]);
  const state = decodeStoredState(stored, {
    profiles: STORAGE_KEY_PROFILES,
    enabled: STORAGE_KEY_ENABLED,
  });
  // Reported rather than swallowed. A dropped record is invisible to the user
  // otherwise — the profile simply is not there, with no account of why.
  if (state.problems.length > 0) {
    console.warn(
      `HeaderWright: ${state.problems.length} stored profile(s) could not be ` +
        `read and are not shown: ${state.problems.join("; ")}`
    );
  }
  return state.profiles;
}

async function setProfiles(profiles) {
  await chrome.storage.local.set({ [STORAGE_KEY_PROFILES]: profiles });
}

// ------------------------------------------------------------ drafts (F042)
//
// KEYED BY PROFILE, and the key is lib/draft.js's: the profile's id, or "new"
// for a profile not saved yet. Why a map and not a single draft, and why a
// "new" draft has no card marker, is written there.
//
// AR-02 (s3). ONE STORE, ONE QUEUE. Every read and write of hw:drafts goes
// through the store below, so no read-modify-write overlaps another and each
// sees the ones before it. The editor writes through a SESSION on that same
// store. Save, Cancel and Revert to saved end the session before its draft is
// dropped, so a keystroke that arrives while the drop is in flight cannot
// write the draft back.
//
// DR-02 (s5). The drafts map has a budget of its own (lib/budget.js); a draft
// that would take the map over it is not written, and persistDraft says so on
// screen.
const draftStore = createDraftStore({
  read: async () =>
    (await chrome.storage.session.get(STORAGE_KEY_DRAFTS))?.[STORAGE_KEY_DRAFTS],
  write: (drafts) => chrome.storage.session.set({ [STORAGE_KEY_DRAFTS]: drafts }),
  fits: fitsDraftsBudget,
});
const draftSession = createDraftSession(draftStore);

async function getDrafts() {
  try {
    return await draftStore.read();
  } catch (err) {
    // A draft store that cannot be read is not worth failing the popup over.
    // The user sees their saved profiles, which is where they were before this
    // feature existed.
    console.error("HeaderWright: could not read drafts —", err);
    return {};
  }
}

async function getEnabled() {
  const stored = await chrome.storage.local.get(STORAGE_KEY_ENABLED);
  return stored[STORAGE_KEY_ENABLED] === true;
}

async function setEnabled(enabled) {
  await chrome.storage.local.set({ [STORAGE_KEY_ENABLED]: enabled });
}

// Written by sw.js after every rule registration attempt. Absent until the
// first sync has run, which is not a failure — see DEFAULT_SYNC_STATE.
// Migrated on read: an install upgrading from v0.1.x still holds a {ok, error}
// record, and the worker may not rewrite it until something changes. The shape
// check that used to live here — `typeof state.ok !== "boolean"` — would
// discard a v2 record entirely, since v2 has no `ok` field.
async function getSyncState() {
  const stored = await chrome.storage.local.get(STORAGE_KEY_SYNC);
  return readSyncRecord(stored[STORAGE_KEY_SYNC]);
}

// ------------------------------------------------------------- grants

/**
 * Grant state for every domain in one pass.
 *
 * THREE FACTS PER DOMAIN, because finding 20 established that they are not
 * the same fact:
 *
 *   granted     all-of: holds the COMPLETE origin set, so it may carry a
 *               DNR rule and show a green dot
 *   heldOrigins any-of: which managed origins it actually holds, so a
 *               revoke can release exactly those and nothing else
 *   legacyOnly  holds the pre-0.1.4 apex pattern but not the current set,
 *               so it needs the migration notice
 *
 * A domain upgraded from v0.1.3 is granted=false with a non-empty
 * heldOrigins. Reading only `granted` is what let it survive deletion.
 *
 * Replaces the per-chip contains() call. renderDomainChip() used to make one
 * per CHIP, so a domain referenced by three profiles was checked three times
 * — the cost the debouncer at the bottom of this file exists to contain.
 * This checks each UNIQUE domain once. The per-origin breakdown costs extra
 * calls only for domains that came back ungranted, which is the uncommon
 * case and the only one where the breakdown changes any decision.
 *
 * @returns {Promise<Map<string, {granted: boolean, heldOrigins: string[],
 *   legacyOnly: boolean}>>}
 */
async function grantStateFor(domains) {
  const unique = [...new Set(domains || [])];
  const entries = await Promise.all(
    unique.map(async (domain) => {
      const origins = originsForDomain(domain);
      const granted = await chrome.permissions.contains({ origins });

      if (granted) {
        return [domain, { granted: true, heldOrigins: origins, legacyOnly: false }];
      }

      // Ungranted: find out WHICH patterns are held. Asked per origin rather
      // than inferred from array position — originsForDomain() is free to
      // change its ordering or its contents, and a revoke path that silently
      // depends on index 0 being the apex is the kind of coupling finding 1a
      // was made of.
      const held = await Promise.all(
        origins.map(async (o) =>
          (await chrome.permissions.contains({ origins: [o] })) ? o : null
        )
      );
      const heldOrigins = held.filter((o) => o !== null);
      const legacyGranted = legacyOriginsForDomain(domain).every((o) =>
        heldOrigins.includes(o)
      );

      return [
        domain,
        {
          granted: false,
          heldOrigins,
          legacyOnly: isLegacyOnlyGrant(domain, {
            legacyGranted,
            currentGranted: false,
          }),
        },
      ];
    })
  );
  return new Map(entries);
}

/**
 * The one grant-reconciliation path, shared by save, delete, and import.
 * Before v0.1.1 each of those had its own inline version of this reasoning
 * and the edit path had none at all — finding 1b. The set arithmetic is
 * pure and lives in lib/grants.js; this function is only the chrome.*
 * wiring around it.
 *
 * REVOKE ONLY, from v0.4.0 (AR-04, ruled V4-1). Save and Import used to end
 * here with chrome.permissions.request() for every domain the change added:
 * a native dialog at the end of unbounded storage, render and collision work
 * inside one click, correct only while that work stayed fast enough to keep
 * the gesture. A domain the change adds is now stored ungranted, and the
 * card's Grant button asks for it as the first thing its own click does.
 * diffDomainGrants() still reports toRequest; this path no longer acts on it.
 *
 * MUST be called AFTER the profile write and after renderList(). Callers
 * reach it through runThenAlways(renderList, ...), so a failed render cannot
 * skip it (FINDING-046): a lost remove() leaves a stale grant behind
 * silently, which is finding 1's symptom.
 */
async function reconcileGrants(previousProfiles, nextProfiles) {
  const state = await grantStateFor([
    ...referencedDomains(previousProfiles),
    ...referencedDomains(nextProfiles),
  ]);

  // FINDING 20. These two lists differ only for a domain mid-migration, and
  // that domain is exactly the one the strict-everywhere version lost
  // track of. Feeding the strict
  // list to both sides is the regression.
  const grantedDomains = [...state].filter(([, s]) => s.granted).map(([d]) => d);
  const heldDomains = [...state]
    .filter(([, s]) => s.heldOrigins.length > 0)
    .map(([d]) => d);

  const { toRevoke } = diffDomainGrants({
    previousProfiles,
    nextProfiles,
    grantedDomains,
    heldDomains,
  });

  if (toRevoke.length > 0) {
    // Exactly what is held, not what a full grant would look like. Chrome
    // treats removing an unheld origin as a no-op, but relying on that turns
    // an observation into a load-bearing assumption for the privacy
    // invariant, and the state map already knows the true answer.
    const origins = toRevoke.flatMap((d) => state.get(d)?.heldOrigins || []);
    // AR-13a (V4-6): Chrome can keep a grant and say so only through the
    // result. A removal that did not happen is shown, never passed off as
    // done: the chips re-render from what Chrome holds, and the notice says
    // what is still held and where to remove it.
    const result = await removeOrigins(
      chrome.permissions.remove.bind(chrome.permissions),
      origins,
    );
    if (!result.ok) {
      const text = removalFailureText(result.origins);
      console.error(`HeaderWright: ${text}`, result.error);
      showAccessNotice(text);
    }
  }

  if (toRevoke.length > 0) await renderList();
}

// ------------------------------------------------------------ list view

/**
 * The finding-18 upgrade notice.
 *
 * NOT A NEW FEATURE, and this is a deliberate reading of the patch policy
 * rather than a second recorded exception after finding 10. Finding 10 added
 * a capability the extension did not have. This adds no capability: v0.1.4
 * invalidates grants the user already made, and a fix that breaks working
 * configurations without saying why is an INCOMPLETE FIX. The migration
 * explanation is part of the remediation.
 *
 * There is also no other channel to say it in. No telemetry, no update page,
 * no content script, and store release notes are not read. If the popup does
 * not say it, nothing does — and a user whose extension quietly stopped
 * working does not file a bug, they uninstall.
 *
 * SELF-EXPIRING: driven entirely by isLegacyOnlyGrant(), which can only be
 * true on an install that granted under v0.1.3 and goes false permanently
 * once re-granted. No version constant, no cleanup task, nothing to remember
 * to delete. On a fresh install this branch is unreachable.
 *
 * Lives OUTSIDE #profile-list for finding 8's reason: renderListNow() clears
 * that container on every render, including renders arriving from storage
 * events mid-read.
 */
function renderMigrationNotice(grants) {
  const el = $("migration-notice");
  const n = [...grants.values()].filter((s) => s.legacyOnly).length;

  el.classList.toggle("hidden", n === 0);
  if (n === 0) return;

  // Describes what happened and what it costs. No apology, no reassurance,
  // no "click here" urgency — the chips are already the affordance, and the
  // notice's job is to explain the gray dots, not to sell the fix.
  //
  // FINDING-023, and this is the load-bearing half of that fix. The chip's
  // `title` distinguishes "granted under an older version" from "never
  // granted", and that distinction existed IN THE TOOLTIP AND NOWHERE ELSE —
  // so a tooltip that does not render made it unreachable outside DevTools.
  // Naming the marker here moves it into the DOM: `.migrating` chips are the
  // only ones carrying the dashed underline (an ordinary ungranted chip has a
  // dashed BORDER and no underline), so "underlined" picks out exactly the
  // domains this notice is counting. Whether the tooltip itself renders is a
  // separate question, and the answer no longer decides whether the user can
  // reach the explanation.
  el.textContent =
    `HeaderWright now requests access to subdomains, so headers set for ` +
    `example.com also apply on api.example.com. ${n} domain` +
    `${n === 1 ? "" : "s"} granted under an earlier version ` +
    `${n === 1 ? "does" : "do"} not cover this yet, and ` +
    `${n === 1 ? "its" : "their"} headers will not apply until re-approved. ` +
    `Click any underlined domain below to re-approve it.`;
}

async function renderListNow() {
  const profiles = await getProfiles();
  const list = $("profile-list");
  // V4-4: a Grant button that has focus keeps it across a re-render, which a
  // storage event can start at any moment; so does the one Save just asked
  // to be focused (pendingGrantFocus).
  const focusedGrant = document.activeElement?.dataset?.grantFor ?? null;
  list.textContent = "";
  valueCellObserver.disconnect();
  hideValuePopover();
  $("empty").classList.toggle("hidden", profiles.length > 0);

  // One permission pass for the whole render, read from below rather than
  // per chip. Also the input to the migration notice, which has to be
  // decided BEFORE the chips are built so it can count them.
  const grants = await grantStateFor(referencedDomains(profiles));
  renderMigrationNotice(grants);

  // FINDING-021, marked per profile. Computed ONCE for the whole render rather
  // than per card, both because it is a property of the pair and because a
  // per-card recomputation would be O(n^2) renders deep.
  //
  // CONFIGURED domains, not granted ones — the other half of the two-inputs
  // split in lib/collisions.js. A collision is a defect in the configuration,
  // so the marker should be stable rather than appearing and vanishing as the
  // user grants and denies domains. sw.js asks the narrower question when it
  // decides what to actually register.
  const collisions = findCollisions(
    profiles,
    (entry) => validateHeaderEntry(entry).valid
  );
  const nameById = new Map(profiles.map((p) => [p.id, p.name]));
  const drafts = await getDrafts();

  // FINDING-040 / FINDING-043: what Chrome has REGISTERED, read once per
  // render and joined by id — a profile's id IS its DNR rule id. The sync
  // state is classified from the same inputs updateStatusLine() uses, so the
  // cards and the status line cannot disagree about whether the registered
  // rules are current. A rejected read must not take the list down with it:
  // every card then says the rule could not be read, which is true.
  const readbackEnabled = await getEnabled();
  const syncState = classify({
    enabled: readbackEnabled,
    desiredRevision: configRevision(profiles, readbackEnabled),
    record: await getSyncState(),
  });
  let registeredById = null;
  try {
    const registered = await chrome.declarativeNetRequest.getDynamicRules();
    registeredById = new Map(registered.map((rule) => [rule.id, rule]));
  } catch (err) {
    console.error("HeaderWright: could not read registered rules \u2014", err);
  }
  const registration = { syncState, registeredById };

  for (const profile of profiles) {
    list.appendChild(
      renderProfileCard(profile, grants, collisions, nameById, drafts, registration)
    );
  }
  const grantFocusId = focusedGrant ?? pendingGrantFocus;
  if (grantFocusId !== null) {
    const button = [...list.querySelectorAll("button.grant")]
      .find((b) => b.dataset.grantFor === String(grantFocusId));
    if (button) button.focus();
  }
  // UI-05a (UA3): measured once the cards are in the DOM, and again by the
  // observer whenever a cell's size changes.
  for (const cell of list.querySelectorAll(".rb-value")) {
    measureValueCell(cell);
    valueCellObserver.observe(cell);
  }

  // Retract a pending question whose subject no longer exists. Reachable now
  // that finding 8's listener re-renders on storage events: the profile could
  // be removed by another context while the confirmation sits open, and a
  // confirm naming a profile that is already gone is worse than no confirm.
  if (pendingDeleteId !== null &&
      !profiles.some((p) => p.id === pendingDeleteId)) {
    hideDeleteConfirm();
  }

  await updateStatusLine(profiles, grants);
}

// SERIALIZED, and nothing calls renderListNow directly — the same wiring rule
// as sw.js's syncRules, and the one mistake that would silently void this.
//
// renderListNow clears the list and then awaits a permissions.contains() per
// chip before appending, so it yields repeatedly with the DOM half-built. Two
// overlapping runs therefore interleave: the second clears what the first has
// already appended, and the first keeps appending into a list the second is
// also filling. Until v0.1.2 every render was triggered by a popup action and
// awaited in sequence, so this was hard to reach. The storage listener below
// makes renders arrive independently of anything the user is doing, which is
// precisely what turns an unreachable race into a reachable one. Same family
// as finding 5, and the same primitive fixes it.
const renderList = createSerialQueue(renderListNow, (err) => {
  console.error("HeaderWright: popup render failed —", err);
});

// AR-07a, FINDING-047. ONE gate for every mutating control, so one popup UI
// mutation runs at a time across all of them: the interim mutation contract in
// LEDGER.md. A click while one runs is REFUSED, not queued (ruled 2026-09-24).
// The busy signal disables the controls; the gate refuses anything that
// arrives anyway, such as keyboard activation.
//
// Static controls take `disabled`. Grant chips do NOT: they are rebuilt on
// every render, and a render can start while an action runs and append its
// chips after the gate reopens, which would leave a chip stuck disabled. That
// chip is the only in-app recovery for an ungranted domain (FINDING-002), so
// chips take their state from a class on body instead, which no render can
// leave stale.
const MUTATING_CONTROL_IDS = [
  "f-save",
  "delete-proceed",
  "import-replace",
  "master-toggle",
  "f-cancel",
  "draft-revert",
];

function setMutationBusy(busy) {
  for (const id of MUTATING_CONTROL_IDS) $(id).disabled = busy;
  document.body.classList.toggle("mutating", busy);
  // v0.4.0: an access error is about the last action; the next one starts
  // clean. Synchronous, so a Grant click still reaches request() first.
  if (busy) {
    hideAccessNotice();
    pendingGrantFocus = null;
  }
}

// v0.4.0 (V4-5, V4-6). The one place an access error is shown: outside
// #profile-list, so a render cannot erase it, and role="alert", so a screen
// reader hears it when it appears.
function showAccessNotice(text) {
  const notice = $("access-notice");
  notice.textContent = text;
  notice.classList.remove("hidden");
}

function hideAccessNotice() {
  const notice = $("access-notice");
  notice.textContent = "";
  notice.classList.add("hidden");
}

// V4-5. Reached only when the popup survives the request: no dialog was
// shown, or it resolved with the popup still open. A decline needs no word,
// the access-needed line still says what is missing; a rejected request is
// an error and says so.
async function afterAccessRequest(outcome) {
  if (outcome === "granted") {
    await renderList();
  } else if (outcome !== "declined") {
    const err = outcome && outcome.error;
    showAccessNotice(`Could not request access: ${err && err.message ? err.message : String(err)}`);
  }
}

// Set by Save for the profile it just stored, read by the next renders: V4-4
// moves focus to that card's Grant button. Cleared by the next mutation.
let pendingGrantFocus = null;

const runMutation = createActionGate(setMutationBusy);

// Editor-style status line: the one-glance truth about what is actually
// in effect right now. Domain counts are deduplicated across profiles.
// `grants` is optional: renderListNow has already made the permission pass
// and hands it down rather than paying for a second one. Since 2026-09-21
// renderListNow is the ONLY caller — the master toggle used to call this
// directly and now re-renders the list, because the cards' readback depends
// on the toggle too. The fallback pass is kept so a future caller without a
// render in flight still gets a truthful line.
async function updateStatusLine(profiles, grants) {
  const enabled = await getEnabled();
  const sync = await getSyncState();
  const allDomains = referencedDomains(profiles);
  const state = grants || (await grantStateFor(allDomains));
  const grantedCount = allDomains.filter(
    (d) => state.get(d)?.granted
  ).length;
  const n = profiles.length;
  // COMPUTED ONCE. The status text and its tooltip must classify the same
  // record against the same revision, or they can disagree on screen.
  const revision = configRevision(profiles, enabled);
  const parts = [
    `${n} profile${n === 1 ? "" : "s"}`,
    `${grantedCount}/${allDomains.length} domain${allDomains.length === 1 ? "" : "s"} granted`,
    // THE REVISION IS WHAT STOPS A STALE SUCCESS READING AS CURRENT. The popup
    // can render from a storage change before the worker has reconciled, so
    // without it new profiles get paired with the old successful record and
    // the line claims they are applying. Computed from the same decoded
    // profiles the worker uses, through the same module.
    describeSync({ enabled, desiredRevision: revision, record: sync }),
  ];
  const line = $("status-line");
  line.textContent = parts.join(" \u00b7 ");
  // The exact reason belongs somewhere reachable but not shouted: the third
  // segment already states that rules are not active, and this explains why
  // without the popup growing an error panel it does not otherwise need.
  // `sync.ok` NO LONGER EXISTS. The v2 record carries a state, and reading a
  // missing boolean would have made every failure look like a success — the
  // exact class of silent misreport this change is closing.
  //
  // The tooltip now explains whichever thing is not simply working: a rejected
  // registration, or profiles that did not make it onto the wire. Skipped
  // profiles used to be computed and discarded, so this reason had nowhere to
  // appear at all.
  const syncState = classify({ enabled, desiredRevision: revision, record: sync });
  const notRegistered = [
    ...sync.skipped.map((s) => `profile ${s.profileId}`),
    ...sync.dropped,
  ];
  line.title =
    syncState === "failed"
      ? `Chrome rejected the last rule registration: ${sync.error || "unknown error"}`
      : notRegistered.length > 0
        ? `Not registered: ${notRegistered.join("; ")}`
        : "";
  line.classList.toggle("sync-failed", syncState === "failed");
  line.classList.toggle("sync-partial", syncState === "partial");
}

function renderProfileCard(profile, grants, collisions, nameById, drafts, registration) {
  const card = document.createElement("div");
  card.className = "profile";

  const row1 = document.createElement("div");
  row1.className = "row1";

  const name = document.createElement("span");
  name.className = "name";
  name.textContent = profile.name;

  const actions = document.createElement("span");
  actions.className = "actions";

  const editBtn = document.createElement("button");
  editBtn.className = "quiet";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => openEditor(profile));

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "danger-quiet";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => requestDelete(profile));

  actions.append(editBtn, deleteBtn);
  row1.append(name, actions);

  const meta = document.createElement("div");
  meta.className = "meta";
  const n = (profile.headers || []).length;
  meta.textContent = `${n} header${n === 1 ? "" : "s"}`;

  const domains = document.createElement("div");
  domains.className = "domains";
  for (const domain of profile.domains || []) {
    domains.appendChild(renderDomainChip(domain, grants));
  }

  // FINDING-040 / FINDING-043. The registered rule, one line per entry, under
  // the header count. This is the getDynamicRules() pre-read every runbook
  // demands, moved from the service worker console onto the card: a `set`
  // the operator meant as a `remove` now reads "set", and X-Forwarded no
  // longer looks like X-Forwarded-For. textContent only — header names and
  // values are user-supplied.
  const readback =
    registration && registration.registeredById
      ? describeReadback({
          syncState: registration.syncState,
          rule: registration.registeredById.get(profile.id) ?? null,
        })
      : { kind: "unreadable", note: READBACK_NOTES.unreadable, lines: [] };
  const readbackBox = document.createElement("div");
  readbackBox.className = "readback";
  if (readback.note) {
    const note = document.createElement("div");
    note.className = "readback-note";
    note.textContent = readback.note;
    readbackBox.appendChild(note);
  }
  if (readback.lines.length > 0) {
    readbackBox.appendChild(renderReadbackTable(readback.lines));
  }

  // v0.4.0 (V4-2, V4-4). Added, never substituted: the readback above still
  // says what Chrome holds, which for a partly granted profile is a live rule
  // on its granted domains. The line names the scope in visible text and the
  // button points at it, so the scope does not live in a hover.
  const ungranted = ungrantedDomains(profile, grants);
  let accessBox = null;
  if (ungranted.length > 0) {
    accessBox = document.createElement("div");
    accessBox.className = "access";
    const line = document.createElement("div");
    line.className = "access-needed";
    line.id = `access-needed-${profile.id}`;
    line.textContent = accessNeededText(ungranted);
    const grantBtn = document.createElement("button");
    grantBtn.type = "button";
    grantBtn.className = "grant";
    grantBtn.dataset.grantFor = String(profile.id);
    grantBtn.textContent = grantButtonLabel(ungranted);
    grantBtn.setAttribute("aria-describedby", line.id);
    // Fixed at render (V4-3): the click asks for exactly what the line says,
    // with nothing to compute or await before the request.
    const origins = originsFor(ungranted);
    grantBtn.addEventListener("click", () => runMutation(async () => {
      const outcome = await requestAccess(
        (opts) => chrome.permissions.request(opts),
        origins,
      );
      await afterAccessRequest(outcome);
    }));
    accessBox.append(line, grantBtn);
  }

  card.append(row1, meta, readbackBox);
  if (accessBox) card.append(accessBox);
  card.append(domains);

  // FINDING-042's honesty surface, the same move as the collision marker
  // above: the card otherwise reads as though what is stored is what the user
  // last wrote. Only marked when the draft actually DIFFERS from the saved
  // profile — opening the editor and closing it again leaves a draft that
  // matches storage, and nagging about that would teach the user to ignore
  // the marker, which is the one thing it cannot afford.
  // AR-02: only a valid draft that names this profile. draftFor decides.
  const draft = draftFor(drafts, profile.id);
  if (draft && draftDiffersFromProfile(draft, profile, sideOf)) {
    const unsaved = document.createElement("div");
    unsaved.className = "unsaved";
    unsaved.textContent = "Unsaved changes — open Edit to resume";
    card.appendChild(unsaved);
  }

  // FINDING-021's honesty surface. Without it the card shows green dots and
  // the status line reads "applying" while this profile's header silently
  // loses to another — the same class of false assertion as FINDING-004's
  // badge and FINDING-001a's Details panel. Removing a false assertion is a
  // FIX by the patch policy, so this marker is NOT a deviation the way
  // FINDING-010's confirmation was.
  //
  // textContent, never innerHTML: profile names are user-supplied and reach
  // this string through describeCollisions().
  const collisionText = describeCollisions(
    collisions,
    profile.id,
    (id) => (nameById ? nameById.get(id) : null)
  );
  if (collisionText) {
    const warning = document.createElement("div");
    warning.classList.add("collision");
    warning.textContent = collisionText;
    card.appendChild(warning);
  }

  return card;
}

// UI-05a (v0.3.0, ruled UA2, UA5, UA7). The registered rule as a table, one
// row per entry, under a caption and a header row a screen reader can name.
// Every cell is written as text: header names and values are user-supplied.
// The name never shrinks below its own width up to 200 px and then wraps; a
// value takes the rest of the row and is cut with a visible ellipsis (the
// stylesheet's rules, beside the .profile rules).
function renderReadbackTable(lines) {
  const table = document.createElement("table");
  table.className = "rules";
  const caption = document.createElement("caption");
  caption.textContent = READBACK_CAPTION;
  const head = document.createElement("tr");
  for (const label of READBACK_COLUMNS) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = label;
    head.appendChild(th);
  }
  const thead = document.createElement("thead");
  thead.appendChild(head);
  const tbody = document.createElement("tbody");
  for (const line of lines) {
    const cells = readbackCells(line);
    const row = document.createElement("tr");
    const type = document.createElement("td");
    type.className = "rb-type";
    type.textContent = cells.type;
    const action = document.createElement("td");
    action.className = "rb-action";
    action.textContent = cells.action;
    const header = document.createElement("td");
    header.className = "rb-header";
    const name = document.createElement("div");
    name.className = "rb-name";
    name.textContent = cells.header;
    header.appendChild(name);
    const value = document.createElement("td");
    value.className = "rb-value";
    value.textContent = cells.value;
    row.append(type, action, header, value);
    tbody.appendChild(row);
  }
  table.append(caption, thead, tbody);
  return table;
}

// UI-05a (v0.3.0, ruled UA3, UA4, UA7). A value longer than its cell is cut
// with a visible ellipsis, and only such a cell is a tab stop. Hover or focus
// shows it whole in one popover, in the top layer so the scrolling list
// cannot clip it, holding exactly the cell's text. The popover is aria-hidden:
// the cell's own text is already the whole value for a screen reader.
const valuePopover = $("value-popover");
let valuePopoverCell = null;

function measureValueCell(cell) {
  const cut = valueIsCut(cell.scrollWidth, cell.clientWidth);
  cell.classList.toggle("cut", cut);
  if (cut) cell.tabIndex = 0;
  else cell.removeAttribute("tabindex");
}

// A width can change without a render (a confirm box brings in the
// scrollbar, the zoom changes), so every value cell is measured again then.
const valueCellObserver = new ResizeObserver((entries) => {
  for (const entry of entries) measureValueCell(entry.target);
});

function showValuePopover(cell) {
  valuePopoverCell = cell;
  valuePopover.textContent = cell.textContent;
  const table = cell.closest("table").getBoundingClientRect();
  valuePopover.style.left = `${table.left}px`;
  valuePopover.style.maxWidth = `${table.width}px`;
  valuePopover.style.maxHeight = "";
  valuePopover.style.top = "";
  valuePopover.style.bottom = "";
  if (!valuePopover.matches(":popover-open")) valuePopover.showPopover();
  const main = document.querySelector("main").getBoundingClientRect();
  const place = placeValuePopover({
    cell: cell.getBoundingClientRect(),
    bounds: { top: main.top, bottom: main.bottom },
    viewportHeight: window.innerHeight,
    height: valuePopover.offsetHeight,
  });
  valuePopover.style.maxHeight = `${place.maxHeight}px`;
  if (place.top !== null) valuePopover.style.top = `${place.top}px`;
  else valuePopover.style.bottom = `${place.bottom}px`;
}

function hideValuePopover() {
  valuePopoverCell = null;
  if (valuePopover.matches(":popover-open")) valuePopover.hidePopover();
}

function renderDomainChip(domain, grants) {
  // Default to ungranted for a domain the pass somehow missed: a gray dot on
  // a granted domain is a visible, correctable understatement, while a green
  // dot on an ungranted one is the exact lie finding 18 was.
  const { granted, legacyOnly } =
    grants.get(domain) || { granted: false, legacyOnly: false };

  // An UNGRANTED domain is rendered as a button, a granted one as plain text.
  // Finding 2, option 1: before v0.1.1 the only way to re-fire request() for
  // a domain whose dialog was denied was Edit then Save — which works, and
  // which nothing in the UI suggests, so a profile could sit permanently
  // non-functional with no in-app recovery.
  //
  // GRANT-ONLY, deliberately. Making the granted chip a revoke control is a
  // symmetric toggle, and a toggle over a SHARED domain has unresolved
  // meaning: revoking one profile's chip would silently break every other
  // profile referencing that host. That is design work, not a patch, and it
  // queues to its own version. This exposes an existing path and nothing more.
  const chip = document.createElement(granted ? "span" : "button");
  chip.className = granted ? "domain mono" : "domain mono grantable";

  const dot = document.createElement("span");
  dot.className = "dot";
  if (granted) dot.classList.add("granted");

  if (legacyOnly) chip.classList.add("migrating");

  // THE GREEN-DOT TOOLTIP USED TO SAY "headers apply", FULL STOP, AND THAT WAS
  // FALSE for a whole class of request. Chrome requires host permission for
  // the request URL AND the request's INITIATOR before it will act, for
  // everything except main_frame and sub_frame. HeaderWright grants only the
  // target. So a header set on api.example.com silently did not apply when
  // app.example.com fetched it — and this tooltip asserted that it did.
  //
  // Same-origin subresources DO work, because the initiator is this same
  // domain and one grant covers both: sitting G observed headers applying on
  // /favicon.ico. The wording has to admit the cross-site case without
  // implying the same-site one is broken.
  //
  // This is the SECOND exception to "green means applying", after the v0.1.5
  // collision case in README.md. A dot reports the GRANT, which is not the
  // same claim as the headers taking effect, and every time those two have
  // been conflated a user has been told something untrue.
  chip.title = granted
    ? `${domain}: access granted. Headers apply to page loads here, and to ` +
      `requests made by pages on this or another granted domain.`
    : legacyOnly
      ? `${domain}: this domain was granted under an older version that did ` +
        `not cover subdomains. Headers will not apply until you click to ` +
        `re-approve.`
      : `${domain}: permission not granted, headers will not apply. Click to grant access.`;

  if (!granted) {
    chip.type = "button";
    // Gated (FINDING-047). runMutation starts the action inside the call, so
    // request() is still the first thing this click does.
    chip.addEventListener("click", () => runMutation(async () => {
      const outcome = await requestAccess(
        (opts) => chrome.permissions.request(opts),
        originsForDomain(domain),
      );
      // Nothing load-bearing may follow the request: the dialog destroys this
      // JS context. Nothing needs to — the profile is already stored, and
      // sw.js's permissions.onAdded listener re-syncs rules unaided. Since
      // v0.4.0 the chip follows V4-5, as the card's Grant button does.
      await afterAccessRequest(outcome);
    }));
  }

  chip.append(dot, document.createTextNode(domain));
  return chip;
}

// ------------------------------------------------------ delete (finding 10)

// FINDING 10, and this is a RECORDED DEVIATION from "patch = fixes only", not
// a reclassification. Adding a confirmation is NEW BEHAVIOUR, so by the patch
// policy it is a feature and should queue behind Rule Tester. It ships in
// 0.1.2 anyway, by decision. The deviation is written down — here and in the
// handoff — because that is what stops the policy eroding by accretion, which
// is how such rules actually fail: not by being repealed, but through a series
// of individually reasonable exceptions nobody recorded.
//
// The gap it closes: delete was the only destructive action in the extension
// with no confirmation, while IMPORT had one — and import is RECOVERABLE,
// since the file it read still exists on disk. Delete is not: profile,
// headers, and the host grant go with no undo. The weaker action guarded
// itself and the stronger one did not.
//
// NOT window.confirm(). A native modal is the exact hazard in the Bug record:
// chrome.permissions.request() opens one and it DESTROYS the popup's JS
// context, so nothing after the await runs. An inline confirm keeps the whole
// operation inside one context, and it matches the shape import already uses.
//
// The block lives OUTSIDE #profile-list deliberately. renderListNow() clears
// that container on every render, and as of finding 8 renders now arrive from
// storage events rather than only from user actions — a confirmation rendered
// into a profile row would be wiped mid-decision by an unrelated sync.
let pendingDeleteId = null;

function hideDeleteConfirm() {
  $("delete-confirm").classList.add("hidden");
  pendingDeleteId = null;
}

function requestDelete(profile) {
  hideIoUi(); // never show two confirmations at once
  pendingDeleteId = profile.id;
  const n = (profile.domains || []).length;
  $("delete-confirm-text").textContent =
    `Delete "${profile.name}" and its ${n} domain${n === 1 ? "" : "s"}? ` +
    `This cannot be undone.`;
  $("delete-confirm").classList.remove("hidden");
}

async function confirmDelete() {
  if (pendingDeleteId === null) return;
  const id = pendingDeleteId;
  hideDeleteConfirm();
  await deleteProfile(id);
}

async function deleteProfile(id) {
  const previousProfiles = await getProfiles();
  const nextProfiles = previousProfiles.filter((p) => p.id !== id);
  // Nothing to do if it is already gone — another context may have removed it
  // while the confirmation sat open.
  if (nextProfiles.length === previousProfiles.length) return;
  await setProfiles(nextProfiles);
  // AR-02 (s3), ruled S3-D2. The deleted profile's draft goes with it: after
  // the profile write, and only that one draft. A failure is logged and does
  // not fail the delete. A leftover draft stays bound to its own base, so it
  // can never be saved over a profile that later reuses this id.
  try {
    await draftStore.drop(draftKeyFor(id));
  } catch (err) {
    console.error("HeaderWright: could not discard the deleted profile's draft —", err);
  }
  // FINDING-046: a failed render must not skip the revoke.
  await runThenAlways(renderList, () =>
    reconcileGrants(previousProfiles, nextProfiles));
}

// ---------------------------------------------------------- editor view

function showView(which) {
  // A pending delete is abandoned on any view change. Leaving it armed while
  // the user edits a different profile means returning to a confirmation they
  // have lost the context for.
  if (which !== "list") hideDeleteConfirm();
  $("list-view").classList.toggle("hidden", which !== "list");
  $("edit-view").classList.toggle("hidden", which !== "edit");
}

function addHeaderRow(entry = { name: "", operation: "set", value: "" }) {
  const row = document.createElement("div");
  row.className = "hrow";

  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.className = "mono h-name";
  nameInput.placeholder = "Header name";
  nameInput.value = entry.name;

  const sideSelect = document.createElement("select");
  sideSelect.className = "h-side";
  sideSelect.title = "Which side of the exchange this header is written on";
  // THE SELECTED VALUE COMES FROM sideOf(), NOT FROM entry.side. Every 0.1.x
  // entry omits the field and meant request, so a sideless entry must land on
  // "request" here or opening an existing profile would silently reclassify
  // it. sideOf() already encodes that rule and is imported rather than
  // reimplemented — a second copy of the default is a second place for it to
  // drift, and this one would drift in the direction of changing what a
  // user's saved configuration means.
  for (const side of ["request", "response"]) {
    const option = document.createElement("option");
    option.value = side;
    // The column is 56px. Full words do not fit, and truncating them in CSS
    // would render "requ…" / "resp…", which differ only after the character
    // the ellipsis eats. The abbreviations are distinguishable at a glance.
    option.textContent = side === "request" ? "req" : "res";
    option.title = side;
    if (side === sideOf(entry)) option.selected = true;
    sideSelect.appendChild(option);
  }

  const opSelect = document.createElement("select");
  opSelect.className = "h-op";
  for (const op of ["set", "append", "remove"]) {
    const option = document.createElement("option");
    option.value = op;
    option.textContent = op;
    if (op === entry.operation) option.selected = true;
    opSelect.appendChild(option);
  }

  const valueInput = document.createElement("input");
  valueInput.type = "text";
  valueInput.className = "mono h-value";
  valueInput.placeholder = "Value";
  valueInput.value = entry.value || "";

  const syncValueState = () => {
    const isRemove = opSelect.value === "remove";
    valueInput.disabled = isRemove;
    valueInput.placeholder = isRemove ? "(not used)" : "Value";
  };
  opSelect.addEventListener("change", syncValueState);
  syncValueState();

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "remove-row";
  removeBtn.title = "Remove this header row";
  removeBtn.textContent = "\u00d7";
  removeBtn.addEventListener("click", () => row.remove());

  row.append(nameInput, sideSelect, opSelect, valueInput, removeBtn);
  $("header-rows").appendChild(row);
}

async function openEditor(profile = null) {
  editingProfileId = profile ? profile.id : null;
  $("form-title").textContent = profile ? "Edit profile" : "New profile";

  // FINDING-042. A draft for THIS profile wins over the stored profile, and
  // says so on screen. Restoring silently would mean the form disagrees with
  // the saved configuration for reasons the user cannot see — a quieter
  // version of the same defect. AR-02: only a valid draft that names this
  // profile under this profile's key.
  const drafts = await getDrafts();
  const restored = draftToForm(draftFor(drafts, editingProfileId));
  const shape = restored || profileToFormShape(profile, sideOf);

  $("f-name").value = shape.name;
  $("f-domains").value = shape.domains;
  $("header-rows").textContent = "";
  for (const row of shape.rows) {
    addHeaderRow({
      name: row.name,
      side: row.side,
      operation: row.operation,
      value: row.value,
    });
  }
  hideFormError();
  setRestoredNotice(Boolean(restored));
  setDraftNotKeptNotice(false);
  // AR-01b. CAPTURED BEFORE THE FORM IS SHOWN, so there is no moment at which
  // Save can run without a base. AR-02 closed the known limit this comment
  // used to carry: a RESTORED draft brings its own base, the version it was
  // written against, so a draft that outlived an import or another writer's
  // edit is refused at Save instead of overwriting it. With no draft, the base
  // is the profile this card rendered. The draft session opens on the same
  // key the restore used, before the form is shown.
  editingBaseDigest = await baseForEditor(restored, profile, profileDigest);
  draftSession.open(editingProfileId);
  showView("edit");
  $("f-name").focus();
}

function setRestoredNotice(visible) {
  $("draft-notice").classList.toggle("hidden", !visible);
}

// DR-02 (s5). Shown while the editor's latest edits are not stored as a draft:
// over the drafts budget, or refused by the browser. The text is budget.js's.
function setDraftNotKeptNotice(visible) {
  const el = $("draft-not-kept");
  el.textContent = DRAFT_NOT_KEPT_NOTICE;
  el.classList.toggle("hidden", !visible);
}

// Throw the draft away and repaint from storage. The only path back to the
// saved configuration once a draft exists, which is why it is a visible
// button rather than an inferred behaviour.
async function revertToSaved() {
  // AR-02 (s3). The session ends before its draft is dropped, and reopens on
  // the base re-read below, so a keystroke typed into the form being replaced
  // cannot write the old draft back.
  await draftSession.end();
  const profiles = await getProfiles();
  const profile = profiles.find((p) => p.id === editingProfileId) || null;
  // AR-01b. The form now shows the stored profile, so the base moves with it.
  // Without this, one "changed" refusal would refuse every later save: Revert
  // would load the current version and Save would still compare it against
  // the version the editor was first opened on.
  editingBaseDigest = profile ? await profileDigest(profile) : null;
  const shape = profileToFormShape(profile, sideOf);
  $("f-name").value = shape.name;
  $("f-domains").value = shape.domains;
  $("header-rows").textContent = "";
  for (const row of shape.rows) addHeaderRow(row);
  setRestoredNotice(false);
  setDraftNotKeptNotice(false);
  // The form now shows the saved version, so an error about the form as it
  // was no longer describes anything on screen. After an AR-01b refusal it
  // would still be telling the user to use Revert to saved.
  hideFormError();
  draftSession.open(editingProfileId);
  await renderList();
}

function showFormError(message) {
  const el = $("form-error");
  el.textContent = message;
  el.classList.remove("hidden");
}

function hideFormError() {
  $("form-error").classList.add("hidden");
}

function readForm() {
  const name = $("f-name").value.trim();
  // normalizeDomains lowercases, deduplicates and sorts — finding 7. The form
  // accepts "example.com, EXAMPLE.com, example.com" and used to store all
  // three, which rendered as three identical chips beside a status line
  // reading "1/1 domain granted": two counts of the same thing in one view.
  const domains = normalizeDomains(
    $("f-domains").value.split(",").map((d) => d.trim()).filter((d) => d !== "")
  );

  const headers = [];
  for (const row of $("header-rows").querySelectorAll(".hrow")) {
    const entry = {
      name: row.querySelector(".h-name").value.trim(),
      operation: row.querySelector(".h-op").value,
      value: row.querySelector(".h-value").value,
    };
    // THE REQUEST SIDE IS WRITTEN AS ABSENCE, NOT AS `side: "request"`.
    // Both are accepted by the validator and mean the same thing to sideOf(),
    // so this is a choice about what a saved file LOOKS like. Omitting keeps
    // a request-only profile byte-identical to what 0.1.x wrote, which makes
    // "v0.2.0 does not change the format for anyone who does not use the
    // feature" a property that can be MEASURED by round-tripping an export
    // rather than argued. Writing the field explicitly would change every
    // existing user's export on their first save, for no behaviour change.
    const side = row.querySelector(".h-side").value;
    if (side === "response") entry.side = side;
    // Fully blank rows are ignored rather than rejected
    if (entry.name === "" && entry.value === "") continue;
    headers.push(entry);
  }
  return { name, domains, headers };
}

// FINDING-042. The RAW form, not readForm()'s output. readForm() normalizes
// domains and drops blank rows because it produces something fit to SAVE.
// A draft is a half-finished edit: "EXAMPLE.c" must come back as typed, and a
// row the user just added must still be there even though it is empty.
function readFormRaw() {
  const rows = [];
  for (const row of $("header-rows").querySelectorAll(".hrow")) {
    rows.push({
      name: row.querySelector(".h-name").value,
      side: row.querySelector(".h-side").value,
      operation: row.querySelector(".h-op").value,
      value: row.querySelector(".h-value").value,
    });
  }
  return {
    editingProfileId: editingProfileId,
    name: $("f-name").value,
    domains: $("f-domains").value,
    rows,
  };
}

// WRITTEN ON EVERY INPUT, NOT ON A TIMER. The popup dies the instant focus
// leaves it and a pending debounce dies with it, so a debounce here would
// reintroduce the loss it is meant to prevent. storage.session is in-memory.
//
// KNOWN LIMIT, stated rather than implied: storage.session.set is async, so a
// write dispatched at the exact moment the popup closes may not land, and the
// last keystroke or two can still be lost. Writing per event makes that window
// as small as it goes; closing it entirely needs a synchronous storage API,
// which MV3 does not have.
//
// AR-02 (s3). The draft carries the base the editor is bound to, and the
// session decides whether it is written at all: once Save, Cancel or Revert
// to saved has ended it, nothing is. That replaces the edit-view check this
// function used to make. Known limit: keystrokes typed while a Save is
// writing are not kept.
//
// DR-02 (s5), FINDING-051. A draft over the drafts budget is not written, and
// the one stored before stays; a write the browser rejects leaves `kept` at
// DRAFT_NOT_KEPT too. Either way the editor says its latest edits are not
// kept, until a write is. Before this, both were a console line at most.
async function persistDraft() {
  let kept = DRAFT_NOT_KEPT;
  try {
    kept = await draftSession.put(formToDraft({ ...readFormRaw(), baseDigest: editingBaseDigest }));
  } catch (err) {
    console.error("HeaderWright: could not persist the draft —", err);
  }
  setDraftNotKeptNotice(kept === DRAFT_NOT_KEPT);
}

function validateForm({ name, domains, headers }) {
  if (name === "") return "Give the profile a name.";
  if (domains.length === 0) return "Add at least one domain.";
  for (const domain of domains) {
    // Bare hostnames only — scheme/path/port belong to the generated
    // origin pattern, not here. Shared with import validation.
    if (!isValidDomain(domain)) {
      return `"${domain}" doesn't look like a domain. Use a bare hostname like example.com.`;
    }
  }
  if (headers.length === 0) return "Add at least one header.";
  for (const entry of headers) {
    const result = validateHeaderEntry(entry);
    if (!result.valid) return `Header "${entry.name || "(unnamed)"}": ${result.reason}.`;
  }
  return null;
}

async function saveProfile() {
  const data = readForm();
  const error = validateForm(data);
  if (error) {
    showFormError(error);
    return;
  }

  // Persist FIRST, touch permissions LAST — see reconcileGrants() for the
  // full ordering rationale and the v0.1.0 Bug record it comes from.
  //
  // previousProfiles must be a snapshot taken BEFORE the change: the edit
  // path diffs against it. Building nextProfiles as a new array rather
  // than mutating in place is what makes that snapshot meaningful.
  const previousProfiles = await getProfiles();
  let nextProfiles;
  let savedId;
  if (editingProfileId === null) {
    // FINDING 15, found during the 0.1.2 smoke run. Import refuses an over-cap
    // file, but the ADD path had no count check at all — so importing 5,000
    // profiles and then adding one through the form reached exactly the state
    // finding 6 exists to prevent: 5001 in storage, 5000 on the wire, hw:sync
    // reporting {ok: true}, every dot green, and no surface anywhere saying one
    // profile is inert. Reproduced in a browser, not reasoned about.
    //
    // This was flagged and deliberately left out when finding 6 shipped, on the
    // grounds that nobody reaches 5,000 profiles by hand. That was the wrong
    // test: it took one click during an unrelated step to get there, and the
    // release claims to refuse over-cap configurations. A claim with a known
    // counterexample is the exact failure the claim -> evidence table exists to
    // stop.
    //
    // Counted the same way import counts, and deliberately conservative for the
    // same reason: a profile with no granted domain or no valid header consumes
    // no rule budget, but grant state is not knowable here without an async
    // permissions round trip per domain, and profile count is the sound upper
    // bound. Editing an existing profile is exempt — it cannot increase the
    // count, and blocking edits at the cap would trap a user with no way to fix
    // the configuration that got them there.
    if (previousProfiles.length >= MAX_UNSAFE_DYNAMIC_RULES) {
      showFormError(
        `You already have ${previousProfiles.length} profiles. The most that ` +
          `can be applied is ${MAX_UNSAFE_DYNAMIC_RULES}. Delete a profile ` +
          `before adding another.`
      );
      return;
    }

    const nextId = nextRuleId(previousProfiles);
    // Acceptance criterion A3, extended to the GENERATION path (finding 9).
    // A3 was written for import and satisfied there; nothing checked the id
    // this popup invents. nextRuleId() cannot return an out-of-range id at any
    // reachable profile count, so this branch is unreachable in practice — it
    // is here because an UNCHECKED write to storage is what made finding 9 a
    // silent latch, and the check is what makes that structurally impossible
    // rather than merely unlikely.
    if (!isValidRuleId(nextId)) {
      showFormError(
        "Cannot create another profile: no rule id is available. Delete an " +
          "existing profile and try again."
      );
      return;
    }
    nextProfiles = [...previousProfiles, { id: nextId, ...data }];
    savedId = nextId;
  } else {
    // AR-01b. The interim mutation contract's "target profile base digest must
    // still match for edits" and "no silent success when the target vanished".
    // Checked against the storage snapshot just read, before anything is built
    // from it. Before this, an edit overwrote whatever was stored, and an edit
    // of a deleted profile mapped over nothing, wrote the unchanged set back
    // and returned to the list as if it had saved.
    //
    // A refusal writes nothing, keeps the draft, and leaves the form as typed.
    // "changed" also shows the draft notice, because Revert to saved lives in
    // it and is otherwise hidden.
    const base = await checkEditBase(previousProfiles, editingProfileId, editingBaseDigest);
    if (!base.ok) {
      showFormError(describeEditRefusal(base.reason));
      if (base.reason === "changed") setRestoredNotice(true);
      return;
    }
    nextProfiles = previousProfiles.map((p) =>
      p.id === editingProfileId ? { id: editingProfileId, ...data } : p
    );
    savedId = editingProfileId;
  }

  // FINDING-021, the form half of the write-path refusal. Diffed against the
  // RESULTING profile set, never against the profile being saved alone — that
  // is FINDING-001b's exact mistake, and a collision is by definition a
  // property of a pair.
  //
  // SCOPED TO THE SAVED PROFILE DELIBERATELY. Refusing any save while ANY
  // collision exists anywhere would trap a user who already has a colliding
  // pair from v0.1.4: editing an unrelated third profile would be blocked by a
  // conflict it has nothing to do with, and the user would have no way out
  // except delete. Same reasoning as FINDING-015's editing exemption — a guard
  // that refuses the escape route is worse than the bug. Editing one of the
  // colliding profiles to resolve the overlap is allowed and is the fix path;
  // editing it in a way that keeps the collision is what gets refused, with
  // the other profile named so the user knows where to look.
  const wouldCollide = findCollisions(
    nextProfiles.map((p) => ({
      id: p.id,
      name: p.name,
      domains: normalizeDomains(p.domains),
      headers: p.headers,
    })),
    (entry) => validateHeaderEntry(entry).valid
  );
  //
  // FINDING-026. describeSaveRefusal(), not describeCollisions(): on this
  // surface nothing has been written, so the card marker's "Not applying:" is
  // false — either the profile does not exist yet, or the stored version is
  // unchanged and still applying. Same facts, different sentence.
  const nameById = new Map(nextProfiles.map((p) => [p.id, p.name]));
  const savedProfileCollision = describeSaveRefusal(
    wouldCollide,
    savedId,
    (id) => nameById.get(id)
  );
  if (savedProfileCollision) {
    showFormError(savedProfileCollision);
    return;
  }

  // DR-02 (s5), FINDING-051. HeaderWright's own budget, refused in the form
  // before anything is written. Chrome's quota is far above it, and a write
  // Chrome refused showed nothing at all. A save that does not make the set
  // larger is never refused, so an over-budget set can always be edited back.
  const budget = checkProfilesBudget(STORAGE_KEY_PROFILES, previousProfiles, nextProfiles);
  if (!budget.ok) {
    showFormError(describeSaveBudgetRefusal(budget.overBy));
    return;
  }

  await setProfiles(nextProfiles);

  // FINDING-042: the draft has become the saved state, so it is no longer
  // unsaved work. Dropped AFTER setProfiles succeeds — clearing it first
  // would throw the edit away on a save that then failed. AR-02 (s3): ending
  // the session drops it, and closes the session first, synchronously, so a
  // keystroke that arrives while the drop is in flight is not written back.
  await draftSession.end();

  // Back to the list. Since v0.4.0 nothing here asks for access (V4-1).
  showView("list");
  // V4-4: the saved profile's Grant button takes focus, if it has one. Set
  // before the render so the render that draws the card can honour it.
  pendingGrantFocus = savedId;
  // FINDING-046: a failed render must not skip reconciliation.
  await runThenAlways(renderList, () =>
    reconcileGrants(previousProfiles, nextProfiles));
}

// -------------------------------------------------------- export/import

let pendingImport = null; // parsed profiles awaiting Replace confirmation

// #io-msg is shared by import rejections and the export notice. The tone
// argument decides which styling applies; it defaults to "error" so the
// existing import call sites keep their behaviour unchanged.
function showIoMsg(message, tone = "error") {
  const el = $("io-msg");
  el.textContent = message;
  el.classList.toggle("error", tone === "error");
  el.classList.toggle("notice", tone === "notice");
  el.classList.remove("hidden");
}

function hideIoUi() {
  $("io-msg").classList.add("hidden");
  $("import-confirm").classList.add("hidden");
  pendingImport = null;
}

// Opening the import flow closes any pending delete, so the two confirmations
// can never sit on screen together asking about different things.
function hideAllConfirms() {
  hideIoUi();
  hideDeleteConfirm();
}

const EXPORT_FILENAME = "headerwright-profiles.json";

async function exportProfiles() {
  hideAllConfirms();
  const profiles = await getProfiles();
  // serializeProfiles() CAN THROW as of v0.2.0: canonicalizeProfiles() refuses
  // a field it was never taught rather than dropping it, which is how `side`
  // was lost. Unhandled, that refusal would produce no file and no message —
  // a silent failure replacing a silent corruption, which is not an
  // improvement. Reuses the import failure surface; the message is the
  // canonicalizer's, which names the profile, the header and the field.
  let text;
  try {
    text = serializeProfiles(profiles);
  } catch (err) {
    showIoMsg(`Export failed: ${err.message}.`);
    return;
  }
  const url = URL.createObjectURL(
    new Blob([text], { type: "application/json" })
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  // Deterministic filename, no timestamp — the file contents are
  // byte-stable, so the name is too. The browser suffixes on collision.
  anchor.download = EXPORT_FILENAME;
  anchor.click();
  URL.revokeObjectURL(url);

  // PLAINTEXT SECRETS NOTICE. Header values are written to the file exactly as
  // configured, and a header editor's most common real use is an Authorization
  // or Cookie value — so an export is frequently a secrets file, and nothing
  // said so. Deliberately shown AFTER the export rather than as a permanent
  // hint or a pre-export confirmation: this is the moment the fact becomes
  // actionable, because a file now exists on disk. A confirmation was rejected
  // — export is non-destructive and reversible, so gating it would add friction
  // to a safe action and dilute what a confirmation means everywhere else in
  // this popup.
  //
  // Names the file on purpose: the filename is deterministic, so the message
  // can always say precisely which artifact to be careful with.
  showIoMsg(
    `Exported to ${EXPORT_FILENAME}. Header values are saved in plain text — ` +
      `if any are tokens or cookies, treat the file as a secret.`,
    "notice"
  );
}

async function onImportFileChosen(event) {
  hideIoUi();
  const file = event.target.files[0];
  event.target.value = ""; // allow re-selecting the same file later
  if (!file) return;

  let profiles;
  try {
    profiles = parseProfilesFile(await file.text());
  } catch (err) {
    showIoMsg(`Import failed: ${err.message}.`);
    return;
  }

  // DR-02 (s5). A file over the budget is refused when it is chosen, so Replace
  // is never offered for it. The profiles stored now are read once, for this
  // and for the confirmation's count.
  const stored = await getProfiles();
  const fileBudget = checkProfilesBudget(STORAGE_KEY_PROFILES, stored, profiles);
  if (!fileBudget.ok) {
    showIoMsg(`Import failed: ${describeImportBudgetRefusal(fileBudget.overBy)}.`);
    return;
  }

  pendingImport = profiles;
  const current = stored.length;
  const n = profiles.length;
  $("import-confirm-text").textContent =
    `Replace your ${current} profile${current === 1 ? "" : "s"} with ` +
    `${n} profile${n === 1 ? "" : "s"} from "${file.name}"?`;
  $("import-confirm").classList.remove("hidden");
}

async function applyImport() {
  if (pendingImport === null) return;
  const nextProfiles = pendingImport;
  const previousProfiles = await getProfiles();

  // DR-02 (s5). Checked again at Replace, against the profiles stored now:
  // another window may have added to them since the file was chosen.
  const replaceBudget = checkProfilesBudget(STORAGE_KEY_PROFILES, previousProfiles, nextProfiles);
  if (!replaceBudget.ok) {
    hideIoUi();
    showIoMsg(`Import failed: ${describeImportBudgetRefusal(replaceBudget.overBy)}.`);
    return;
  }

  // Persist FIRST — same lesson as saveProfile.
  await setProfiles(nextProfiles);
  // AR-02 (s3), ruled S3-D3. Replace keeps only the new-profile draft and the
  // drafts whose profile it imported unchanged; the rest were written against
  // profiles that no longer exist as they were. A failure is logged and does
  // not fail the import.
  try {
    await draftStore.rebase(nextProfiles, profileDigest);
  } catch (err) {
    console.error("HeaderWright: could not re-check drafts against the import —", err);
  }
  hideIoUi();
  // FINDING-046: a failed render must not skip reconciliation.
  await runThenAlways(renderList, () =>
    reconcileGrants(previousProfiles, nextProfiles));
}

// ------------------------------------------------------- live state (f8)

// FINDING 8. The popup rendered once on open and never re-read storage, so a
// sync failure arriving AFTER the render left the status line reading
// "applying" beside two green dots while the toolbar badge was already red.
// Reproduced in both directions on a genuine failure, 2026-08-05: failure
// after render -> stale; render after failure -> correct. The state shown was
// STALE rather than false, and reopening the popup corrected it — which is why
// this is low severity and still worth removing. It is the same family as
// finding 4's badge and finding 1a's Details panel: a surface asserting
// something that stopped being true.
//
// SCOPED TO TWO KEYS ON PURPOSE. hw:sync is what sw.js writes after every
// registration attempt, and hw:profiles is what any other context could
// change. hw:enabled is deliberately absent: only this popup writes it, from
// the toggle handler below, which already updates the status line itself — and
// every toggle produces an hw:sync write anyway, so the state still lands.
// Listening to every key would re-render on our own writes twice over.
//
// DEBOUNCED because renderList costs one permissions.contains() PER CHIP. An
// ordinary save writes hw:profiles and then hw:sync back to back, which is two
// renders for one user action; at the 5,000-profile ceiling that is ~10,000
// permission checks where 5,000 will do. 100ms is below the threshold where a
// UI update reads as lag, and comfortably wider than the gap between those two
// writes.
const WATCHED_KEYS = [STORAGE_KEY_PROFILES, STORAGE_KEY_SYNC];

const scheduleRerender = createDebounced(renderList, 100, (err) => {
  console.error("HeaderWright: re-render after a storage change failed —", err);
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local") return;
  if (WATCHED_KEYS.some((key) => key in changes)) {
    // Safe while the editor is open: renderListNow only touches the list view
    // and the status line, never the form fields or which view is showing.
    scheduleRerender();
  }
});

// ---------------------------------------------------------------- wiring

$("master-toggle").addEventListener("change", async (event) => {
  const wanted = event.target.checked;
  const result = await runMutation(async () => {
    await setEnabled(wanted);
    $("toggle-state").textContent = wanted ? "On" : "Off";
    // renderList, not updateStatusLine alone: the cards' readback depends on
    // the toggle too, and re-rendering only the status line would leave every
    // card claiming its rule is registered until the worker's sync write
    // lands.
    await renderList();
  });
  // Refused: the click has already flipped the box. Put it back, or the
  // toggle shows a state that was never written.
  if (result === ACTION_REFUSED) event.target.checked = !wanted;
});

$("add-profile").addEventListener("click", () => openEditor(null));
$("add-header-row").addEventListener("click", () => {
  addHeaderRow();
  persistDraft();
});

// CANCEL DISCARDS, and that is deliberate. FINDING-042 is about work vanishing
// without the user choosing it; pressing Cancel IS choosing it. Keeping the
// draft here would mean the button no longer does what it says.
$("f-cancel").addEventListener("click", () => runMutation(async () => {
  await draftSession.end();
  setRestoredNotice(false);
  showView("list");
  await renderList();
}));

$("draft-revert").addEventListener("click", () => runMutation(revertToSaved));

// Every keystroke and every dropdown change. See persistDraft.
$("profile-form").addEventListener("input", persistDraft);
$("profile-form").addEventListener("change", persistDraft);
// Row deletion fires neither, and losing a deleted row on reopen would be the
// defect pointing the other way.
$("header-rows").addEventListener("click", (event) => {
  if (event.target.closest(".remove-row")) persistDraft();
});
$("f-save").addEventListener("click", () => runMutation(saveProfile));
$("profile-form").addEventListener("submit", (e) => e.preventDefault());

$("export-profiles").addEventListener("click", exportProfiles);
$("import-profiles").addEventListener("click", () => {
  hideAllConfirms();
  $("import-file").click();
});
$("delete-cancel").addEventListener("click", hideDeleteConfirm);
$("delete-proceed").addEventListener("click", () => runMutation(confirmDelete));
$("import-file").addEventListener("change", onImportFileChosen);
$("import-cancel").addEventListener("click", hideIoUi);
$("import-replace").addEventListener("click", () => runMutation(applyImport));

// UI-05a (UA4): the full value of a cut cell, on hover and on focus. The
// popover stays open while the pointer moves from the cell onto it.
const profileList = $("profile-list");
profileList.addEventListener("mouseover", (event) => {
  const cell = event.target.closest(".rb-value.cut");
  if (cell && cell !== valuePopoverCell) showValuePopover(cell);
});
profileList.addEventListener("mouseout", (event) => {
  const cell = event.target.closest(".rb-value.cut");
  if (cell && !valuePopover.contains(event.relatedTarget)) hideValuePopover();
});
profileList.addEventListener("focusin", (event) => {
  if (event.target.matches(".rb-value.cut")) showValuePopover(event.target);
});
profileList.addEventListener("focusout", (event) => {
  if (event.target.matches(".rb-value.cut")) hideValuePopover();
});
valuePopover.addEventListener("mouseleave", (event) => {
  if (!(valuePopoverCell && valuePopoverCell.contains(event.relatedTarget))) hideValuePopover();
});
document.querySelector("main").addEventListener("scroll", hideValuePopover, { passive: true });

// ------------------------------------------------------------------ init

(async function init() {
  const enabled = await getEnabled();
  $("master-toggle").checked = enabled;
  $("toggle-state").textContent = enabled ? "On" : "Off";
  await renderList();
})();
