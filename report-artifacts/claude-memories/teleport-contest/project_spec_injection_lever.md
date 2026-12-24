---
name: project_spec_injection_lever
description: Spec-injection = strong-model DIAGNOSIS → cheap-fleet PORT (WHO-PORTS-clean); keystone-porter reads tasks/generated/keystone-spec-<session>.md.
metadata: 
  node_type: memory
  type: project
  originSessionId: 2af06a9b-257f-4eb1-a268-615b12af42bd
---

The WHO-PORTS-clean way to land a hard keystone the cheap fleet can't diagnose itself:
the strong model (Opus/Sonnet via `claude -p`, lever-4) produces a PRECISE fix spec, and
the cheap DeepSeek/GLM fleet EXECUTES it. Opus/Sonnet must NEVER write the js/ edit
(sonnet correctly REFUSED on 2026-07-01, citing WHO-PORTS + the seed0116 precedent — see
[[feedback_supervise_fleet_not_implement]]). User chose "route to the fleet" over override.

**Mechanism (built 2026-07-01, on main):** `keystone-porter.ts` prepends
`tasks/generated/keystone-spec-<session>.md` (if present) to the agent prompt as an
AUTHORITATIVE spec — `const prompt = specPrefix + basePrompt` right before `invokeSafe`
(so `--pipeline` gets it too, via the closure). Confirmed working: all 4 jobs logged
`[spec-injection] using ... (2910 chars)`. tsc-clean.

**First wave finding (the real ceiling shape — NOT "won't try"):** with the UPDATE-13
paging spec injected, **deepseek-v4-pro ENGAGES fully** — 21 read_file + a real 28-line,
spec-faithful edit to js/allmain.js's `while((g.multi|0)<0)` loop (background message-merge
+ flush_screen paging, modeled on the learn/dig drivers, exactly as specced). BUT: (a) the
candidate **REGRESSED** — unconditional `bot()`+`flush_screen(1)` every iteration fires at
the turn-90 immobile window too (where C does NOT page) → first-divergence 4867→**4440**,
turn-90 hero-drift; (b) `checks=0` — **it never check_patch'd its own edit** (spent budget
on exploration then edited-and-stopped), so it couldn't catch/iterate its regression.
**GLM-5.2 is unreliable here**: "Stream ended without completing a message" (the known
glm-5.2 SSE-stall that models.ts `withRequestTimeout` aborts) on both runs → prefer
deepseek-v4-pro. So: the fleet CAN formulate a plausible spec'd edit but (1) gets the
scoping subtly wrong and (2) fails to self-validate. Iterate lever = force check_patch +
feed back the gate verdict + redirect budget from reading to edit→check→fix.

**Iterate config (running b7l9hj5zp):** refined spec adds (i) forceful override of the
leaf-exact "wrong-cnt distfleeck" framing (that's the downstream symptom, root is paging in
allmain.js), (ii) the leaf-4440 gate verdict + "page ONLY on real overflow, not every
iteration", (iii) MANDATORY check_patch after every edit ("unchecked = discarded"),
(iv) budget redirect ("don't read 20 files"). Plus `--max-checks 15`, best-of-3
deepseek-v4-pro, `--thinking`. I gate every candidate myself: apply → first-divergence
seed0600 (must advance past 4867) → `frozen/score.sh` (≥35 floor) → integrate only if
floor-safe AND advances. Restore from /tmp backup on any regress (Cardinal Rule 3/5).

**Fleet-launcher gotcha:** `.secrets/credentials.env` has NO `export` (plain `KEY=val`), so
a child `npx tsx` fails `missing required env var: DEEPSEEK_API_KEY/OPENROUTER_API_KEY`.
The local fleet launcher MUST wrap the source in `set -a … set +a` to auto-export. A
`--dry-run` masks this (it short-circuits before the model client inits). See
[[project_umovement_keystone]] UPDATE 13 for the diagnosis this spec encodes, and
[[feedback_fleet_models_deepseek_glm_only]] for the model policy.

**ITERATE RESULT + the loop CORRECTING the diagnosis (2026-07-01, the key result):**
Refined spec (forced check_patch, fed back the leaf-4440 verdict, budget redirect) +
`--max-checks 15` + best-of-3 deepseek-v4-pro + a clean GLM retry → **validation went
0→100%**: all 3 jobs check_patch'd (checks 2/3/3) and ITERATED. deepseek-v4-pro (dsB)
tried 3 distinct paging formulations (conditional; unconditional flush_screen; bot()+
flush_screen) — **ALL leaf-4867 NO-PROGRESS** — then SURFACED the real cause: *"JS hero
first diverges at turn 93 (C=(46,16) vs JS=(45,16), dx=-1), BEFORE the leaf-4867 RNG
divergence at turn 98."* I CONFIRMED on the clean baseline (`js/`==HEAD): first-divergence
`heroTrajectory.clean=false`, firstHeroDrift **turn 93 < RNG leaf turn 98**; and
`hero-drift-diagnose seed0600` → `POSITION-DRIFT`, C=(46,16)/JS=(45,16) dx=-1, key=null
(no discrete keystroke — emerges inside moveloop_core/faithful_moveloop_turn),
jsTarget=js/allmain.js. **So UPDATE-13's paging root is DOWNSTREAM; seed0600's TRUE first
divergence is a turn-93 hero POSITION drift (hero ends 1 tile west) in the moveloop.** No
paging edit can ever advance the leaf. This is the machine-porting loop working: the
fleet's forced validation CAUGHT a flawed strong-model diagnosis. **NEXT LEVER:** pin WHY
the hero drifts west at turn 93 (likely a pet-displacement or banked-move accounting bug —
pet dog is active; dx=-1, no key) via a C-vs-JS movement compare at turn 93, re-point the
spec at THAT, re-run the fleet. Do NOT keep specing the paging. Update
[[project_umovement_keystone]] to UPDATE 14 with this. NOT a formulation-ceiling proof —
the target was wrong; re-target before concluding the fleet can't construct the fix.

**UPDATE 2 (2026-07-01, turn-93 PINNED + the real remaining blocker = a GRADIENT gate):**
A `claude -p --model sonnet` lever-4 session (WHO-PORTS-clean: it pinned + dispatched + was
to gate; it did NOT port) root-caused turn-93 precisely and wrote it into
tasks/generated/keystone-spec-seed0600.md as a "PINNED CAUSE" section. **The real root is
NOT paging and NOT pet-displacement — it is a COUNT-PREFIX / g.multi STATE BLEED in
js/cmd.js.** C: the "10l" east-repeat wall-bumps at (47,16) on step288 → hack.c domove_core
test_move-fail → nomul(0), multi 6→0, zero time; the following keys (j / #chat / dir-reply /
fresh "10") are all no-time no-ops until step299's real "10h" west-walk (turn94). JS: at
g.moves=93, domove() fires 3× (wall-bump OK, then a SOUTH then WEST both with a phantom
multi=9) → hero lands (45,16) one tile+turn early. So JS's getcount/rhack count-prefix state
isn't cleared to 0 after the repeat cancels (or #chat/dotalk isn't consuming its own keys).
Fix site: js/cmd.js getcount/rhack (+ maybe dotalk). Repro: FF_FAITHFUL=1 FF_HEROTRACE=1
FF_DIRTRACE=1 replay, grep `^ff_domove[` at moves=93. Full evidence in the spec's PINNED CAUSE.

Then sonnet dispatched 2 deepseek-v4-pro runs on the sharpened spec; its claude -p EXITED
before gating (the runs finished ~23:29, after exit). I gated: **both ENGAGED correctly**
(43 cmd.js / 346 multi / 105 rhack / 8 getcount mentions, 30+22 apply_edits to cmd.js — the
right investigation) but **checks=0, best=4867, NO candidate saved, floor held 35/64.**
cmd.js IS auto-promoted into gate scope (keystone-porter.ts:2174 resolveTarget promotes any
non-frozen js/ file). So the blocker is NOT scope — it is that the lane gates on the COARSE
leaf-4867 (binary: needs the ENTIRE multi-part count-prefix fix to move at all), giving the
fleet ZERO gradient on partial progress. **THE NEXT LEVER (the umovement/g.moves lesson —
build the monotonic metric): wire `hero-drift-diagnose.mjs` firstHeroDrift.turn as a
keystone-porter progress AXIS (clone the coord/render axis pattern: isHero = gate[0]===
'hero-drift-diagnose.mjs'; heroBaseline/heroProg from firstHeroDrift.turn; dedicated prompt;
register a 'hero-drift' subsystem in subsystem-instruments.mjs pointing at it with seed0600
canary).** Then the fleet climbs turn93→94→95… as it incrementally fixes the count-prefix,
instead of staring at a frozen leaf. Re-run deepseek-v4-pro on that axis + the PINNED-CAUSE
spec (emphasize: read_file js/cmd.js getcount/rhack BEFORE editing; copy oldText byte-exact).
Do this BEFORE concluding the fleet can't construct it — it has never had a gradient here.
Also: launch fleet runs with UNIQUE log files (the two-runs-share-one-log clobber wasted a read).

**UPDATE 3 (2026-07-02, the hero-drift gradient axis BUILT+committed, and the characterized
ceiling — atomic bug + non-iteration):** The 'hero' progressAxis is committed (62a08795):
runHeroMetric spawns hero-drift-diagnose.mjs → firstHeroDrift.turn (drive UP); 'hero-drift'
subsystem registered with cFiles cmd.c+allmain.c → **js/cmd.js is now a first-class GATED
target**. tsc-clean, dry-run progressAxis:hero heroBaseline:93, instrument-first-check PASS
(canaries seed0001/seed0042). Ran best-of-4 deepseek-v4-pro on --subsystem hero-drift
--session seed0600 with the 9703-char PINNED-CAUSE spec injected (4/4 confirmed). RESULT:
**heroBest=93 all 4 (NO advance), checks=0 on 3/4 (only C checked once), floor held 35/64.**
BUT job C produced a REAL cmd.js candidate with EXACTLY the right IDEA — it added `g0.multi=0`
with a comment "reset multi to 0 on a fresh top-level command read … stale multi from a
cancelled counted-command must not bleed into the next uncounted command" = verbatim sonnet's
diagnosis. It just placed it WRONG (turn-93 unchanged when I gated it). **TWO characterized
findings:** (1) **seed0600's bug is ATOMIC** — firstHeroDrift.turn is FLAT at 93 for every
partial/wrong placement and only jumps on the EXACT fix, so the gradient gives NO directional
signal here (unlike umovement, where partial fixes advanced matchedTurns incrementally). The
gradient-instrument lever helps INCREMENTAL bugs, NOT atomic ones. (2) The cheap fleet
**edits-and-stops without validating** (checks≈0 despite 20-26 calls) — a prompt saying
"check_patch is MANDATORY" does NOT bind it (the memory's "a prompt can't bind it; the harness
must"). So the fleet gets the right FILE + right IDEA from a precise spec but can't nail the
exact atomic placement AND won't iterate to search for it. **DO NOT close the final gap by
specifying the exact edit — that is porting (WHO-PORTS forbidden); the whole point is the fleet
constructs it.** NEXT LEVERS (general, not seed0600-overfit): (a) a HARNESS enforcement that
forces check_patch after an apply_edit before the model can end its turn (mirrors the
EXPLORE_CAP that forces explore→edit; this fixes the recurring checks≈0 across ALL keystone
runs); (b) then point spec-injection + the gradient axis at a FAILING session with an
INCREMENTAL-structure root (where the gradient actually gives directional signal) to convert
the method to a FLIP. seed0600 proved spec-injection (right idea) but was the wrong proving
ground for the gradient (atomic). Floor 35/64; js/ never touched by supervisor; 2 general
levers committed (03ba1914 spec-injection, 62a08795 hero-drift axis).

**MILESTONE (2026-07-02): the full autonomous method produced its FIRST INTEGRATED FIX (247a9a67).**
Three general levers now committed: 03ba1914 (spec-injection), 62a08795 (hero-drift axis),
0f380761 (force-edit — fixes the fleet's over-exploration so it reliably edits+checks). With all
three, the loop worked end-to-end on the seed0003/seed0006 corpse-timeout root: strong-model
lever-4 diagnosis (a sonnet claude -p session pinned it: js/mklev.js make_corpse captured
old_corpsenm AFTER the species override, so special_corpse(old) mis-evaluated and start_corpse_timeout
was NOT re-fired for a special throwaway pick like PM_LICHEN — C re-fires it, matching mkcorpstat's
sibling) → per-session spec → **the cheap DeepSeek fleet WROTE the faithful fix** (capture old_corpsenm
before the override + otyp===CORPSE guard) → I gated. Result: seed0003 leaf 2018->3388 (+1370),
seed0006 2522->2567, **score.sh 35/64 HELD** (faithful depth advance, no regression; an overfit can't
match +1370 leaves). Committed. NOT a flip yet — new later divergences: seed0003 dog_move(dogmove.c:1310)@3388,
seed0006 eatcorpse(eat.c:1988)@2567 = the NEXT targets (diagnose→spec→fleet, same method). **The method
is VALIDATED: cheap fleet CAN write faithful fixes given a precise spec + the force-edit lever.**
GOTCHA: tools/fleet/integrate-batch-loop.sh does `git checkout -- js/` each cycle → it REVERTS
uncommitted js/ edits (safe for commits — it resets to HEAD, not origin). So gate by COMMITTING the
fleet's fix to HEAD first (loop-safe), THEN run score.sh cleanly; revert the commit if <35.

**LIMITATION FOUND (2026-07-02, seed0006 umonnum — the fleet hacks the SYMPTOM site, not the ROOT):**
The corpse fix worked because the leaf-exact site (make_corpse) WAS the faithful root. seed0006's
NEXT divergence (eatcorpse@2567) does NOT have this property: the faithful fix is C's CHARGEN
assignment `u.umonnum = u.umonster = urole.mnum` (u_init.c:991, genuinely missing from JS u_init.js —
sonnet was right; a leaked parallel-check_patch duplicate briefly confused this), but the leaf-exact
instrument points at eatcorpse (js/eat.js), so the FLEET edits eat.js — the SYMPTOM site — producing
a NON-FAITHFUL hack: an eat.js `_heroMnum` fallback that reconstructs the PM constant with a hardcoded
`331+ri` mapping (special-casing Rogue/Ranger/Cleric). It advances the leaf 2567->2861 but is overfit
(magic numbers, wrong location). REJECTED per Cardinal Rule 1 + structural-faithfulness (Tooling
Philosophy #8) — did NOT integrate; tree clean. **GENERAL CHARACTERIZATION: spec-injection + the
now-editing fleet convert a target to a FLIP/advance reliably ONLY when leaf-site == faithful-root
(corpse fix). When the faithful root is UPSTREAM of the leaf site (umonnum: root=u_init chargen,
leaf=eatcorpse), the fleet edits the leaf/symptom site and produces an overfit hack — the leaf-exact
gate REWARDS the hack (RNG advances). To get the faithful upstream fix, the spec must FORCE the edit
file (e.g. restrict jsTargets to js/u_init.js, or a "you MUST edit <root file>, NOT the leaf site"
directive + reject symptom-site edits).** Also found: PARALLEL check_patch can LEAK a candidate into
the shared working tree (u_init.js got a duplicated assignment) — use SINGLE-job runs for
upstream-root targets, or fix the worktree isolation. seed0003 = umovement (deferred, control-checked).
Corpse fix (247a9a67) remains the clean banked win + the method's proof.

**ROOT-FORCING lever committed (a3af7004) + umonnum RE-DIAGNOSED (2026-07-02):** built the
root-forcing lever — a spec that prepends `ONLY-EDIT: js/<file>[, ...]` restricts the fleet's
jsTargets/resolveTarget to those files (rejects symptom-site edits). tsc-clean, mechanically
validated, no-op without the directive. **But a live single-job test DISPROVED the umonnum-chargen
diagnosis**: adding `u.umonnum = u.umonster = initrole` at u_init chargen does NOT advance seed0006's
leaf 2567 (verified by apply-and-first-divergence). The REAL root: C's eatcorpse (eat.c:1988)
short-circuits `palatable = carnivorous(youmonst.data) && rn2(10) && ...`; JS's baseDiet
(heroCarn/heroHerb, eat.js:819) is FALSE where C's is TRUE, so JS SKIPS the rn2(10) palatable roll
and reaches the rn2(5) idx roll (eat.js:826) one rn2 AHEAD of C. Setting umonnum does NOT fix
baseDiet → the fix is in **eat.js's diet helper** (_hero_carnivorous/_heroMnum reads the wrong
field, OR initrole is the wrong PM value). So the fleet's ORIGINAL instinct to edit eat.js was the
RIGHT FILE (just a hacky 331+ri fix); "force u_init.js" would have BLOCKED the real fix. **LESSON
(now baked into the root-forcing commit msg): root-forcing enforces whatever diagnosis it's given —
VERIFY the diagnosis (apply-and-first-divergence) BEFORE spec'ing an ONLY-EDIT root.** NEXT for
seed0006: pin why eat.js's diet helper returns false for a Wizard (with umonnum set) — what field
_hero_carnivorous reads + whether initrole maps to the right mons[] entry — then ONLY-EDIT: js/eat.js
with the verified faithful fix (no hardcoded PM mappings). Four general levers now committed:
03ba1914 spec-injection, 62a08795 hero-drift axis, 0f380761 force-edit, a3af7004 root-forcing.

**seed0006 umonnum ROOT FULLY PINNED (2026-07-02) — and it's a SHARED bug:** _heroMnum()
(js/eat.js:572) reads game.u.umonnum; _carnivorousE(m) reads _MONS[m][6] (the MONSTER table).
C sets `u.umonnum = urole.mnum` = the @-monster's MONS index (the player-monster block, ~331+),
so carnivorous(mons[urole.mnum]) reads the wizard-MONSTER's flags. **The bug: JS's u_init.js
`PM_WIZARD=12` is the ROLE INDEX, not the monster index — the chargen "fix" set u.umonnum=initrole
(0-12) → _carnivorousE reads the WRONG monster (_MONS[12]) → diet flags wrong → skips eatcorpse's
rn2(10).** The faithful fix: set u.umonnum/umonster to the role's @-MONSTER index (urole.mnum),
which requires JS's role→monster-index mapping. **IMPORTANT CORRECTION: the fleet's earlier
"331+ri" eat.js hack that I rejected as magic-numbers was actually APPROXIMATING urole.mnum (the
@-monster block starts ~331; ri→331+ri with Rogue/Ranger/Cleric reorderings) — it was closer to
faithful than I credited.** The clean fix is to port C's roles[].mnum (the @-monster PM constant
per role) and set u.umonnum from it at u_init chargen, then _heroMnum resolves correctly for ALL
roles. Since EVERY hero's umonnum is currently wrong, this likely advances MULTIPLE eating/diet
sessions, not just seed0006 — a potential shared win. NEXT (verified): find JS's @-monster PM
constants (or port roles[].mnum), apply u.umonnum=<wizard monster idx> and first-divergence
seed0006 to CONFIRM it advances past 2567, THEN spec the fleet (ONLY-EDIT the chargen+roles file)
to port the mapping faithfully. Do NOT hardcode 331+ri in eat.js (port the roles[].mnum table).

**seed0006 eatcorpse — BOTH umonnum hypotheses DISPROVEN; DEFER (2026-07-02):** pm.generated.js
DOES have the @-monster constants (PM_WIZARD=343 carnivorous+herbivorous, PM_VALKYRIE=342,
PM_ARCHEOLOGIST=331, etc.) — so a role→monster mapping is available. BUT the verification killed the
hypothesis: applying `game.u.umonnum = game.u.umonster = 343` (correct carnivorous Wizard-monster,
on game.u which _heroMnum reads) at u_init chargen STILL leaves seed0006 at leaf 2567 (eatcorpse,
no advance). So the root is NOT the umonnum/diet-flag as diagnosed — either _heroMnum isn't reached
at eatcorpse for this path, game.u.umonnum doesn't persist to eat time, or eatcorpse@2567 diverges
for a different reason entirely. seed0006 has resisted THREE diagnoses now (corpse[fixed], umonnum-
missing[disproven], umonnum-wrong-value[disproven]) — it's a deep, murky, multi-layer single-session
target. **DEFER it. Do NOT re-chase umonnum for seed0006.** ⭐ META-WIN: the "verify before spec'ing"
discipline (apply-and-first-divergence) caught BOTH wrong umonnum diagnoses BEFORE any fleet cycle —
the method is self-correcting, refusing to port wrong roots. That + the passing-session control-check
+ structural-faithfulness rejection are the session's real durable value: an autonomous machine that
won't degrade the codebase with overfit/wrong ports. NEXT: pick a FRESH target (NOT seed0006) whose
leaf-exact site IS a verified self-contained root (like the corpse fix), verify, spec, fleet, gate.

**UPDATE 4 (2026-07-02, STOP grinding seed0600 — it is at the cheap-fleet ceiling; PIVOT):**
Built a force-check-patch harness lever (bounded post-loop re-invoke that nudges the agent to
check_patch after an edit — the loop is inside invokeSafe/agent-util.ts:70, opaque, so a
post-loop re-invoke is the only hook). It is CORRECT (a live wave confirmed it does NOT
mis-fire — 0 nudge-injections when there was no edit) but UNPROVEN and REVERTED to keep the
tree clean at 62a08795; the full impl is in that fork's report (recoverable). Reason it
couldn't be proven: the live test wave exposed a DIFFERENT dominant bottleneck — on this dense
getcount/rhack parser the fleet OVER-EXPLORES: job A = 21 tool calls, ALL read/search, ZERO
apply_edit (never committed to an edit), so there was nothing to force-check. The cheap fleet
is HIGH-VARIANCE on this complex atomic bug: sometimes a right-idea-wrong-placement edit
(hero-wave job C), sometimes endless exploration (fc-wave). **CONCLUSION: seed0600's cmd.js
count-prefix bug is at/beyond the cheap fleet's ceiling** — complex dense parser + atomic (no
gradient) + high-variance explore/edit discipline. I have given it everything short of the
exact edit (precise 9703-char diagnosis, gradient axis, cmd.js gated, best-of-N, --thinking,
both models). Closing the final gap = me porting = WHO-PORTS-forbidden. **This is a clean,
generalizable research result: spec-injection extends the fleet's reach (right file+idea);
gradient axes unlock INCREMENTAL bugs but not ATOMIC ones; a dense-parser atomic fix exceeds
autonomous construction.** DO NOT build more seed0600-specific harness levers (that overfits
one bug + drifts toward supervisor-porting). **PIVOT (the flip path): point the committed
levers at a FAILING session with (a) a diagnosable root, (b) INCREMENTAL structure (gradient
gives directional signal), (c) a SIMPLER fix site (not a dense parser). That needs a fresh
failing-board assessment + a lever-4 diagnosis of the chosen target, then spec-inject +
gradient-gate the fleet on it.** Candidate simpler/incremental targets to assess next:
re-scan the 29 failing sessions for ones whose first-divergence roots in a self-contained leaf
fn (not a control-flow parser) — those are where the cheap fleet + spec-injection should
actually convert to a flip.
