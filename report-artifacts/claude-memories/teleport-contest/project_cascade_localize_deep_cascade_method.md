---
name: project_cascade_localize_deep_cascade_method
description: The deep-cascade root-finding method + the cascade-localize tool's MISATTRIBUTION trap. A per-turn-STATE hero-diff conflates an upstream RNG-free occupation-desync with the moveloop interleave; leaf-exact first-divergence is authoritative.
metadata:
  node_type: memory
  type: project
  originSessionId: d750d7d1-4423-4860-8e2b-cb41750b656b
---

**Context (2026-06-24):** built `tools/cascade-localize.mjs` to deterministically localize
the "hero-position-cascade" failing class (the deepest-looking class) — a per-turn STATE
diff (C settled hero via corpus `^distfleeck`/`^mapstate` markers vs JS `FF_FAITHFUL`
hero trace) that finds the first turn where the movemon-boundary hero diverges. It is
Gate-0-clean on PASS canary seed8000 and discriminates drift patterns, BUT:

**THE MISATTRIBUTION TRAP (load-bearing, generalizable):** on its first real test (seed0116)
the tool pinned the root to `js/allmain.js` `faithful_moveloop_turn` ("interleave-hero-lag":
hero read before run-loop domove). **That was WRONG.** Leaf-exact first-divergence (Cardinal
Rule 3) showed C/JS RNG match through leaf 5641; the real root is one file upstream in
`js/do_wear.js`: `accessory_or_armor_on` OMITS the `canwearobj()` already-worn check
(do_wear.c:2058), so a redundant `W`+`b` that C rejects ("You are already wearing that!",
0 turns) SUCCEEDS in JS → an extra don `nomul(-1)` occupation (+1 turn) → the whole turn
stream shifts by one → the hero lags 1 square at the next pet movemon → the dog_goal rn2
divergence + everything downstream is CASCADE. PROVEN: adding the reject made seed0116's
turn-3 divergence vanish (turns 2-8 match) and advanced first-divergence turn 3 → turn 9.
**The moveloop interleave is FAITHFUL** (domove#1 in rhack, then faithful_moveloop_turn
movemon sees the advanced hero — matches C).

**GENERALIZABLE LESSON:** a constant hero-position lag has (at least) two causes with an
IDENTICAL signature — (a) a genuine movemon/domove ORDERING bug (the moveloop), and (b) an
upstream RNG-FREE STATE desync (an extra/missing occupation turn from a missing
guard/check). A per-turn-STATE tool cannot tell them apart and will mis-pin to the moveloop.
**Leaf-exact RNG first-divergence (`tools/first-divergence.mjs`, Cardinal Rule 2+3) is
AUTHORITATIVE; the per-turn-state diff is a flawed shortcut.** The reliable deep-cascade
METHOD is what the porter agent did: leaf-exact first-divergence → trace the upstream cause
(an `nomul`/occupation/turn-count desync BEFORE the lagging movemon) → the real root. The
porter's Cardinal-Rule-3 discipline (don't ship a structurally-dirty fix to satisfy a
mis-pinned instrument gate) is exactly what caught this. cascade-localize needs a fix:
cross-check the leaf-exact first-divergence call site (an upstream occupation `nomul`) before
attributing to the moveloop. See [[feedback_structural_faithfulness_gate]] (the inverse: a
tool whose gate rewards the wrong fix), [[feedback_research_goal_generalizable_no_oracle]].

**Corollary:** the `first-divergence.mjs` rootClass `hero-position-cascade` OVER-counts deep
cascades — some are SHALLOW upstream roots (a missing wear/occupation check) wearing a
cascade signature. So the floor's "deep" fraction is smaller than the scan implies.

**rootClass scan, 30 failing sessions (2026-06-24, reference):** 11 parse-fail (seed0361-0372
quest cluster, sp_lev-blocked — see [[project_splev_loader_blocker_2026_06_09]]), 5
same-fn-wrong-arg (shallow/porter-convertible), 5 hero-position-cascade (some really shallow,
per above), 4 unknown, 2 wrong-cnt, 2 unported-feature, 1 none (seed2600 RNG-complete =
screen-only, closest to passing). Real near-term headroom is larger than "it's all deep
cascades": the floor was STARVED (the porter never fed the shallow roots), not walled.
