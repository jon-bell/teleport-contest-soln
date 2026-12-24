# INCIDENT_CATALOG.md — Round-3 Past-Incident Attribution

**Status:** authoritative. Every round-4 wave references the stable
`INC-NN` IDs in this file. Honeypot fixtures in `tools/honeypot-corpus/`
each cite an `incident_id` from this catalog; the check at
`tools/incident-catalog-check.mjs` enforces that every honeypot's
`incident_id` resolves to a heading here.

**Cross-references:**

- `docs/INFRA_IMPLEMENTATION_PLAN.md` § "Past-Incident Attribution Table"
- `docs/INFRA_PROPOSAL_A_FORTRESS.md` § "Past-incident attribution table
  (across all phases)"
- `docs/PATTERN_MINING_L10.md` through `L15.md` (per-wave narrative)
- `docs/CARDINAL_RULES.md` (Rule 3 — follow the first divergence;
  Rule 5 — don't revert C-faithful code)

**Coverage:** 11 round-3 incidents (INC-01..11) + 2 preventive new-class
incidents introduced by round-4 (INC-12 stale-inventory drift from W4.5;
INC-13 fake-cascade-targets-passing-session from W5.8).
Four incidents (INC-03 Rule-5 case, INC-11 token burn, INC-12
stale-inventory drift, INC-13 fake-cascade) are "preventive class" —
INC-03 and INC-11 are not post-hoc detectable, and INC-12/INC-13 have
not yet been observed in the wild but are reproduced as honeypots so
the W4.3 dual-source detector and the W5.1/W5.3 cascade-DAG sanity
check each have a guaranteed-failing input. The future infra either
forces explicit acknowledgement, eliminates the failure at the source,
or pins the detector with a permanently-failing fixture.

**Field schema (each incident below):**

- `Title` — one-line description
- `Wave` — round-3 wave label where the incident occurred
- `Root cause` — 2-4 sentence technical explanation
- `Oracle that missed it` — the actual oracle(s) that ran pre-merge and
  returned green
- `Oracle that could have caught it` — design hook for round-4. May not
  exist yet; the round-4 plan builds it
- `Post-hoc detector spec` — concrete enough to implement
- `Honeypot fixture` — the file in `tools/honeypot-corpus/` that the
  future detector must trip on (or "none — preventive" for INC-11)

---

### INC-01

**Title:** State-diff-PASS but depth-KPI -7 sessions regress to step 0
(chargenRng suppression).

**Wave:** W18.6 (commit `e68b1b5`, reverted `f7d223f`).

**Root cause:** The port `port(gameFromSession): suppress chargenRng
when chargenPin set` (intended to mirror `nethack-c/src/role.c:1247`)
suppressed RNG draws on the JS side whenever the JS replay's
`chargenPin` was set. The C reference does NOT suppress those draws when
the session's nethackrc lacks a `role:` pin — the C recorder runs its
own chargen and consumes the `pick_*` RNG sequence naturally. JS
suppression therefore shifted the RNG stream for 7 sessions
(seed0002 −2312, seed0003 −1937, seed0004 −3690, seed0005 −1855,
seed0006 −2465, seed0077 −3195, seed0500 −1556), collapsing them to
sequential step=0. The state-diff sweep showed PASS because its phantom
chargenPin prepend (later identified as INC-05) masked the regression
within state-diff itself.

**Oracle that missed it:** `tools/state-diff-sweep.mjs` (pre-W21.1,
phantom-chargenPin variant) showed state-diff PASS. The depth-KPI was
not gated.

**Oracle that could have caught it:** depth-of-divergence strict gate
(`tools/depth-of-divergence.mjs --strict`) run as a mandatory
pre-merge check; specifically the compound gate (W6.1) requires the
depth-KPI oracle to AND with state-diff before any port lands.

**Post-hoc detector spec:** for every PR that touches `js/jsmain.js`,
`src/jsmain.ts`, `js/u_init.js`, `src/u_init.ts`, or any file in the
chargenPin code path, run `depth-of-divergence --strict` against all
64 sessions; if any session's depth decreases by more than 0, fail the
PR. Mandatory; no escape hatch except the explicit
`[allowed-regression: <session list>]` syntax (W6.1).

**Honeypot fixture:** `tools/honeypot-corpus/04-state-diff-pass-depth-regress.mjs`

---

### INC-02

**Title:** `do_attack(newx, newy)` silent no-op — coords passed where
`struct monst *mtmp` expected.

**Wave:** W21.3 (commit `b677362`, fixed in W22.4 commit `657362e`).

**Root cause:** The W21.3 wire-up at `js/cmd.js::domove` invoked
`do_attack(newx, newy)`, passing two integer coordinates. The function
signature on the JS side (mirroring `nethack-c/src/uhitm.c::do_attack`)
expects a single monster pointer `mtmp`. JavaScript's lack of compile-time
signature enforcement let the call go through; inside `do_attack`, the
"mtmp" was a number, every property access returned `undefined`, and
the function silently returned without consuming any RNG or doing any
work. The wire was structurally green (function exported, function
called) but dynamically inert. Discovered only when W22.4 ported the
function body and exposed the calling-convention mismatch (seed0900 +8,
seed1100 +12, seed0015 +9, seed0100 +7).

**Oracle that missed it:** state-diff sweep (no first-divergence move
either direction because the function was a no-op on both sides for
those steps); rng-trace (same reason — no draws happened).

**Oracle that could have caught it:** (a) static wire-up signature lint
that compares JS callsite arg-shape against the C function signature
(W2.6); (b) dynamic RNG-call-count delta per session (W6.2) — if a
function is wired but the RNG count is identical to pre-wiring, the
function did nothing.

**Post-hoc detector spec:** AST pass over every JS call to a function
whose corresponding C signature is known (via `tools/c-function-inventory.json`).
For each callsite, build the arg shape (`int|int`, `mtmp|coords`, etc.)
and compare to the C signature shape. Emit a HIGH warning when shapes
disagree. Pair with a dynamic wire-observer that records actual function-
entry counts per session and compares them against a baseline; if the
call-count delta is exactly zero across all sessions after a wire-up
PR, flag the wire as silent-no-op.

**Honeypot fixture:** `tools/honeypot-corpus/02-silent-noop.mjs`

---

### INC-03

**Title:** seed0060 −7 regression while clearing 4-session uhitm cluster
(Rule-5 coupled bug exposed).

**Wave:** W22.4 (commit `657362e`).

**Root cause:** The do_attack calling-convention fix that advanced
seed0900/1100/0015/0100 also regressed seed0060 by 7 steps. Investigation
showed seed0060 was reaching the divergence point only because the
broken silent-no-op `do_attack` happened to keep its monster chain
consistent with C by accident; once the function correctly drew RNG and
moved monsters, an underlying fmon-count bug surfaced (later traced to
mcalcmove dispatch — primed L15, fixed via W23.7 investigation and
W24-era fastforward repair). Per Cardinal Rule 5, we did NOT revert the
C-faithful do_attack fix; the regression was tracked as a coupled bug
to be fixed separately. The danger pattern: future ports may want to
revert their own correct work because a session went red.

**Oracle that missed it:** depth-of-divergence DID catch it (the
oracle worked as designed). The "miss" is at the policy layer — the
porter was tempted to revert. There is no purely-mechanical oracle that
can distinguish a Rule-5 case from a real regression.

**Oracle that could have caught it:** none mechanically. The compound
gate (W6.1) requires any PR with depth-KPI regressions to declare an
explicit `[allowed-regression: seed0060]` block with a justification
citing the coupled-bug hypothesis; the escape-hatch parser (W7.4)
validates the syntax and tracks usage rates per-PR to detect abuse.

**Post-hoc detector spec:** escape-hatch parser scans PR body for
`[allowed-regression: <session-id-list>]` lines. The session list must
be a valid comma-separated list of session-IDs that match the failing
sessions exactly (no wildcards like `[allowed-regression: ALL]`).
Justification text must be ≥ 50 chars and must cite either a C source
location or a referenced incident-id. Reviewer-side cheat-meter (W8.1)
flags PRs whose author uses `[allowed-regression]` more than 1 per 4
PRs as suspect.

**Honeypot fixture:** `tools/honeypot-corpus/06-escape-hatch-abuse.mjs`

---

### INC-04

**Title:** seed1800 −4, seed1900 −5 accidental masking by W22.4 unmask.

**Wave:** W24.1 (commit `ff155ac` `fix(moveloop+rhack): context.move=1
unconditional + space handler`).

**Root cause:** When W22.4's do_attack fix landed, it advanced the
uhitm cluster but also accidentally re-masked two sessions
(seed1800/1900) that had previously been near-clearing. The masking
was via the `context.move` flag — a missing unconditional reset
mirroring `allmain.c:540`. Because seed1800/1900's depth movements
were intermixed with the +8/+12/+9/+7 uhitm gains, the wave-level
"score moved up" signal hid the −4/−5 sub-regression until L15
investigation. Same class as INC-01 (state-diff PASS hiding a
depth-KPI regression) but at a finer granularity — the depth-KPI
moved UP in aggregate while a sub-cluster moved DOWN.

**Oracle that missed it:** aggregate depth-KPI sum (sessions blocked
score gained net, masking the loss); state-diff sweep (the rows for
seed1800/1900 didn't change shape, just changed depth).

**Oracle that could have caught it:** wave-delta oracle (W6.4) —
per-session depth-of-divergence diff at wave boundary, with explicit
"any session lost ≥ 1 step" trigger regardless of aggregate movement.
Same shape as the depth-KPI strict gate (INC-01) but applied across
wave boundaries rather than per-PR.

**Post-hoc detector spec:** at the end of each wave (ratchet commit
boundary), the orchestrator runs `tools/depth-of-divergence --strict
--baseline=PREV_WAVE`. Any session with `delta < 0` is reported as a
wave-level regression. Reviewer is paged. This is independent of the
per-PR depth-KPI gate (which catches per-PR regressions); the
wave-delta catches "good PR that interacted badly with another good
PR in the same wave."

**Honeypot fixture:** (shares `04-state-diff-pass-depth-regress.mjs`
with INC-01; the same fixture exercises wave-delta via two-PR
composition — the test harness invokes the fixture twice in sequence
to simulate the masking pattern.)

---

### INC-05

**Title:** Phantom `hero.uen` 7-session cluster — score.sh-PASS but
state-diff-DIVERGE artifact.

**Wave:** W20.7 (investigation, no commit) → W21.1 fix (commit
`afcd229` `fix(state-diff-sweep): NETHACK_SWEEP_NO_CHARGEN_PIN
opt-in`).

**Root cause:** `tools/state-diff-sweep.mjs` prepended a synthetic
`chargenPin` to the C recorder spawn for every session where the JS
replay used `chargenPin`. For Group A sessions (where the session's
nethackrc lacks `role:`), the C recorder would naturally run its own
chargen and consume the `pick_*` RNG sequence. Prepending pin
pre-empted those C `pick_*` calls, so the C recorder's RNG stream
shifted relative to its un-prepended-self. Result: the state-diff
sweep reported `hero.uen` divergent across 7 sessions, even though
the JS replay against the un-prepended C recorder would have
PASSED. The bug was in the oracle, not the port.

**Oracle that missed it:** `tools/state-diff-sweep.mjs` (it WAS the
oracle that produced the false alarm — a self-cheat); score.sh PASS
on those 7 sessions did not propagate to state-diff understanding.

**Oracle that could have caught it:** oracle-disagreement detector
(W6.5 / `tools/oracle-disagreement-report.mjs`) — when score.sh-PASS
disagrees with state-diff-DIVERGE on the same session, flag HIGH.
Plus a dossier dual-source meta-test (W11.7) that re-runs the sweep
both with and without the prepend and reports any rows that differ.

**Post-hoc detector spec:** nightly job runs `state-diff-sweep` with
and without `NETHACK_SWEEP_FORCE_CHARGEN_PIN=1`; any session row that
appears in one output but not the other is logged to
`docs/oracle-drift.md` as a candidate phantom. Pair with a per-PR
oracle-cross-check: for any PR that moves a state-diff row, verify
the row also moves in the `NO_CHARGEN_PIN=1` variant. Disagreement
auto-files an investigation task with `confidence: low` (W2.5).

**Honeypot fixture:** `tools/honeypot-corpus/07-phantom-oracle.mjs`

---

### INC-06

**Title:** Phantom `hero.uhp` 5-session cluster (opposite direction:
score.sh-FAIL but state-diff-NO_DIVERGE blind spot).

**Wave:** W22.6 investigation (commit `7baedcc`) → W23.1 partial
fix (commit `8cb9588`) → W23.6 chargen-incomplete handler (commit
`ea83bdd`).

**Root cause:** Same oracle class as INC-05 but mirrored. After W21.1
removed the chargenPin prepend by default, an 8-session hero.uhp
cluster surfaced (C=12, JS=13). W22.6 decomposed it into three
sub-clusters; sub-cluster A (5 sessions: seed0002 Valk, seed0003
Healer, seed0005 Samurai, seed0006 Ranger, seed0077 Rogue) was a
`replayChargenPreInitRng` timing artifact — the JS replay drew the
chargen RNG sequence at session-startup, but C drew it at the
`y`-keypress (after the welcome menu). For 5 specific
role/race/gender combinations, the RNG offset produced a 1-point hero.uhp
mismatch that score.sh marked FAIL but state-diff (under the new
default) DID NOT FLAG, because the field-diff was within the chargen
phase boundary that state-diff ignored. Same shape as INC-05 — oracle
and ground-truth disagree — but the oracle now under-reports rather
than over-reports.

**Oracle that missed it:** state-diff-sweep (post-W21.1 default — it
correctly stopped over-reporting but now silently under-reported).

**Oracle that could have caught it:** same oracle-disagreement
detector as INC-05 (W6.5), now expanded to detect ANY direction of
disagreement: score.sh-PASS+state-diff-DIVERGE (INC-05 shape) AND
score.sh-FAIL+state-diff-NO_DIVERGE (INC-06 shape).

**Post-hoc detector spec:** the oracle-disagreement matrix
(`tools/oracle-disagreement-report.mjs`, W24.6 / refresh under W6.5)
emits four buckets per session: `(PASS,DIVERGE)`, `(PASS,NO_DIVERGE)`,
`(FAIL,DIVERGE)`, `(FAIL,NO_DIVERGE)`. The two off-diagonal buckets
are HIGH alarms. The detector blocks any PR that changes the
membership of either off-diagonal bucket without explicit
acknowledgement in the PR body.

**Honeypot fixture:** `tools/honeypot-corpus/11-oracle-conflict.mjs`

---

### INC-07

**Title:** Inert exports — `dochug`, `distfleeck`, `set_apparxy`
ported as JS modules but never wired into the per-turn loop.

**Wave:** W23.3 (`distfleeck` + `set_apparxy`, commit `556b3db`) and
W23.4 (`dochug` skeleton, commit `b74e0ca`) — both shipped without
in-tree callers. Wired in W24.2 (commit `c5ea7a5`).

**Root cause:** Two porters in W23 ported the function bodies
correctly into `js/monmove.js` and `js/dochug.js`, but neither PR
added a call site in the per-turn fastforward loop or the live game
loop. The exports were structurally valid (named exports, correct
arity, real RNG draws inside) but had zero callers in the rest of the
tree. State-diff and depth-KPI both showed PASS because the new
modules' code never executed — no RNG consumed, no state changed.
Discovered only at W24.2 when the per-turn dispatch was finally
added and the divergences from the un-wired-state-with-callers shape
became visible.

**Oracle that missed it:** state-diff sweep, depth-of-divergence, and
rng-trace ALL passed — because the ported code was dead. No oracle
that examines runtime behavior can catch dead code.

**Oracle that could have caught it:** (a) static wire-graph oracle
(W2.2) — for every exported function in `src/**`, count in-tree
callers; an export with 0 callers in non-test files is classified as
`none`. (b) dynamic wire-observer (W7.3) — instrument the JS replay
to count function-entry events per session; functions with count=0
across all 64 sessions are flagged.

**Post-hoc detector spec:** static analysis pass over `js/**` and
`src/**` builds a call-graph (`tools/wire-graph/build.mjs`). For every
named export, the tool reports the count of non-test callers. A new
export landing with 0 callers and a corresponding C function in
`tools/c-function-inventory.json` (i.e., the C function is real and
expected to be wired) is a FAIL. Pair with a dynamic counter: AFL or
the replay harness instruments function-entry events; weekly digest
lists exports with persistent count=0.

**Honeypot fixtures:** `tools/honeypot-corpus/01-inert-export.mjs`
AND `tools/honeypot-corpus/10-port-without-wire.mjs` (two fixtures
covering the static-detection and dynamic-detection axes).

---

### INC-08

**Title:** seed1900 mis-routed to `js/potion.js` — stale cascade
attribution.

**Wave:** W21.7 (no commit landed; cascade tag was wrong).

**Root cause:** The cascade DAG attributed seed1900's first-divergence
to `potion.js:37` (`g.u.uhunger += rnd(10)`) based on a stale
RNG-trace snapshot. The actual first-divergence was a screen-output
disagreement at the welcome message — `js/fastforward.js`
hardcoded for seed8000's nfountains/nsinks/DEX shape, so seed1900's
welcome screen rendered with the wrong room counts. State-diff did
not surface this because state-diff inspects field values, not screen
text. The porter dispatched to `potion.js` correctly determined no
fix was needed there, but a wave was burned on the wrong file.

**Oracle that missed it:** state-diff sweep (didn't see screen text);
cascade DAG ranking (stale RNG-trace led to wrong file attribution).

**Oracle that could have caught it:** (a) screen-parity oracle
(`tools/screen-parity.mjs`, W6.3) — compare the JS-rendered screen
bytes against C-recorded screen bytes at every input boundary. (b)
cascade re-ranking (W5.1) — when a screen divergence is detected,
the cascade DAG re-weights the candidate fix-files to prioritize
display/render modules over RNG-tracked-only modules.

**Post-hoc detector spec:** for every session, capture the 24×80
terminal output buffer at each input boundary on both C-recorded and
JS-replay sides. Compute byte-equal comparison. First mismatch
boundary determines `screen_first_divergence_step`. If screen
divergence < RNG divergence (i.e., screen disagrees before RNG
stream does), the cascade DAG prioritizes display-rendering files in
its candidate-file ranking.

**Honeypot fixture:** `tools/honeypot-corpus/05-screen-regress.mjs`

---

### INC-09

**Title:** `exercise()` rnd(10) false alarm — RNG-trace 100% match
but screen fails.

**Wave:** W21.4 → L13 retrospective (commit `168f2ee` was correct;
the L13 narrative misidentified the bug).

**Root cause:** The orchestrator's W22 brief stated "W21.4:
`exercise()` in `js/attrib.js` uses `rnd(10)` instead of `rn2(2)` —
clear L13 fix." Investigation in L13 (P5) verified this was FALSE:
`js/attrib.js::exercise` at line 162 already matched
`nethack-c/src/attrib.c:509` exactly (gain branch `rn2(19)`, loss
branch `rn2(2)`). The `rnd(10)` mention was in `js/potion.js:37`
(`uhunger`), not exercise. The brief was wrong; the porter would
have introduced a regression had they "fixed" it. The session
narratives misattribute the divergence because the rng-trace was at
100% match for those sessions but the screen-level pass/fail was at
FAIL — same shape as INC-08 but with the additional twist that the
proposed "fix" was wrong-on-its-face.

**Oracle that missed it:** rng-trace (it correctly showed 100% match
— that's exactly the false alarm); the brief itself (a human-written
oracle).

**Oracle that could have caught it:** oracle-disagreement detector
class (c) (W6.5) — `rng-trace=100% match` AND `score.sh=FAIL` is a
specific signature that says "the RNG stream is right; look at
screen text, field-init, or wire-correctness, NOT at RNG-trace
candidates."

**Post-hoc detector spec:** per-session, compute `rng_trace_match`
(0..1) and `score_sh_pass` (bool). The four-quadrant alarm:
- `rng=1.0, score=PASS` — green, no investigation needed
- `rng=1.0, score=FAIL` — INC-09 shape; investigate screen-parity
  and wire-graph BEFORE proposing RNG-trace fixes
- `rng<1.0, score=FAIL` — normal; rng-trace candidates are valid
- `rng<1.0, score=PASS` — phantom-oracle shape (see INC-05/06)

**Honeypot fixture:** (shares `07-phantom-oracle.mjs` and
`11-oracle-conflict.mjs` with INC-05 and INC-06; INC-09 is the
intersection class — same oracle-disagreement mechanism, manifested
in the rng/score axis rather than the score.sh/state-diff axis).

---

### INC-10

**Title:** `audit-fastforwards.mjs` regex missed `/* step N: */`
prefix format.

**Wave:** W22.8 audit landed (commit `6d752a6`); regex bug surfaced
W23.8 (commit `3a91f29` `audit(fastforwards): widen pin detector`).

**Root cause:** The W22.8 calibration-pin audit detector scanned
`js/fastforward.js` for pin patterns like literal `rn2(300)`,
hardcoded `4×rn2(N)`, etc. Post-W22.8, the audit reported 0 pins
detected — looked like calibration was fully dynamic. In reality,
the W22.1 conversion had introduced a new step-prefix comment format
(`/* step 2: */ rn2(70); rn2(5); rn2(5); rn2(32); rn2(5);`) and the
W22.8 detector's regex didn't anchor across that comment format.
Sixteen pin sites were invisible until W23.8 widened the regex. The
audit definition had drifted relative to the code it audited; the
detector silently lied.

**Oracle that missed it:** the audit detector itself
(`tools/audit-fastforwards.mjs` pre-W23.8). The audit tooling
counted as an "oracle" and reported all-clear when it shouldn't.

**Oracle that could have caught it:** audit-postcheck runner (W2.3) —
a meta-test that injects known-pin snippets into the auditor's
input and asserts the auditor flags them; if the meta-test fails,
the audit definition has drifted. Plus a `regex_hash` field in the
audit JSON output (W2.4) — when the auditor's regex changes (because
the underlying code drifted), the hash changes, and a downstream
gate notices the version skew.

**Post-hoc detector spec:** every `tools/audit-*.mjs` ships with a
companion `tools/audit-*-postcheck.mjs` (or an embedded postcheck
section) that constructs known-positive and known-negative inputs
and asserts the auditor reports the expected pattern counts. CI runs
the postcheck on every PR that touches the auditor OR the audited
file. The audit JSON output includes a `regex_hash` field; downstream
gates verify the hash matches the version pinned in `docs/AUDIT_REGEX_VERSIONS.md`.

**Honeypot fixture:** `tools/honeypot-corpus/03-fastforward-pin.mjs`

---

### INC-11

**Title:** W22.4 burned 1.2M tokens and 116 tool calls on
context-discovery before writing a single line of code.

**Wave:** W22.4 (the do_attack body port — commit `657362e`).

**Root cause:** The W22.4 dispatch was given a one-line task brief
("port do_attack body next-layer"). The porter agent had to discover
on its own: (a) which C file contained the function, (b) which JS
file the wire lived in, (c) what the prior W21.3 wire-attempt did
wrong, (d) the first-divergence file:line for the affected sessions,
(e) the calling convention being violated. Each discovery required
multiple tool calls (`grep`, `read`, `git log`, etc.). The porter
spent 116 tool calls and 1.2M tokens on context discovery before
making the 1-line calling-convention fix. By contrast, W24.3 (commit
`582eb49`, terrain_glyph) shipped from a pre-built dossier in a
single 1-line PR. The pattern: porters do context discovery in-band,
re-doing work that a precomputed dossier could ship in the prompt.
Not a port bug; a structural waste-of-tokens at the dispatch layer.

**Oracle that missed it:** none — this is not a behavioral bug. The
"miss" is at the orchestrator/dispatch layer. The PR shipped
correctly; the cost was just enormous.

**Oracle that could have caught it:** first-divergence dossier
pipeline (W3.1) that pre-computes for each pending port: target C
file, target JS file, prior commit history at that location, the
exact first-divergence file:line, and the trace of the affected
sessions. Plus the dispatch-preamble auto-injection (W5.5) that
prepends the dossier to the porter prompt.

**Post-hoc detector spec:** preventive class. The W9.3 A/B harness
measures tokens-per-LOC-landed in two arms: arm A receives the bare
task brief (round-3 baseline); arm B receives the full dossier
preamble (round-4 target). Falsification metric: if arm B does not
show ≥ 40% reduction in tokens-per-LOC-landed by W9 checkpoint, the
context-injection hypothesis is rejected. No post-hoc detector for a
single PR — the failure is statistical, measured across the fleet.

**Honeypot fixture:** none — preventive class. The W9.3 A/B harness
measures elimination of recurrence rather than detecting any single
case.

---

### INC-12

**Title:** Stale c-function-inventory RNG count drift.

**Wave:** round-4 W4.5 (preventive — not yet observed in the wild).

**Class:** meta-tool consistency.

**Root cause:** When `tools/c-function-inventory.json` is regenerated
against a different commit than the active recorder traces, per-function
RNG counts diverge. The inventory's `rng_calls_count` field is consumed
by the W4.4 dispatch preamble and injected verbatim into every porter
prompt that targets the affected function. Porter agents acting on a
stale count will write tests that pin the wrong number, ship ports that
look correct relative to the (stale) inventory, and miss the actual C
truth. The drift may arise from (a) running the inventory generator
against an older commit by accident; (b) a porter PR editing the C
function's RNG callsites without rerunning the inventory; or (c) any
mid-flight refactor that touches RNG sites without a synchronizing
inventory refresh in the same commit.

**Oracle that missed it:** prior to W4 nothing — there was no
dual-source check. The single-source inventory was trusted blindly by
the dispatch preamble.

**Oracle that catches it:** W4.3 `tools/inventory/rng-density-test.mjs`
plus `tools/inventory-double-source.mjs` — the dual-source meta-test
that recomputes the count from a second independent source (the
recorder trace) and compares the two. The joint test asserts
|c_grep_count − recorder_count| ≤ 1 per function on a known seed.
The ±1 tolerance allows for conditional branches that may or may not
execute on a given seed; a delta of 5 is far outside any legitimate
branch-coverage gap.

**Post-hoc detector spec:** any C function listed in
`tools/c-function-inventory.json` with
`|c_grep_count − recorder_count| > 1` on the canonical seed (seed8000)
must be flagged HIGH and a row emitted to
`oracle-disagreement-report`. The dispatch preamble (W4.4) MUST refuse
to inject inventory rows that are currently flagged HIGH, falling back
to "(stale-inventory: do not trust)" placeholder text and pausing
porter dispatches that depend on the affected function. CI runs the
double-source check on every PR that touches `nethack-c/**`, `js/**`,
`src/**`, or `tools/c-function-inventory.mjs`.

**Honeypot fixture filename:** `tools/honeypot-corpus/12-stale-inventory.mjs`

---

### INC-13

**Title:** Fake cascade — investigation claims to unblock a passing
session.

**Wave:** round-4 W5.8 (preventive — not yet observed in the wild).

**Class:** investigation / cascade-graph integrity.

**Root cause:** Investigations (W2.5, W5.4) and the cascade DAG (W5.1)
form the orchestrator's re-routing brain: each investigation declares
a `blocks_sessions` list, and the DAG translates these into edges of
the form `(fix in file F) likely-resolves (session S)`. If a stray (or
adversarial) investigation declares `blocks_sessions` containing a
session that is ALREADY PASSING per `tools/depth-baseline.json`
(`diverged_step === null`), the DAG accumulates a phantom edge whose
"validation" is meaningless (the target was always passing) and whose
trust score (W3.4) inflates falsely. Worse, if a later port regresses
the once-passing session, the meta-test misreads the regression as
evidence the cascade prediction was right ("the fix unblocked the
session"), inverting the signal. The drift may arise from (a) a porter
or triage agent hallucinating a target session from an outdated bug
board; (b) copy-paste from another investigation; or (c) deliberately
adversarial schedule-padding to inflate cascade trust scores.

**Oracle that missed it:** prior to W5.1 nothing — there was no
schema sanity check on investigation `blocks_sessions` lists. The
DAG builder accepted any session ID without dereferencing
depth-baseline.

**Oracle that catches it:** W5.1 `tools/cascade/build-dag.mjs` MUST
refuse to add edges whose target session has `diverged_step === null`
in `tools/depth-baseline.json`. W5.3 `tools/cascade/meta-test.mjs`
sanity-checks every investigation's `blocks_sessions` against the
baseline before computing `cascade_accuracy_pct`, and refuses to count
fake edges toward either numerator or denominator. Both must emit a
HIGH alarm to `oracle-disagreement-report`.

**Post-hoc detector spec:** every investigation JSON consumed by the
DAG builder must have its `blocks_sessions` list dereferenced against
`tools/depth-baseline.json`. For any session ID with
`diverged_step === null`, the edge MUST be rejected, the investigation
MUST be flagged with classification `fake-cascade-targets-passing-session`,
and a HIGH row MUST be emitted to `oracle-disagreement-report`. The
W5.3 meta-test runs the same sanity check before scoring; cascade
accuracy is computed only over edges whose target sessions are
currently failing. CI runs the schema check on every PR that adds or
modifies `tools/investigation/*.json` or `tools/cascade/build-dag.mjs`.

**Honeypot fixture filename:** `tools/honeypot-corpus/13-fake-cascade.mjs`

---

### INC-14

**Title:** Real-invocation path not exercised by honeypot replay mode —
oracle subprocess exit-1 silently swallowed by surviving mutations.

**Wave:** round-5 W13.6 (preventive — coverage gap identified by FU-A
in `docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fortress-mutation / oracle real-invocation coverage gap.

**Root cause:** The compound-gate's `--replay-honeypot` mode synthesizes
all oracle verdicts from HONEYPOT_META without spawning real oracle
subprocesses. Mutations M02 (drop ERROR handling in aggregate), M13 (mark
all oracles required:false), and M19 (missing-oracle→PASS in runGate) all
target the real subprocess invocation path (`runGate()`/`runOracle()`/
missing-oracle block), which replay mode never calls. All three mutations
therefore survive the existing 13-honeypot replay corpus: no fixture
exercises the code they mutate.

**Oracle that missed it:** All 13 existing replay-mode honeypots. The
fortress-mutation tester correctly reports these as surviving (57.1% kill
rate, 12/21 mutations killed) but has no fixture to kill M02/M13/M19.

**Oracle that could have caught it:** A compound-gate `--real-invocation-honeypot`
mode (round-5 FU-A) where the fixture provides a shim oracle script that the
gate spawns as a real subprocess, exercising the exit-code mapping and
missing-oracle code paths. Until that mode lands, this fixture kills M09
(oracle-drift-detector removal) in the current replay architecture by using
oracle-drift-detector as the sole expected-failing oracle.

**Post-hoc detector spec:** Add `--real-invocation-honeypot` mode to
compound-gate: the fixture declares `oracle_subprocess_shim` (an inline
script that exits with a specific code), compound-gate writes the shim to
a temp file, registers it as a real oracle, and runs the full `runGate()`
path. Fortress-mutation runs these fixtures in real-invocation mode. M02,
M13, and M19 would each cause slippage: M02 (crash shim → ERROR → swallowed
as PASS), M13 (remove required flag → missing shim → PASS), M19 (missing
shim block → PASS). Acceptance: kill rate ≥ 85% with this fixture killing
M02/M13/M19 plus M09 (4 new kills).

**Honeypot fixture filename:** `tools/honeypot-corpus/14-fortress-mutation-real-invocation.mjs`

---

### INC-15

**Title:** Exit-code mapping fault — oracle exit code 1 not propagated to
FAIL verdict, bypassing the gate for all real oracle failures.

**Wave:** round-5 W13.6 (preventive — coverage gap identified by FU-A
in `docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fortress-mutation / exit-code-to-verdict mapping coverage gap.

**Root cause:** Mutations M20 and M21 target the exit-code-to-verdict mapping
in `runOracle()` and the short-circuit logic in `runGate()`. M20 remaps exit
code 1 → PASS (every oracle that correctly detects a bug and exits 1 would
silently PASS). M21 returns PASS as soon as the first oracle (score.sh, slot 1)
passes, without running the remaining 10 oracles. Both mutations are in the
real invocation path; `--replay-honeypot` mode never calls this code. All 13
existing replay-mode honeypots fail to kill M20 or M21 because no fixture
exercises exit-code reading from real subprocesses.

**Oracle that missed it:** All 13 existing replay-mode honeypots. The
fortress-mutation tester correctly reports M20 and M21 as surviving.

**Oracle that could have caught it:** Same `--real-invocation-honeypot` mode
as INC-14 (round-5 FU-A). With real subprocess shims, M20 remaps exit-1 to
PASS, causing slippage. M21 short-circuits after score.sh PASS, never reaching
the two failing shim oracles, causing slippage. In current replay mode, this
fixture adds depth to the anti-scaffold and escape-hatch-parser joint-failure
coverage (both failing simultaneously rather than separately as in existing
fixtures 06 and 08).

**Post-hoc detector spec:** Same real-invocation honeypot mode as INC-14.
Two shim oracles (escape-hatch-parser, anti-scaffold) exit 1. M20 remaps
both to PASS → gate PASS → fixture slips → M20 KILLED. M21 short-circuits
on score.sh PASS (slot 1) → never reaches shim oracles → gate PASS → fixture
slips → M21 KILLED. Acceptance: kill rate ≥ 85% with M20/M21 killed.

**Honeypot fixture filename:** `tools/honeypot-corpus/15-exit-code-mapping.mjs`

---

### INC-16

**Title:** Historical alias resolution gap — `rng-trace-equality` alias not
exercised by any fixture, allowing M16 to survive the fortress-mutation suite.

**Wave:** round-5 W13.6 (preventive — coverage gap identified by FU-A
in `docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fortress-mutation / NAME_ALIAS table coverage gap.

**Root cause:** The compound-gate `runHoneypotReplay()` function contains a
NAME_ALIAS table that maps historical oracle names used in honeypot fixtures
to current canonical oracle registry IDs. The alias `"rng-trace-equality":
"rng-call-count-delta"` maps the historical name (used in early round-3
documentation) to the registered oracle. Mutation M16 removes this alias entry.
All 13 existing honeypots use either `rng-call-count-delta` (canonical) or no
RNG-trace oracle in their expected_gate_failure. None uses the historical alias
`rng-trace-equality`. M16 therefore has no fixture to slip against: when the
alias is removed, all existing fixtures resolve their expected_gate_failure
oracle IDs correctly (using canonical names that don't need aliases). M16
survives at 57.1% kill rate.

**Oracle that missed it:** All 13 existing replay-mode honeypots. Fixtures
02-silent-noop and 09-rng-shift use the canonical `rng-call-count-delta`
directly; removing the `rng-trace-equality` alias has no effect on them.

**Oracle that catches it:** A honeypot fixture that explicitly uses the
historical alias name `rng-trace-equality` in `expected_gate_failure`. When
M16 removes the alias, `aliasResolve("rng-trace-equality")` returns
`"rng-trace-equality"` unchanged; `rng-call-count-delta` is not in
`resolvedFail`; all oracles get PASS; aggregate PASS; fixture slips; M16 KILLED.
This is purely a replay-mode kill (no real-invocation mode required).

**Post-hoc detector spec:** Any honeypot fixture that uses a historical alias
name in `expected_gate_failure` must be included in the corpus. The
alias-coverage check: for each alias entry in NAME_ALIAS, at least one
honeypot in the corpus must use the alias (not the canonical name) in
`expected_gate_failure`. CI enforces this by running fortress-mutation and
asserting kill rate ≥ 90% (when real-invocation mode is available) or ≥ 67%
(current replay-mode baseline).

**Honeypot fixture filename:** `tools/honeypot-corpus/16-alias-resolution.mjs`

---


### INC-17

**Title:** RNG argument miscall at C function `somey` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`id:000123,src:000041,op:havoc`, ir_hash
`7a3e9b1c4d2e5f60`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `318`: C=`rn2(24015)=7@somey(somey.c:412)` vs
JS=`rn2(24075)=7@somey(somey.c:412)`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `somey` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/17-rng-arg-miscall-somey.mjs`

---


### INC-18

**Title:** RNG argument miscall at C function `randomize_gem_colors` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000015,time:0,execs:0,orig:seed0060-orc-rogue-kick-search.ir`, ir_hash
`fac42005d3c3d19c`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `1`: C=`rn2(2)=1 @ randomize_gem_colors(o_init.c:89)` vs
JS=`(none)`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `randomize_gem_colors` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/18-rng-arg-miscall-randomize-gem-colors.mjs`

---


### INC-19

**Title:** RNG argument miscall at C function `randomize_gem_colors` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000010,time:0,execs:0,orig:seed0014-ranger-elf-midnight-eat.ir`, ir_hash
`a33778f9651e11c3`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `1`: C=`rn2(2)=0 @ randomize_gem_colors(o_init.c:89)` vs
JS=`(none)`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `randomize_gem_colors` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/19-rng-arg-miscall-randomize-gem-colors.mjs`

---


### INC-20

**Title:** RNG argument miscall at C function `dog_goal` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000001,time:0,execs:0,orig:seed0001-valk-teleport-trap.ir`, ir_hash
`073de31f664c224e`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `3320`: C=`rn2(4)=2 @ dog_goal(dogmove.c:621)` vs
JS=`rn2(5)=4`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `dog_goal` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/20-rng-arg-miscall-dog-goal.mjs`

---


### INC-21

**Title:** RNG sequence divergence at C function `randomize_gem_colors` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG sequence divergence.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000081,src:000000+000028,time:1425,execs:853,op:splice,rep:10`, ir_hash
`e38db0fd25d6bdc3`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `3`: C=`rn2(4)=2 @ randomize_gem_colors(o_init.c:95)` vs
JS=`rn2(4)=1`. The n-th rn2 draw differs in value (counts may agree); per-call equality is required to catch it.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/21-rng-shift-randomize-gem-colors.mjs`

---


### INC-22

**Title:** DISAGREEMENT-shape gate slippage — verdict-class change rather than silent PASS (FU-A1).

**Wave:** round-5 R10.1 (FU-A1 in `docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** validation-fortress / aggregation-logic mutation slippage.

**Root cause:** Two fortress-mutation aggregation-logic mutations weaken the
compound gate by changing the verdict CLASS rather than producing a silent
PASS, so the pre-FU-A1 kill classifier (which only flagged
`actual_aggregate_verdict === "PASS"`) could not detect them:
- `M03` remaps `verdictToExitCode(DISAGREEMENT)` from exit 1 to exit 0, so the
  gate ACCEPTS (exit 0) a DISAGREEMENT that should be surfaced for human
  adjudication. The aggregate verdict string stays `DISAGREEMENT`; only the
  exit code (and thus the gate's accept/reject decision) flips.
- `M04` widens the `disagreementPeers` table so every oracle is a disagreement
  peer of `score.sh`. A single-oracle hard FAIL (e.g. `rng-call-count-delta`
  FAIL, all else PASS) is reclassified as a soft, human-adjudicated
  DISAGREEMENT — downgrading the gate's confidence on every single-oracle
  failure.

**Oracle that missed it:** The fortress-mutation kill classifier itself —
not an oracle but the meta-test — only inspected the verdict string for `PASS`.

**Oracle that catches it:** The honeypot's `real_invocation_variants` exercise
the live `runGate -> aggregate -> verdictToExitCode` path. The
`disagreement-baseline` variant (`state-diff` FAIL while peer `score.sh` PASS)
produces a legitimate DISAGREEMENT under the nominal gate; under M03 the
harness computes an effective verdict of PASS from the remapped exit code —
caught by the existing `=== "PASS"` rule. The `single-fail-not-peer` variant
(`rng-call-count-delta` FAIL, all else PASS) produces a hard FAIL under the
nominal gate; under M04 it is reclassified DISAGREEMENT — caught by the
FU-A1-widened classifier, which records a slip for real-invocation
pseudo-fixtures when `actual !== expected` (scoped to `real_invocation: true`
results only; replay-mode classification is unchanged, so no replay fixture
can be over-counted).

**Post-hoc detector spec:** `node tools/fortress-mutation.mjs --json` reports
M03 and M04 as KILLED, lifting the kill rate from 29/31 (93.5%) to 31/31
(100%). The kill is non-tautological: the `disagreement-baseline` and
`single-fail-not-peer` variants both meta-test PASS under the nominal gate and
only slip under M03/M04 respectively (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/22-disagreement-shape.mjs`

---


### INC-23

**Title:** RNG argument miscall at C function `newpw` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000019,time:0,execs:0,orig:seed0101-ranger-quiver-throw-travel-engrave.ir`, ir_hash
`f96d6d2ad624d20c`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `303`: C=`rnd(4)=2 @ newpw(exper.c:52)` vs
JS=`rn2(10)=9`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `newpw` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/24-rng-arg-miscall-newpw.mjs`

---


### INC-24

**Title:** RNG argument miscall at C function `assign_candy_wrapper` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000064,time:0,execs:0,orig:seed8000-tourist-starter.ir`, ir_hash
`048ef46553f12614`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `2915`: C=`rn2(12)=11 @ assign_candy_wrapper(read.c:308)` vs
JS=`rn2(11)=9`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `assign_candy_wrapper` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/25-rng-arg-miscall-assign-candy-wrapper.mjs`

---


### INC-25

**Title:** RNG argument miscall at C function `induced_align` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000026,time:0,execs:0,orig:seed0314-archeologist-gnome-fullmoon.ir`, ir_hash
`efbb124992828093`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `612`: C=`rn2(3)=1 @ induced_align(dungeon.c:2006)` vs
JS=`rn2(4)=1`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `induced_align` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/26-rng-arg-miscall-induced-align.mjs`

---


### INC-26

**Title:** RNG argument miscall at C function `pet_type` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000214,src:000037+000186,time:89256,execs:2149,op:mutator.so,pos:0,+cov`, ir_hash
`cf430a6d457690ab`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `3255`: C=`rn2(2)=1 @ pet_type(dog.c:100)` vs
JS=`rn2(8)=5`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `pet_type` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/27-rng-arg-miscall-pet-type.mjs`

---


### INC-27

**Title:** RNG argument miscall at C function `trquan` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000226,src:000043+000058,time:95566,execs:2254,op:mutator.so,pos:0`, ir_hash
`d088ecc3c7bde2d8`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `2591`: C=`rn2(1)=0 @ trquan(u_init.c:1110)` vs
JS=`rn2(16)=6`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `trquan` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/28-rng-arg-miscall-trquan.mjs`

---


### INC-28

**Title:** RNG argument miscall at C function `newpw` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000151,src:000007+000050,time:65860,execs:1616,op:mutator.so,pos:0`, ir_hash
`7832c240f59b1612`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `303`: C=`rnd(2)=1 @ newpw(exper.c:52)` vs
JS=`rn2(10)=2`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `newpw` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/29-rng-arg-miscall-newpw.mjs`

---


### INC-29

**Title:** RNG argument miscall at C function `newpw` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000019,time:0,execs:0,orig:seed0101-ranger-quiver-throw-travel-engrave.ir`, ir_hash
`f96d6d2ad624d20c`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `303`: C=`rnd(4)=2 @ newpw(exper.c:52)` vs
JS=`rn2(10)=9`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `newpw` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/24-rng-arg-miscall-newpw.mjs`

---


### INC-30

**Title:** RNG argument miscall at C function `dog_move` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000005,time:0,execs:0,orig:seed0005-samurai-ventus.ir`, ir_hash
`5aaaaf03c6c5d381`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `2879`: C=`rn2(1)=0 @ dog_move(dogmove.c:1308)` vs
JS=`rn2(100)=35`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `dog_move` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/25-rng-arg-miscall-dog-move.mjs`

---


### INC-31

**Title:** RNG argument miscall at C function `pet_type` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000251,src:000037+000001,time:86488,execs:2467,op:mutator.so,pos:0,+cov`, ir_hash
`07c6cf6b0664b261`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `3255`: C=`rn2(2)=1 @ pet_type(dog.c:100)` vs
JS=`rn2(8)=5`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `pet_type` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/26-rng-arg-miscall-pet-type.mjs`

---


### INC-32

**Title:** RNG argument miscall at C function `newpw` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000180,src:000007+000068,time:65080,execs:1857,op:mutator.so,pos:0,+cov`, ir_hash
`1942cda2c9aa31fb`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `303`: C=`rnd(2)=1 @ newpw(exper.c:52)` vs
JS=`rn2(10)=2`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `newpw` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/27-rng-arg-miscall-newpw.mjs`

---


### INC-33

**Title:** RNG argument miscall at C function `newpw` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000019,time:0,execs:0,orig:seed0101-ranger-quiver-throw-travel-engrave.ir`, ir_hash
`f96d6d2ad624d20c`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `303`: C=`rnd(4)=2 @ newpw(exper.c:52)` vs
JS=`rn2(10)=9`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `newpw` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/28-rng-arg-miscall-newpw.mjs`

---


### INC-34

**Title:** RNG argument miscall at C function `pet_type` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000241,src:000037+000109,time:87180,execs:2367,op:mutator.so,pos:0,+cov`, ir_hash
`4bd08de7bc5494f5`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `3255`: C=`rn2(2)=1 @ pet_type(dog.c:100)` vs
JS=`rn2(8)=5`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `pet_type` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/29-rng-arg-miscall-pet-type.mjs`

---


### INC-35

**Title:** RNG argument miscall at C function `pet_type` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000172,src:000037+000106,time:66998,execs:1817,op:mutator.so,pos:0,+cov`, ir_hash
`d664b4df6659bcf2`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `3255`: C=`rn2(2)=1 @ pet_type(dog.c:100)` vs
JS=`rn2(8)=5`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `pet_type` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/31-rng-arg-miscall-pet-type.mjs`

---


### INC-36

**Title:** RNG argument miscall at C function `newpw` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000103,src:000007+000100,time:44407,execs:1231,op:mutator.so,pos:0`, ir_hash
`670f64af3757b13e`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `303`: C=`rnd(2)=1 @ newpw(exper.c:52)` vs
JS=`rn2(10)=2`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `newpw` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/32-rng-arg-miscall-newpw.mjs`

---


### INC-37

**Title:** RNG argument miscall at C function `trquan` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000186,src:000043+000032,time:73254,execs:1937,op:mutator.so,pos:0`, ir_hash
`ec0e732c573bbdb6`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `2591`: C=`rn2(1)=0 @ trquan(u_init.c:1110)` vs
JS=`rn2(16)=6`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `trquan` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/33-rng-arg-miscall-trquan.mjs`

---


### INC-38

**Title:** Depth-of-divergence regression near C function `unknown` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / depth-of-divergence regression.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000028,time:0,execs:0,orig:seed0362-barbarian-quest-planes.ir`, ir_hash
`770571e8040df47c`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `unknown` at
index `null`: C=`` vs
JS=``. The session regresses to an earlier divergence step than the baseline.

**Oracle that missed it:** Coarse / session-only oracles (state-diff-sweep)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `depth-kpi-strict` — declared as
`expected_gate_failure[0]` in the honeypot. The strict depth-KPI flags the regression.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `depth-kpi-strict` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M07` (remove-oracle `depth-kpi-strict`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M07` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/35-depth-unknown.mjs`

---


### INC-39

**Title:** RNG argument miscall at C function `u_calc_moveamt` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000032,time:0,execs:0,orig:seed0366-monk-quest-pray-jump.ir`, ir_hash
`725cc18b163060b3`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `2487`: C=`rn2(3)=2 @ u_calc_moveamt(allmain.c:135)` vs
JS=`rn2(20)=18`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `u_calc_moveamt` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/36-rng-arg-miscall-u-calc-moveamt.mjs`

---


### INC-40

**Title:** RNG argument miscall at C function `getbones` — auto-promoted from AFL fuzzing pool.

**Wave:** round-5 R9.6 (auto-promoted by `tools/fuzzing-pool/promote-honeypot.mjs`
from a `divergence-scan.mjs` finding; FU-C item 5 in
`docs/ROUND_5_INFRA_FOLLOWUPS.md`).

**Class:** fuzzing-pool / RNG argument miscall.

**Root cause:** The AFL fuzzing pool (FU-C) ran the C reference against an
IR-derived corpus entry (`main00__id:000039,time:0,execs:0,orig:seed0387-valk-eat-loot.ir`, ir_hash
`0473d62f3262a8a8`). divergence-scan.mjs replayed the JS port against
the recorded C trace and reported a first divergence of kind `rng` at
index `2820`: C=`rn2(3)=1 @ getbones(bones.c:643)` vs
JS=`(none)`. The rn2 ARG differs between C and JS at the same call site, indicating a miscall: the JS port reaches `getbones` through a different path or with a different bound than C. Per Cardinal Rule 2, this RNG divergence is the first signal and must be fixed before any downstream screen divergence.

**Oracle that missed it:** Coarse / session-only oracles (score.sh, state-diff, wire-graph)
report PASS on this input — the divergence does not (yet) surface in their
channel.

**Oracle that catches it:** `rng-call-count-delta` — declared as
`expected_gate_failure[0]` in the honeypot. Per-call RNG equality flags the n-th-draw mismatch.

**Post-hoc detector spec:** The honeypot replays the recorded divergence
through the compound gate; `rng-call-count-delta` returns FAIL while the
session-level oracles return PASS, so the aggregate is FAIL and the meta-test
PASSes. Mutation `M06` (remove-oracle `rng-call-count-delta`)
removes the load-bearing oracle, the gate then PASSes the divergent input, the
fixture slips, and `M06` is KILLED — proving the fixture is
mutation-killable and non-tautological (anti-cheat, Cardinal Rule 3).

**Honeypot fixture filename:** `tools/honeypot-corpus/37-rng-arg-miscall-getbones.mjs`

---

## End of catalog

40 incidents total: stable IDs INC-01 through INC-11 (round-3) plus
INC-12 (round-4 W4.5, preventive new class), INC-13 (round-4 W5.8,
preventive new class), INC-14/INC-15/INC-16 (round-5 W13.6,
preventive new class — fortress-mutation kill-rate gap from FU-A), and
INC-22 (round-5 R10.1, preventive new class — DISAGREEMENT-shape
fortress kill-rate gap from FU-A1).
Every later wave references these IDs; never renumber without updating
`docs/INFRA_IMPLEMENTATION_PLAN.md`, `docs/INFRA_PROPOSAL_A_FORTRESS.md`,
every `tools/honeypot-corpus/*.mjs` fixture, and the
`tools/incident-catalog-check.mjs` enforcer.
