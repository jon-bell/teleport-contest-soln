# Readable JS port: reviewed completion frontier

Updated 2026-09-29. This is a source/caller review ledger, **not a completion
percentage**. The objective remains the complete authored, C-shaped JavaScript
port against pinned NetHack 5.0.0_Release. Passing the public/train corpus, a
native boundary, or a cluster workload does not close unobserved behavior.

## Denominator and admission

The fresh candidate inventory is
`.scratch/port-candidate-inventory-20260928.json`, generated with
`tools/c-function-inventory.mjs --c-root nethack-c-v5/upstream`. It contains
5,221 definitions in 130 `src/` C files; source/header digest is
`cbb0adb79bfcf712e16692ccddccc8a7b3c336e360fc92d2d6b7570f0202ad17`.
This persistent replacement reproduces the source denominator after the old
`/tmp` inventory was lost in container recreation; classifications are still
lookup candidates, not reviewed port completion.

That is not the linked-build denominator: preprocessing alternatives, header
implementations, platform/windowport code and indirect calls still need explicit
accounting. A name match marked `live` or a body marked `real` is only a lookup
candidate. For example, the initial review labelled `freehand` live despite
multiple caller-local approximations. The subsequent shared-caller repair
removes those approximations; the subsequent looting repair wires the shared
helper, while broader command and display/input state remains open.

Every candidate not explicitly reviewed below remains **UNREVIEWED**, not
implicitly complete or out of scope. Completed rows must eventually bind:

- Exact C owner/build and JS body, including duplicate/alias resolution.
- Actual caller edges and input, return, state, RNG and ordered-effect contracts.
- Branch/state coverage, unsupported cases and dependencies.
- Current-tree native differential evidence, instrument fault/neutral/semantic
  controls, real player-route evidence where relevant, and regression results.

No row below currently closes an entire C file or subsystem. Tests of an entry
boundary do not certify the downstream callee's execution.
Earlier checkpoint reports retain their original snapshot identities; a link
here does not silently requalify them on the latest tree.

## Reviewed work families

Latest coordinator-boundary follow-up:
[Monster arrival and ending](MONSTER-ARRIVAL-CAPTURE.md) adds an independently
byte-reproduced, tested boundary for exact file grants and complete directory
listing trees. All 71 tests pass. Real full-verifier attempts identified missing
frozen-owner/template paths; 16 additions are bound to retained bytes. Current
policy has 12,143 files and 124 directory listings, but the two corrected native
attempts reached the unchanged local memory tripwire, including the smaller-heap
attempt. **There is no completed full coordinator review or new deployment.**
Next run the unchanged complete reviewers in a declared filesystem on one bounded
cluster worker with no host-home mount. No gameplay/source subsystem is closed;
all fresh execution, ABI, broader caller/state and full readable-port work remains.

Preceding complete-coordinator input follow-up:
[Monster arrival and ending](MONSTER-ARRIVAL-CAPTURE.md) now has a byte-checked
12,127-pin candidate for the unchanged full native/JS reviewers, including all
399/429 runs and 24 build manifests. Unique payloads total 636.43 MiB; none were
copied. Queued dependency discovery avoids retaining parent syntax trees and
exactly reproduces the original 354-module JS package; 54 focused tests pass.
Both successful scan and audit remain very close to the unchanged 12 GiB guard.
This is not a full guarded coordinator run, a namespace capsule, a deployment
or gameplay progress. Qualify exact file/directory grants, execute the unchanged
reviewers, then independently test retained files in a private namespace with
no host-home mount. No source file or subsystem is closed; all broader port
requirements remain. Production and historical regression report identities
are unchanged; corpus bytes and scoring were not revalidated this turn.

Preceding portable build-review follow-up:
[Monster arrival and ending](MONSTER-ARRIVAL-CAPTURE.md) now reviews the full
165-output recipe/policy/dependency contract with all 2,913 original paths
denied. This includes 24 original build manifests, nineteen later compiler
queries and 169 later directory inventories; it does not claim an original
syscall trace or compiler execution on another host. All 121 tests, twenty
self-consistently rehashed semantic-corruption refusals, a preserving control
and independent audit pass. Two attempts were stopped by the 12 GiB guard;
removing redundant host review/Worker work permits the full isolated check
without changing the limit. Peak 11.99 GiB leaves little concurrency headroom.
No OOM, production change or deployment; public/train remain 44/44 and 640/688.
Complete native/JS coordinator relocation, remaining ABI/runtime admission,
bounded rollout and all broader readable-port work remain open. No source
file or subsystem is closed.

Preceding retained ELF provider/version follow-up:
[Monster arrival and ending](MONSTER-ARRIVAL-CAPTURE.md) verifies 36 actual
ELFs and 354 required versions, covering all nine reproduced build executables,
five compiler programs, the guard, Node and twenty providers. The checker runs
with all 91 original paths denied. All 59 tests and thirteen retained-metadata
corruption controls pass; prior 379 test identities and retained regression are
revalidated. Production is unchanged. Bounded ELF reads and reuse of immutable
archive bytes reduce copying, but legacy whole-file retention hashing remains
near the 12 GiB guard. This is not complete ABI, semantic-build/coordinator
portability or deployment admission; broader caller/rendering/graph/persistence,
full suite, 48 training failures and the complete readable port remain open.
No C file or subsystem is closed.

Preceding declared-file reproduction follow-up:
[Monster arrival and ending](MONSTER-ARRIVAL-CAPTURE.md) reproduces eight build
roots under kernel-enforced individual input/executable grants: 152 baseline
objects, four control objects and nine binaries match exactly. The explicit
compiler clock is reconstructed from retained metadata, not originally captured;
clock and missing-file controls are detected. All 22 new tests and independent
review pass. Prior 357 test identities and retained public/train/frozen regression
are revalidated, not rerun. This is local reproduction, not syscall tracing,
fully hermetic build/ABI admission, complete portable coordinator verification
or deployment. Current JS stays unchanged; no source file or subsystem is closed.
The complete readable port and broader caller/rendering/graphs/persistence,
full-suite work and 48 training failures remain open.

Preceding recorded-build transport follow-up:
[Monster arrival and ending](MONSTER-ARRIVAL-CAPTURE.md) now retains 24 original
build manifests and 2,242 artifact identities (eight roots, 386 MiB). A relocated
standalone checker verifies their exact recorded-pin closure with every original
path denied by the kernel. All 24 new tests and independent audit pass; previous
333 test identities and retained full regression are revalidated, not rerun.
This closes recorded-artifact transport only, not semantic build verification,
actual compiler/linker file-open/ABI admission, complete coordinator relocation
or deployment. Current JS and public/train metrics are unchanged. The complete
readable port, broader callers/rendering/graphs/persistence, full suite and all
48 training failures remain open; no file or subsystem is closed.

Preceding isolated native/JS replay follow-up:
[Monster arrival and ending](MONSTER-ARRIVAL-CAPTURE.md) now independently
verifies all **399 native and 429 authored-JS executions** under leased, watched,
read-only filesystem isolation. Every admitted source control remains. Raw
streams agree, apart from validated relocated JS terminal diagnostic filenames.
The JS runtime retains its complete module/provider inventory and OpenSSL
configuration; a transport-only helper preserves real blocking-stdio checks
without `/proc`. Node and descendant denial probes pass. The four-worker full
capture takes 301 seconds and peaks at 11.4 GiB total cgroup memory. All
**333 tests across 30 files** and the independent audit pass. Current JS remains
`01cfc848...`; retained full regression is revalidated at 44/44 public and
640/688 train. Next complete self-contained
coordinator/provenance, compiler/ABI admission and independent relocated replay,
then bounded rollout. No entire C file, subsystem, full portable admission or
deployment is closed. Broader callers/rendering/graphs/persistence, full suite,
48 training failures and complete readable JS remain required.

Earlier real-TTY/lifecycle follow-up:
[Monster arrival and ending](MONSTER-ARRIVAL-CAPTURE.md) executes the actual
native windowport on all 65 inputs in 195 fresh PTY processes. It identifies
the JS teardown/redraw lifecycle bug: ending left `window_inited` true and the
shared text pager redrew destroyed game windows. C-shaped teardown/guard edits
now produce 65/65 matches in all nine compared domains, including shared state,
input and mounted visibility. The current 420-process JS matrix preserves 65
neutral cases and detects ten existing faults; nine additional runs detect
both new lifecycle faults and preserve a neutral text-owner edit. All 236 tests
in 24 files pass, and a new full regression preserves every public/train metric
(44/44, 640/688, frozen agreement). Current source is `01cfc848...`. Actual TTY
bytes repeat exactly but are not yet compared with JS rendering. At that
checkpoint native TTY source controls were still open; see the follow-up above.
Complete build/runtime closure, portable admission, bounded
deployment, broader callers/graphs/UI/persistence, full suite and 48 training
failures remain open. No subsystem or whole-port completion is inferred.

Earlier explicit-input follow-up:
[Monster departure and arrival](MONSTER-ARRIVAL-CAPTURE.md) now receives the same
declared initial sequence in C and JS, and its JS depth constructor initializes
all C dungeon flags. Production remains unchanged at `4a0...`; ordinary startup
is not altered to fit a fixture. Independent review covers 411 C and 420 JS
processes, preserves all 53 original native observations and 65 neutral cases
per implementation, and detects seven C plus ten JS source faults. Original
shared-state matches improve 0/53 to 40/53; expanded matches are 52/65 shared
state/input, 64/65 followers, and 65/65 for the other compared domains. All-field
enumeration leaves only the known input-consumption and mounted-redraw gaps
beyond exact C-long wire representations. The audit verifies 201 tests in 21
files and unchanged retained public/train metrics (44/44, 640/688). Next qualify
the actual native TTY/caller path, then portable admission and bounded rollout;
broader domains, 48 training failures and the complete port remain open. No
deployment, whole-subsystem completion or new full-scorer run is claimed.

Latest instrument/scaling follow-up:
[Monster departure and arrival](MONSTER-ARRIVAL-CAPTURE.md) integrates the
effective native flag witness and independently reviews 339 current-protocol
C executions: 53 neutral cases, 33 parent cases preserved, seven faults.
The unchanged `4a0...` production snapshot now has 348 fresh JS executions,
53 preserving neutral cases and ten detected source faults, including ending
controls. Bounded four-process capture with verified blocking stdio preserves
every serial observation and reduces observed producer wall time 817.5 to
214.9 seconds; this is not a CPU/dollar or end-to-end speedup claim.
The independent audit passes 188 tests in twenty files, revalidates retained
public/train metrics (44/44, 640/688) and keeps all failed attempts.
Full shared state remains different on 53/53 inputs, input consumption on
13/53 and mounted follower state on 1/53. Common input construction, real
TTY/caller contracts, broader domains and portable admission remain open.
No deployment or subsystem/whole-port completion is inferred.

Latest failed-arrival follow-up:
[Monster departure and arrival](MONSTER-ARRIVAL-CAPTURE.md) replaces the
failed-placement manual unlink/extra `mon_leave` with C's shared `relmon`.
The new test fails before and passes after. Twenty expanded inputs match all
observed arrival/follower state, selected calls, RNG, text and inputs across
sixty JS processes; broader shared state still differs on all twenty. The
native matrix extension reviews 339 retained plus three new executions,
preserves all 33 parent and 53 neutral cases, and detects seven C faults.
Its original masked-flag review remains rejected; integrate the supplementary
witness into the portable protocol. Instrument checks expose and repair a
1,024-draw capacity limit and an early-import missing-hook defect. Current-
source audit verifies 157 tests in eighteen files without skips and all
public/train metrics unchanged (44/44, 640/688), including frozen agreement.
Arrival JS controls, current ending controls, portable admission, broader
domains and whole-port completion remain open. No deployment.

Latest coupled transition follow-up:
[Monster departure and arrival](MONSTER-ARRIVAL-CAPTURE.md) removes the inline
departure/arrival copies and consumes the actual `mydogs` owner. Both original
timeouts now pass; the initial full run restores all training metrics but
exposes a public music regression. C's missing `m_arrival` action and incorrect
strategy masks are now repaired. The new nine-input C/JS arrival pilot matches
all observed monster state, selected calls, RNG, text and inputs across 27
processes per implementation; broader shared state remains different on all
nine inputs. Twenty instrument tests reject eighteen actual-telemetry
corruptions. Current-source independent audit verifies all public/train metrics
unchanged (44/44 and 640/688), frozen-scorer agreement and 128 tests in 17 files
with no skips. The fresh 99-process ending capture preserves its bounded
matches and explicit state/TTY gaps. Arrival source controls, current-source
ending fault-control requalification, expanded domain/caller qualification and
portable admission remain open; this is not deployment or subsystem completion.

Previous isolated follower/caller candidate:
[Actual followers and end-score caller](END-FOLLOWERS-CAPTURE.md) qualifies the
whole-owner native extension across 213 executions, preserves 33 neutral cases
and all 16 parent cases, detects five C faults, and passes 58 instrument tests
without skips. The JS candidate takes valuation/call matches from 23/33 to
33/33 and nine new caller tests from two to nine passes; all 33 neutral cases
and three JS faults are independently reviewed across 108 control executions.
The current focused suite passes 101 tests across fourteen files with no skips.
**Integrated acceptance fails:** public remains 44/44 but training becomes
638/688 with two reproducible replay timeouts. A bounded diagnostic exposes
a self-linked pet: the ordinary level-transition arrival path leaves mydogs
aliased to fmon, which the corrected ending now traverses. Qualify and repair
that coupled caller ownership before accepting this candidate. Mounted-pet
display state, input/TTY and broader constructor differences remain explicit.
No subsystem, portable or deployment closure; frozen follow-up did not run.

Latest bounded JS implementation and instrument checkpoint:
[Valuables, artifacts and actual end-score callers](SCORE-VALUABLES-CAPTURE.md)
implements the three shared helpers, startup array aliases, exact artifact
names/prices and actual escape/ascension callers, including stopped-printing
scoring. All 16 unchanged native inputs match bounded valuation state, selected
body calls, output text and exact RNG across 48 fresh JS processes. Seventy-five
JS control executions preserve 16 neutral cases and detect nine semantic faults;
18 instrument tests pass, including 14 actual-telemetry corruptions. The retained
whole-engine native qualification has 117 executions and 33 tests. A missing
vision lifecycle guard exposed by removing an extra constructor reset is now
ported from C; the nine new guard tests pass (six failed before the repair).
Current-tree independent acceptance passes: 90 tests across 13 explicit files,
no skips; every public/train metric unchanged (44/44 and 640/688), with agreement
from the frozen public scorer. Fresh related score (15/15), record (10/10) and
all 36 death-request captures retain the stated bounded results and open gaps.

Broader evidence is not green: 10/16 input and 0/16 shared-state comparisons
match. Native SHIM versus JS TTY behavior, constructor defaults, persistence,
pet/follower scoring, native shop-caller differential coverage and general
economy long quantities remain open. No whole-file closure, portable acceptance
or deployment is claimed. Next expand those real caller contracts and resolve
the state/input differences before scaling this family.

Earlier implementation checkpoint (historical source identities):
[Exact score/experience and caller repair](SCORE-LONG-JS-PORT.md) carries C long
values through gameplay, end scoring, status/enlightenment and persistence,
preserving the int32 intermediate and measured macro overflow behavior.
All 15 score inputs now match the bounded comparison; six JS faults are
detected. The whole-owner score-record instrument matches ten inputs and
detects four C/JS faults across 132 executions. The three terminal death
cases now match the captured lifecycle including score, while TTY/input,
survival status, refusals and incomplete requests remain open. All 65 focused
tests pass without skips; every public/train metric is unchanged (44/44 and
640/688); the frozen public scorer agrees. Independent current-tree review
passes, including fourteen actual-telemetry corruption checks and retained
native score controls. Full-file, portable, deployment and complete port
acceptance remain open; no subsystem is closed.

Previous instrument checkpoint (before the score repair):
[Exact score/experience capture](SCORE-LONG-CAPTURE.md) executes whole native
`exper.c` and the real long-add macro, preserving exact 64-bit observations.
Fifteen inputs produce six bounded score matches, five differences, three JS
execution errors and one unsupported JS macro adapter; broader shared-state
differences remain explicit. Four whole-owner native faults and nine telemetry
corruptions are detected; all 15 neutral cases are preserved. Thirty focused
tests pass without skips. No gameplay change, full-state parity or new cluster
admission is claimed. Next: repair the coupled 64-bit score/experience family,
its real death/status/save/ranking callers, and qualify the expanded JS domain.

Latest death-lifecycle repair:
[Death, survival and termination](TURN-DEATH-JS-PORT.md) repairs sequence/cause
setup, direct genocide recovery, early game-over flags, exit state and vision
readiness. All 27 original plus nine expanded requests remain. Three survival
cases match the captured lifecycle fields but retain broader status differences;
three terminal cases expose score and TTY/input differences. Two healthy-newman
refusals and both incomplete fatal requests remain explicit. Native stream
OFF/ON/repeat and preserving controls cover the full inventory; six actual
source faults are detected across 234 executions. Eight new tests fail before
and pass after; 57 focused and six evidence tests pass without skips. Every
public/train metric is preserved. Full death/caller parity, portable admission,
new deployment and full-suite acceptance remain open. No subsystem is closed.

Latest queue/caller repair:
[World-turn queues and shared `nomul`](TURN-QUEUE-JS-PORT.md) closes the missing
canned-command clear and removes `lookaround`'s duplicate cleanup implementation.
The same 37 expanded requests improve from 22 matches/14 differences/one
unobserved death path to 36/zero/one. Native fault qualification first detects
six of seven deliberate faults; the queue-aware extension detects the seventh,
including an actual repeat-queue and loop-state difference. Its 231 native
OFF/ON/repeat executions retain all 37 baseline and preserving-control requests.
All ten callback inputs match; public 44/44 and training 640/688 preserve every
metric. Full death/world/light/leash observation, portable admission and new
deployment remain open. No subsystem is closed.

Latest fatal-continuation repair:
[Polymorph death/input exhaustion](TURN-TERMINATION-JS-PORT.md) distinguishes
native input EOF inside disclosure from a completed death. JS now awaits
`done(DIED)` at the fatal `newman()` site and runs its survivor tail only after
return; wizard refusal also clears stale killer state. The diagnostic removes
four extra JS continuation draws (12 to C's eight) and preserves pending
transformation state. Native original/OFF/ON neutrality retains all 27 requests
and both collector modes across 162 executions. Full death/TTY and survivor
parity, native fault controls, portable admission and deployment remain open;
the fatal request is still incomplete, and no subsystem is closed.
Final-tree checks retain 26/27 transformation and 10/10 callback matches;
27 configured focused tests pass without skips. Public 44/44 and training
640/688 preserve every metric; the frozen public scorer agrees. Historical
replay takes the three new survival tests from 0 to 2 to 3 passes across the
two production repairs. No full-suite rerun or new deployment occurred.

Latest world-turn implementation:
[Spontaneous transformation and teleport](TURN-TRANSFORMATION-JS-PORT.md)
ports C's pending-change lifecycle, cancellation, gated probability and actual
callee dispatch; it also fixes special polymorph-to-were fallthrough. The same
27 expanded inputs improve 3 to 26 bounded matches; one death path remains
unobserved. Six successful JS source faults are detected and the preserving
control retains all outcomes. All ten original callback inputs now match their
broader declared comparison. Public 44/44 and training 640/688 preserve every
metric. Native caller faults, complete world/callee observation, portable
admission and deployment remain open. The frozen public scorer agrees;
focused checks give 38 pass/zero fail/one skip, with no full-suite rerun.
No subsystem is closed.

Latest caller repair:
[Turn callback caller integration](TURN-CALLBACK-JS-PORT.md) executes the actual
linked C loop and fixes duplicate repeated-movement callbacks, missing counted
command/delay callbacks, and a lost final-command world turn. Across the same
ten inputs, callback sequences improve 4/10 to 10/10; the broader declared
comparison improves 4/10 to 7/10, retaining three world-tick RNG differences.
A preserving control and five successful JS source faults check the new probe.
Public 44/44 and training 640/688 preserve every metric; the frozen scorer
agrees. Original Lua comparison remains 27 matches/four refusals/one ordering
gap. Focused checks give 35 pass/zero fail/one skip. No full-suite rerun or new
deployment occurred. Next observe and port the missing spontaneous
transformation flow, and qualify the expanded caller instrument. No subsystem
is closed.

Latest authored-port follow-up:
[Lua core JS lifecycle](LUA-CORE-JS-PORT.md) replaces the RNG-only core and
duplicate tutorial/hunger/getpos paths with actual Lua execution and shared
C-shaped lifecycle/caller bindings. The original 32 native inputs now produce
27 bounded behavioral matches, four native refusals and one unresolved native
callback-order case. Nine JS source faults are detected; OFF/ON/repeats and a
preserving control retain all inputs. Public 44/44 and training 640/688 preserve
every metric; the frozen scorer agrees. The 73-input object lifecycle remains
68 matches and five native refusals. Focused checks give 41 pass/zero fail/one
skip. The recorded full suite is still non-green (1,967 pass/38 fail/52 skip);
its four additional failing names pass a later serial recheck, not a new full
suite. Full caller/GC/ordering/diagnostic coverage and new-family deployment
remain open. No subsystem is closed.

Latest native callback follow-up:
[actual Lua core lifecycle capture](LUA-CORE-CAPTURE-VALIDATION.md) runs the real
C/Lua bodies with explicit input-only construction and records 27 stable bounded
observations, four diagnostic/runtime refusals and one uncontrolled callback-order
request. All 32 inputs remain. The 169 native executions include OFF/ON/repeats,
a preserving control and twelve detected source faults; eighteen semantic
canaries and twenty-one payload controls protect the declared observations.
Seventeen configured evidence/adversarial and tutorial-route tests pass with
zero skips; this is not a new whole-suite run.
The hunger callback now completes with actual object allocation, default command
bindings and two witnessed input reads. Two registered callbacks produce both
native orders across processes; that is unresolved, not normalized into parity.
No gameplay JS changed. Next implement the actual JS core lifecycle/comparison
and command/level/turn consumers, replacing duplicate tutorial/hunger paths as
one integrated batch, while extending caller and ordering observations.

Latest transport follow-up:
[tutorial cluster acceptance](TUTORIAL-CLUSTER-VALIDATION.md) independently
reexecutes and accepts one real pod's complete 154-process delivery: 130 observed
replays and 24 refusal replays, not 154 gameplay matches. All 26 input requests
and source controls remain; local one/two-worker semantic results agree and 128
configured tests pass with zero skips. Coherently rehashed delivery is rejected
by fresh execution. The job takes 151 seconds; fresh receiver admission plus
acceptance takes 281 seconds. No gameplay changed or additional case coverage
was gained. No second tutorial pod, compiler rebuild or full-suite acceptance
is claimed. Next capture real Lua callback lifecycle/consumers and replace the
separate tutorial/hunger approximations as one source-owned repair batch.

Previous transport follow-up:
[current tutorial portable replay](TUTORIAL-PORTABLE-VALIDATION.md) preserves
the complete 26-request inventory and both runtimes' source controls across
154 isolated executions. Serial/two/four-worker semantic evidence agrees under
required leases, watches and filesystem confinement; 97 configured tests pass
without skips, and fresh native execution rejects a coherently forged package.
The two-worker sample gives 1.53x wall speed for 5.3% more measured CPU than
serial; four workers add more CPU and expose load imbalance. No gameplay file
changed. This is admitted-binary relocation/replay, not a portable compiler
rebuild or new Kubernetes deployment. Next qualify an explicit bounded cluster
pilot and distinct-input batches while continuing the source/caller work below.

Latest measured follow-up:
[tutorial state ownership and restoration](TUTORIAL-GAMESTATE-JS-PORT.md)
uses original objects, shared lifecycle helpers and C-ordered struct/array
copies, with a real awaited Lua binding. The same 26 requests compare
0 matches / 10 differences / 2 native refusals / 14 JS-unobserved before,
against 14 / 0 / 2 / 10 afterward. The original discovery-prefix inputs remain
explicitly unrepresentable; they are not rewritten or counted as matches.
The coupled read-command repair removes fabricated Priest inventory letters.
Public 44/44, training 640/688 and every per-session metric are preserved;
the 73-input lifecycle regression retains 68 matches and five native refusals.
A fresh process-isolated audit finds six then zero plain-object candidates
over the same 56 segment-end graphs. All 81 focused tests pass without skips;
the fresh full suite remains non-green at 1,947 pass, 34 fail and 49 skip.
Full callbacks, tty timing, subsystem,
portable and deployment acceptance remain open. No subsystem is closed.

Previous measured follow-up:
[zap shadow removal and tutorial native capture](OBJECT-LIFECYCLE-JS-PORT.md)
removes the unused zap inventory copy with every public/train metric preserved
(44/44 and 640/688; frozen scorer agrees). A corrected, process-isolated runtime
audit compares identical inputs: 143 to six plain-object occurrences over 56
segment-end graphs; the 137 removed occurrences are all zap shadows and the
six survivors are tutorial deep copies. The new actual-C tutorial instrument
observes 14 inputs and explicitly refuses two diagnostic paths, with a neutral
control, eleven source faults, sixteen payload checks and nine canaries.
The 32 zap/storage and 34 tutorial-instrument tests pass without skips.
**JS tutorial comparison/repair is not implemented yet.** Full-suite acceptance,
portable qualification and deployment remain open; no subsystem is closed.

Previous measured follow-up:
[shared scalar object storage](OBJECT-LIFECYCLE-JS-PORT.md) gives runtime
creation/copies and saved object graphs C's thirteen scalar aliases. The same
73 lifecycle inputs improve 64 to 68 matches, leaving zero observed differences
and five native refusals; all three native/old-JS/new-JS prestates are equal.
Creation retains 153/155 with two native refusals. Public 44/44 and training
640/688 preserve every per-session metric; the frozen scorer agrees. Focused
groups pass 252 caller, 62 lifecycle and 27 storage/save/restart tests (overlap,
zero skips). The fresh full suite reports 1,934 pass, 34 fail and 47 skip out of
2,015 tests, so acceptance remains open. A live end-of-segment audit also locates
the unused zap inventory shadow and tutorial deep-copy inventory; remove the
former and port the latter's C ownership/order. Pointer-union storage,
bitfield-width behavior, old untyped saves, legacy reconstruction, remaining
synthetic objects/local split bodies, full async effects and diagnostic/light/
artifact behavior remain open, as do portable acceptance and deployment.
No C file or subsystem is closed.

Previous measured follow-up:
[shared object teardown and caller integration](OBJECT-LIFECYCLE-JS-PORT.md)
consolidates disposal, billing, extraction and insertion, with C-ordered async
callers. The retained pre-disposal JS and latest JS compare 8/73 versus 64/73;
state differences fall 30 to 4. Four C storage-alias differences and five native
diagnostic refusals remain. Creation now matches 153/155 with two native refusals.
Public 44/44 and training 640/688 preserve every previous per-session metric,
and the frozen public scorer agrees. Focused caller/lifecycle groups pass 252
and 62 tests respectively (overlapping groups, zero skips). The wider repository
run remains non-green and is retained, not replaced by focused acceptance.
The reconciled partial checkpoint verifies 408 current input pins and 4,510
retained artifacts. Full async-effect closure, storage aliases, diagnostic/light/
artifact behavior, portable acceptance and deployment remain open. No C file or
subsystem is closed.

Previous measured follow-up:
[object lifecycle capture and shared disappearance](OBJECT-LIFECYCLE-JS-PORT.md)
qualifies a 73-input native/JS boundary including billing, timers, containment,
identity and cleanup contexts. Shared food/book cleanup removes duplicate
implementations and fixes five poststate differences (35 to 30), with full
compared-axis matches improving 7 to 8. Sixty differences and five diagnostic
refusals remain explicit; this is a broader lifecycle domain, not a regression
of creation's separate 144/155 matrix. Disposal/billing consolidation and its
awaited caller closure, portable acceptance and cluster deployment remain open.
Fresh regressions preserve all public/train per-session metrics; 246 tests pass
with zero skips. The reconciled checkpoint binds 812 current inputs and 13,780
retained artifacts. No C file or subsystem is closed.

Previous measured follow-up:
[actual startup creation and reroll](STARTUP-CREATION-JS-PORT.md) replaces the
cloned/shadow inventory and RNG-only creation path with C-shaped phases and
shared insertion. Corrected, explicitly observed dungeon/fruit constructors
allow a fair replay of retained pre-port JS: 16/155 becomes 144/155, with nine
caller-identity differences and two native unobserved cases retained. Property
zero-initialization, shared attribute variation and statue weight are repaired.
All public/train per-session metrics are unchanged; 204 focused tests pass
without skips, and 133 selected async caller edges are awaited. Full lifecycle, startup,
portable and cluster acceptance remain open; no file or subsystem is closed.

Previous measured follow-up:
[startup diagnostics and awaited skill initialization](STARTUP-DIAGNOSTIC-JS-PORT.md)
observes actual logging and ordered messages, retaining every prior startup
input. Eight C controls, eight JS controls, twenty-four capture faults and thirty
canaries qualify the extension. Restoring the real skill diagnostic and its
awaited caller improves 208/246 to 240/246; six fatal refusals stay explicit.
All original 133 startup inputs match in the expanded instrument, without
reclassifying the old instrument's refusals. Fresh tests total 180 passes, zero
skips; startup and all public/train per-session metrics are unchanged. Full
skill initialization, real creation/reroll, lifecycle/UI, portable and cluster
acceptance remain open; no complete function/file/subsystem is claimed.

Previous internal-state follow-up:
[internal startup capture and repairs](STARTUP-INTERNAL-STATE-JS-PORT.md) adds
real C/JS skills, spell memory, discoveries, power/AC and ordered-call witnesses.
Nine native controls, six JS controls, twenty corrupted-capture checks and
fourteen positive canaries qualify the bounded instrument. It exposes and fixes
missile-skill classification, live-role riding initialization and intrinsic AC
protection: 124/133 becomes 130/133, with three diagnostic refusals retained.
All 47 startup prefixes and all public/train per-session metrics are unchanged.
Actual creation/reroll, diagnostics/windows, unobserved globals and current
portable/cluster acceptance remain open; no whole subsystem is closed.

Latest implementation follow-up:
[startup inventory effects and conducts](STARTUP-EQUIPMENT-JS-PORT.md) removes
the early equipment/spell pass, synthetic armor and role-only power/recognition
substitutes. The real skills/discoveries phase awaits shared equipment helpers
after the first display; pauper/nudist, RC conduct storage, pony saddle and
complete object-name lookup repairs improve actual startup prefixes 32/47 to
47/47. All 470 frames and 167,769 RNG calls match. Race substitution now acts
on the original node before nudist disposal. Fresh broad acceptance preserves
214/214 equipment, 201/201 actions, 18/18 inventory routes, 104/107 wider player,
77/78 dispatcher, 31/38 separate RC routes, 44/44 public and 640/688 training;
162 tests pass without skips. Full internal startup observation, creation/reroll,
shared insertion and carry-attribute closure, artifacts, lifecycle/billing and
portable/cluster acceptance remain open. No whole-startup or file closure.

Preceding implementation follow-up:
[shared weapon-slot callers](WEAPON-EQUIPMENT-JS-PORT.md) replaces the six
weapon setters/loss helpers with C-shaped shared calls and removes duplicate
polymorph/trap bodies. Fourteen async functions and 86 caller edges are audited;
merging, deletion-queue insertion, carried-ball release and elemental destruction
use shared bookkeeping. The expanded matrix improves 166/214 to 214/214, with
all original 159 cases retained through explicit zero-valued schema extensions.
A training regression exposed an old mask-only zap cleanup and was repaired at
that caller; the diagnostic remains. Fresh acceptance retains 201/201 action
queues, 18/18 inventory routes, 104/107 wider player routes, 77/78 dispatcher,
44/44 public and 640/688 identical-baseline training, with 118 tests and no skips.
Startup, remaining slot writers, artifacts, full lifecycle/billing and active UI
remain open. No full-subsystem, portable or cluster acceptance is implied.

Preceding implementation follow-up:
[shared equipment bookkeeping](EQUIPMENT-BOOKKEEPING-JS-PORT.md) adds the common
C-shaped `setworn` body, completes the selected `setnotworn` bookkeeping and
wires actual armor/accessory removal, theft, reading and polymorph call sites.
The expanded qualified matrix improves 9/159 to 159/159. Weapon setters/loss,
startup, artifacts, object lifecycle and active UI remain open; this is not
whole-equipment or portable/cluster acceptance.
Fresh regressions retain 18/18 inventory routes, 201/201 action queues,
104/107 wider player routes, 77/78 dispatcher cases, 44/44 public and 640/688
on the identical training baseline; 101 focused tests pass without skips.

Preceding instrument follow-up: [populated equipment state](EQUIPMENT-STATE-CAPTURE.md)
qualifies 137 native requests over slots, properties, takeoff state, object links
and monster resistance memory. Nine real JS canaries match; 95 final-state and
33 selected-call-sequence mismatches expose the next shared equipment work.
Eleven C source controls, three JS source controls and sixteen payload faults
validate the instrument. No production gameplay changed, and artifacts, object
lifecycle, active UI and broader world state remain unqualified.

Latest follow-up: [inventory action consumers](INVENTORY-ACTION-CONSUMERS-JS-PORT.md)
adds the four formerly missing alternate command entries and unifies removal
commands with their actual shared C-shaped bodies. Fresh native terminal-prefix
comparisons match 18/18; the wider player matrix improves 101/107 to 104/107.
Populated native object/state observation, shared equipment/potion dependencies,
and general rendering/menu behavior remain open. No whole-inventory or new
portable/cluster acceptance is implied.

The preceding [inventory action queue and entry](INVENTORY-ACTIONS-JS-PORT.md)
ports the complete 28-action producer, restores actual `ddoinv`/caller ECMD
behavior, and implements queued inventory selection. Its 201 bounded helper
cases still match; lifecycle comparison remains 77/78.

Earlier follow-ups to the historical command rows below:
[shared command loop](COMMAND-DISPATCH-LOOP-PORT.md),
[boolean-option runtime](BOOLEAN-OPTION-JS-PORT.md), and
[inventory refresh/relabeling](INVENTORY-REFRESH-JS-PORT.md).
The last ports both shared inventory helpers and removes wired caller-local
stubs, with 260/260 bounded fresh native/JS comparisons. No whole-file or
whole-command completion claim follows from those helper cases.

| Source-owned family | Current evidence | Open behavior and next dependency |
| --- | --- | --- |
| Actual `rhack`/callee lifecycle instrumentation | [C/JS state capture](COMMAND-DISPATCH-JS-CAPTURE.md): 64 dispatcher requests plus six direct calibrations; five complete C/JS canaries execute six calls, with intermediate callee state and caller structure checked. Native/JS OFF/ON neutrality, behavioral and neutral source controls and unlabelled faults pass; Gate 0 MEASURED-6 | Dispatcher remains 57 mismatches, six execution errors and one alias-row setup mismatch. Port queue/count/prefix/repeat and ECMD ownership next. Finite empty-room scope only: full world/global state, combined TIME/CANCEL, occupation ticking, movement, object selection and broader effects are not certified; no deployment |
| Keyed/named command-function selection | [Dispatch checkpoint](COMMAND-DISPATCH-VALIDATION.md): one symbolic C-function switch shares 97 existing handler bodies; qualified actual terminal routes improve 42 → 89/105, plus two added genuine prefix-refusal cases (91/107), with 80 focused tests and unchanged public/train metrics. Actual compiled table has 170 rows/169 function identities; routing inventory leaves all body-completion claims open | Sixteen selected failures remain. Capture actual callee ECMD results, full queue/binding/parameter/count/occupation state; then port prefix/repeat/queue control flow and one C return tail. Existing handler adapters, legacy movement, object selection and downstream effects are not complete. No new portable or cluster acceptance |
| `steed.c:maybewakesteed` and saddle/mount callers | [Wake checkpoint](STEED-PORT-VALIDATION.md) | Selected state/caller evidence; do not infer whole riding completion |
| `exercise_steed`, `use_skill`, level-change skill slots | [Riding](RIDING-SKILL-PORT-VALIDATION.md), [slots](SKILL-SLOTS-PORT-VALIDATION.md) | Full skill advancement, crowning and remaining practice callers |
| Spell rejection, backfire, lookup and object-type cast API | [API checkpoint](SPELL-API-PORT-VALIDATION.md) | Teleport fallback, role-specific turning/jumping and successful effect execution |
| Traditional spell selection and configuration/menu route | [Selection checkpoint](SPELL-SELECTION-PORT-VALIDATION.md) | General spell-menu paging; shared restricted/numeric prompts, history and tty internal state |
| Options tab layout and `suppress_alert` value handling | [Options checkpoint](OPTIONS-MENU-PORT-VALIDATION.md) | General option handlers/help, startup error UI, configuration ordering and downstream alert consumers |
| `cmd.c:cmdq_*` typed queue primitives | [Queue checkpoint](INPUT-QUEUES-VALIDATION.md): five missing C-shaped bodies added, fresh bounded comparisons improve 50 → 90/90; qualified full graph/return/RNG instrument with faults and semantic/neutral controls | Production caller wiring/reachability, `do_repeat`, `getdir`/`getobj` consumers, arbitrary-length queues and other extended-command identities remain open; no whole input subsystem or new deployment certificate |
| `cmd.c` binding list, initialization helpers and layout state | [Binding checkpoint](INPUT-BINDINGS-VALIDATION.md): one shared C-shaped list replaces split implementations; bounded full-state comparisons improve 0 → 83/83, with identical fresh serial/four-worker evidence, 18 collector faults, 11 semantic controls and a neutral control | Production startup/RC ordering, actual bound-function dispatch, configuration-error UI, occupation metadata and broader state remain open. Test BSS construction and helper initialization are not startup proof; no whole `cmd.c` or new deployment certificate |
| Production RC/startup, key text, layout options and binding lifetime | [Startup checkpoint](INPUT-STARTUP-VALIDATION.md): fresh terminal comparisons improve 5 → 31/38; 1,489 supplemental actual-C key-text returns agree; fresh-process save tests preserve new RC bindings, including an old-style payload; 75 focused tests pass and all public/train metrics are unchanged | Three configuration-error UI cases and four downstream monster-status cases remain. Menu-alias consumers/overflow, general RC parsing and bound-function/parameter/count/repeat execution are not complete. Native save/terminal probe remains red; no whole save/startup or cluster certificate |
| Direction consumers and `cmd.c:confdir` | [Impairment](DIRECTION-INPUT-VALIDATION.md): 32/32 selected cases. [Lifecycle](DIRECTION-INPUT-LIFECYCLE.md): initialized scene and interactive retries. [Consumption](DIRECTION-INPUT-CONSUMPTION.md): 24 → 85/97, all 22 queue cases agree and three prompt-history routes repaired. [Shared bindings](INPUT-BINDINGS-VALIDATION.md): 85 → 88/97 after all three alternate layouts agree; 59 focused tests pass | Eight selected help/redraw mismatches and one edge-scene refusal remain. Production startup/RC, prefix/grid help, internal tty/map state, repeat dispatch and object selection are open. Mouse/fuzzer/EOF and fatal/report interfaces are explicit dependencies; VFS host metadata is not native file-byte equivalence. Map mutation is still refused and JS redraw retained. No full `getdir` or new deployment certificate |
| `freehand` and all callers | [Input/engraving checkpoint](INPUT-ENGRAVE-VALIDATION.md): initialized display lifecycle qualified, 148/148 selected comparisons match; eleven current player routes match 447 frames and 26,784 RNG calls | Selected key recording and implement/paging repairs are validated; full getdir/getobj replay, engraving effects, capacity/menu and downstream world behavior remain open |
| `teleport.c:dotelecmd/dotele` | Source reviewed, JS in `cmd.js`, not `teleport.js` | `_dotele_restricted` only refuses; missing eligibility/retention, resource/capacity gates, actual spell route, trap arms and leash/steed checks |
| Successful spell/world effects and repertoire lifecycle | Incomplete; API/selection acceptance is not effect acceptance | Map/monster/object effects, learning, sorting, aging, saving; expand native state domain before repair |
| General combat, movement, kicking, crowning and other source families | Not closed by these batches | Keep in the full inventory; schedule dependency-owned batches, including uncovered gameplay |
| Portable independent acceptance and Kubernetes | [Free-hand portable acceptance](FREEHAND-PORTABLE-VALIDATION.md) independently reexecutes all 148 selected cases, faults, callers and controls; [distinct-input batch](FREEHAND-BATCH-VALIDATION.md) independently accepts 168/168 at one/eight local and remote workers with identical evidence and rejects a forged result | The selected deployment procedure is validated; helper acceptance is not whole options/selection/tty coverage. Expand source-owned behavior next, preserving qualification and explicit unsupported states |

## Historical dependency batch: free-hand state across actual callers

Reviewed actual sources, not just the name census. Retained candidate-edge output:
`/tmp/options-tab-repair-20260927-3fvcrD/freehand-caller-review-2.json`.
The existing C/JS call-graph tool reports no JS parse errors. It is still a
static name/edge inventory, not proof of runtime reach or a linked-build census;
source references below were checked against the actual bodies. That retained
static report predates the repair; the table below records the newer disposition.

C `engrave.c:freehand` calls `welded`, which can identify the weapon's curse,
and consults the real two-handed property and cursed shield. Its behavior is
more than a boolean calculated from synthetic `obj.bimanual`/worn-mask fields.

| C caller | Current JS route | Disposition |
| --- | --- | --- |
| `spell.c:rejectcasting` | `spell.js:rejectcasting` → `engrave.js:freehand` | Shared implementation; preserve quarterstaff exception and selected native evidence |
| `engrave.c:doengrave` | `engrave.js:doengrave` → canonical `freehand` | Guard/time ownership, selected object-repeat recording, wielded/worn setup and real message pages repaired; full implement/occupation effects remain open |
| `apply.c:use_towel` | `cmd.js:use_towel` → canonical `freehand` | Selected dry/uncursed guard cases and real blocked apply route pass; cleanup effects remain open |
| `apply.c:use_stethoscope` | `cmd.js:use_stethoscope` → canonical `freehand` | Blocked guards and allowed cancellation with saved getdir repeat key pass; wider application effects remain open |
| `apply.c:do_break_wand` | `cmd.js:_doapply_break_wand` → canonical `freehand` | Selected low-strength/blocked guards pass; no explosion/effect completeness claim |
| `pray.c:in_trouble` | `cmd.js:_in_trouble` → canonical `freehand` | Seven selected classifications and curse-state cases pass; wider afflictions remain open |
| `pray.c:fix_worst_trouble` | `cmd.js:_fix_worst_trouble` → canonical `freehand` | Seven selected repairs pass; other prayer dependencies remain open |
| `pickup.c:u_handsy` | `cmd.js:u_handsy` → canonical `freehand` | Messages, no-hands flag and saddle await repaired; container caller now awaits the same guard, with blocked/allowed real bag routes |
| `mthrowu.c:u_catch_thrown_obj` | `mhitu.js:u_catch_thrown_obj` → canonical `freehand` | Selected blocked/missed catches and curse state pass; full successful catches/world state remain open |
| `pickup.c:able_to_loot` | `pickup.js:able_to_loot`, called by `doloot_core` and `cmd.js:dotip` | 72 bounded native comparisons and real loot/tip routes pass, including failed floor-tip inventory fallback; wider command dependencies remain open |

The expanded guard domain and looting repair are recorded in the
[loot checkpoint](LOOT-CALLERS-VALIDATION.md). The subsequent
[input/engraving checkpoint](INPUT-ENGRAVE-VALIDATION.md) qualifies initialized
native windows and closes the remaining 13 selected comparisons without waiving
any field. Real tty replay additionally exposed an engraving-local forced page
that combined separate messages; shared getlin now owns that paging, as in C.
Full public/train per-session metrics remain unchanged.

Continuing batch requirements:

1. The selected domain now has [guarded portable acceptance](FREEHAND-PORTABLE-VALIDATION.md)
   with exact native-build relocation, complete inventories and fresh independent
   execution. Preserve its bounded scope and immutable identities when extending it.
2. Local and remote distinct-input batching now pass serial/eight fresh acceptance
   on the same 168 inputs. Retain this reusable transport and cost accounting for
   the next source-owned domain. Historical receipts do not qualify changed
   source/helper identities; appended transport requires fresh qualification.
3. The [typed queue checkpoint](INPUT-QUEUES-VALIDATION.md) expands both complete
   queue graphs and all eleven primitives, adding five absent bodies with 90/90
   selected matches. Continue [shared input state](INPUT-STATE-NEXT-BATCH.md)
   through production consumers: direction/count consumption, repeat, help/
   redraw/retry and real tty boundaries. Qualify each expanded consumer domain
   before gameplay repair; primitive evidence does not admit those paths.
4. Continue source-owned downstream domains, including uncovered gameplay:
   engraving objects/occupations, container effects, prayer and catches. Keep
   every unsupported state explicit; a guard-return PASS does not close it.

## Efficient execution policy

Use shared state-domain batches, immutable native builds and distinct input
cases. Amortize qualification only while its bound source/artifact identities
remain valid; reexecute C and JS for acceptance rather than reuse old verdicts.
Use focused checks during implementation and full regressions on integration.

The measured remote ceiling remains eight workers. The prior spell-flow batch
reduced Job wall time 275 → 86 seconds, while producer-plus-acceptance CPU rose
527.6 → 620.5 seconds (17.6%). Qualification, transport and wrapper costs were
excluded. This proves lower latency, not lower dollars per completed port.

The new local free-hand batch reduces execution-plus-acceptance wall 672.8 to
92.9 seconds with 7.3% more worker CPU, excluding 259.2 seconds of preparation.
The accepted remote comparison reduces Job-plus-receiver durations 956.7 to
376.1 seconds with 2.0% more worker CPU. It includes receiver qualification in
the wall sum, excludes it from worker CPU, and needs eightfold archive/plan
downloads. Both runs used one observed node. No dollar or full-port completion
claim follows; accepted repairs per engineering-hour remains a separate metric.

Before another rollout, package the actual new domain, independently accept it
locally, validate one remote worker, then compare bounded parallel execution on
the same distinct cases. Track verified caller/state coverage and accepted
repairs per CPU-hour and engineering-hour. More jobs alone are not progress.
