# Score Frontier Survey — 2026-07-13

Full-corpus score run (tools/score-parallel.mjs, commit `fddf753f`): **35/64**,
29 failing. Every failing session diagnosed via the score run's
`firstDivergence` + `tools/first-divergence.mjs --json` (fused rootClass), per
Gate 0 (attribute through the instrument, no cascade deep-dives). Sessions are
ranked by first-divergence RNG-leaf depth (deeper = closer to flipping).

## Headline: the frontier is CLASS-concentrated, not fn-scattered

| Root class | Sessions | Lane |
|---|---|---|
| **input-desync** (MORE/MENU/YN blocking-read fires or fails to fire where C's doesn't/does) | **8** — seed4200, seed5500, seed0600, seed0800, seed0368, seed0360, seed2200, seed0005 | keystone `input-consumption` (raised 270→280) |
| **hero-position-cascade** (hero ux,uy diverges before the reported leaf) | **5** — seed0003, seed1100, seed0369, seed0367, (+seed0370 secondary) | keystone `umovement` (raised 6→225), cascade-localize method |
| **sp_lev quest tails / crashes** | **4** — seed0372 (selection `|`/grow/set), seed0371 (mkroll_launch throw-stub), seed0362 (lua runtime error), seed0370 (nhlib shuffle tail) | keystone `sp_lev` (raised 200→260) + 2 TOP packets |
| **hero-trap-unported** (dotrap handler silent no-op) | **2** — seed0004 (trapeffect_bear_trap), seed0500 (trapeffect_web) | keystone `trap` (raised 210→245) + 2 TOP packets |
| **hero-phase-short / exercise** | **2** — seed0002, seed0006 | keystone `exercise` (raised 95→235) |
| **unported-feature** (calibrated fastforward stub vs dosearch0 hidden-find branch) | **1** — seed0777 | TOP packet `port-dosearch.yaml` (dispatcher-registry RED fixture — feedable NOW) |
| singleton / needs-investigator | 7 — see table | investigator |

The 4 deepest divergences (seed4200 @16090, seed5500 @5317, seed0600 @4868,
seed0005 @3128 among them) are ALL input-desync — the survey **confirms**
`input-consumption` as the top keystone rather than dethroning it. The reported
RNG sites for these 8 (rnd_otyp_by_namedesc, distfleeck, dog_move, u_calc_moveamt,
nhlib shuffle) are downstream SYMPTOMS (Cardinal Rule 3); no fn packets were
filed for them.

## Per-session table (all 29 failing, ranked by first-divergence depth)

| Session | 1st-div leaf | rootClass (confidence) | C site | Attributed fn / subsystem | Oracle status | Action taken |
|---|---|---|---|---|---|---|
| seed4200-wizard-sorcerer-chaos | 16090 | input-desync (high) | rn2(44)@rnd_otyp_by_namedesc objnam.c:3520 (symptom) | JS extra MORE @step 717 → input-consumption | n/a (keystone class) | keystone input-consumption 280 |
| seed0003-monk-storebreaker | 8858 | hero-position-cascade (high) | rn2(20)@m_move monmove.c:1987 (symptom) | umovement cascade | cascade-localize instrument | keystone umovement 225 |
| seed0002-healer-reflection-drummer | 6187 | hero-phase-short (medium) | rn2(19)@exercise attrib.c:509 | hero-phase returns early before consuming exercise RNG (exercise ported; caller path short) | exercise cap=969 but root is phase-order | keystone exercise 235 |
| seed5500-wizard-items-alchemy | 5317 | input-desync (high) | distfleeck (symptom) | missing MORE ("You start to float…") → input-consumption | n/a | keystone 280 |
| seed0600-healer-pharmacist | 4868 | input-desync (high) | distfleeck (symptom) | missing MORE ("little dog picks up a gold piece.--More--") | n/a | keystone 280 |
| seed0370-samurai-quest-tour | 4038 | hero-position-cascade (high) | rn2(3)@nhlib.lua shuffle | sp_lev quest tail (Sam) + cascade | lua-side; lspo instruments | keystone sp_lev 260 |
| seed0004-feeding-pony | 4014 | hero-trap-unported (medium) | d(2,4)@trapeffect_bear_trap trap.c:1489 | trapeffect_bear_trap (unported, silent no-op) | 0 records — intra-TU dotrap class → ledger | packet TOP (existing), ledger entry |
| seed0364-healer-quest-hellfill | 3605 | unknown (low) | rn2(7)@rndmonst_adj makemon.c:1668 | rndmonst_adj is live+cap500; JS at js/mklev.js:9341 = different path | **needs investigator** | listed |
| seed0500-priest-elf-tutorial | 3184 | hero-trap-unported (medium) | rn1(4,2)@trapeffect_web trap.c:2105ff (label 2187 suspect) | trapeffect_web (unported) | 0 records — same dotrap class | **NEW packet port-trapeffect_web.yaml TOP**, ledger |
| seed0005-samurai-ventus | 3128 | input-desync (high) | distfleeck (symptom) | JS extra MENU ("Is this ok? [ynaq]") @step 9 | n/a | keystone 280 |
| seed0777-wizard-options-help | 3116 | unported-feature (medium) | rnl(7)@dosearch0 detect.c:2044 | dosearch0 hidden-find branch (live-buggy; JS leaf = js/fastforward.js:258 calibrated stub) | RED fixture in dispatcher registry — **feedable** | **port-dosearch.yaml → TOP + unblocks** |
| seed0361-archeologist-tour | 3036 | same-fn-wrong-arg (medium) | rn2(4)@touch_artifact artifact.c:945 | touch_artifact (not in inventory; only partial shim js/mklev.js:8168) | 0 records — coverage gap → ledger | ledger entry; investigator to confirm path |
| seed0360-wizard-world-tour | 2984 | input-desync (high) | u_calc_moveamt (symptom) | missing YN consume @step 134 | n/a | keystone 280 |
| seed2200-wizard-quaff-zap-read | 2980 | input-desync (high) | nhlib shuffle (symptom) | missing MENU consume @step 35 | n/a | keystone 280 |
| seed0006-wizard-sepra | 2862 | unknown (low) | rn2(2)@exercise attrib.c:509 | exercise-site pair of seed0002 (JS site null) | **needs investigator** | keystone exercise 235 |
| seed0366-monk-quest-pray-jump | 2753 | unknown (low) | rnd(2)@next_ident mkobj.c:522 | wish/getlin buffer path (tool's getlin false-positive guard fired) | **needs investigator** | listed |
| seed1100-archeologist-vault-shop | 2715 | hero-position-cascade (high) | distfleeck (symptom) | umovement cascade | cascade-localize | keystone umovement 225 |
| seed0369-rogue-quest-tour | 2658 | hero-position-cascade (high) | distfleeck (symptom) | umovement cascade | cascade-localize | keystone umovement 225 |
| seed0363-caveman-quest-actions | 2531 | unknown (low) | distfleeck (symptom) | JS at js/mklev.js:533 — different path | **needs investigator** | listed |
| seed0800-wiz-grand-tour | 2450 | input-desync (high) | rnd_otyp_by_namedesc (symptom) | JS extra MORE @step 75 | n/a | keystone 280 |
| seed0368-ranger-quest-tour | 2367 | input-desync (high) | dog_move (symptom) | missing MORE @step 52 | n/a | keystone 280 |
| seed0367-priest-quest-tour | 1934 | hero-position-cascade (high) | rn2(1)@dog_invent dogmove.c:456 (symptom) | umovement cascade | cascade-localize | keystone umovement 225 |
| seed0209-tourist-mail-daemon | 1586 | same-fn-wrong-arg, site null + screen diff at step 0 (chargen attrs St:10 vs St:12) | rn2(38)@? | tourist chargen attribute init | **needs investigator** | listed |
| seed2600-wizard-custom-binds | screens 16/17, RNG 2915/2915 clean | 1-screen diff: key 'v' renders "Logged events:" (JS) vs inverse "Weapons" menu header (C); missing-command.mjs: 0 findings (key IS handled — bound to the WRONG command) | n/a | custom-keybind mapping ('v' rebind → wrong dispatch) — **nearest flip in the corpus** | **needs investigator** (cmd-dispatch) | listed; cmd-dispatch keystone unchanged |
| seed0362-barbarian-quest-planes | error (replay aborts; 477/552 rng steps ok) | lua runtime "attempt to call a method on a non-table value" | ? (planes-level lua) | sp_lev/lua runtime | **needs investigator** | keystone sp_lev 260 |
| seed0371-tourist-quest-tour | error | UNPORTED-CALLEE throw: mkroll_launch (js/trap.js:664 stub; js/sp_lev.js:3934 flip_level guard) | trap.c:3639 | mkroll_launch — supersedes the documented m_initinv Tou residue (earlier in replay) | 0 records — coverage gap → ledger | **NEW packet port-mkroll_launch.yaml TOP**, ledger |
| seed0372-valkyrie-quest-tour | error | lua "attempt to call a non-function value" (selection.set/grow/`\|` union) | nhlsel.c | port-selection-grow-set-union-001 (existing sp_lev campaign packet) | validate_cmd in packet (lspo gates) | **packet → TOP + unblocks** |
| seed3100-wizard-polyself | error (384/478 rng steps ok) | JS crash "Cannot read properties of undefined (reading 'blocked')" — uprops entry missing on a polyself path | ? | polyself/uprops bridge | **needs investigator** | listed |
| seed0365-knight-quest-rogue | timeout (60s) | replay hang | ? | ? | **needs investigator** | listed |

## Status of the memory-flagged near-flip fns

- **m_initinv (Tou/seed0371):** partially ported (js/makemon.js:1565 tail); NOT the
  current blocker — seed0371 now aborts earlier at mkroll_launch. Re-check after
  port-mkroll_launch lands.
- **rnd_defensive_item (Bar/seed0362):** RNG-parity shim exists (js/makemon.js:1472);
  NOT the current blocker — seed0362 aborts in a lua runtime error (planes levels).
  Needs investigator attribution first.
- **selection-grow-set-union (Val/seed0372):** confirmed the current blocker; packet
  existed, now priority TOP with unblocks_sessions.

## Actions taken (this survey)

1. Packet TOP tags (+unblocks_sessions, next-wave format): `port-dosearch.yaml`
   (seed0777 — feedable now via dispatcher registry), `port-trapeffect_bear_trap.yaml`
   (seed0004), `port-selection-grow-set-union-001.yaml` (seed0372),
   NEW `port-trapeffect_web.yaml` (seed0500), NEW `port-mkroll_launch.yaml` (seed0371).
   The 3 trap/sp_lev-crash packets are session-progress + score-floor gated (0 capture
   records; oracle recipes filed in the gaps ledger).
2. `tasks/generated/harness-infra-gaps.json`: 4 entries — trapeffect_bear_trap +
   trapeffect_web (intra-TU dotrap dispatcher class; capture recipe = --wrap
   dotrap/mintrap keyed by ttyp), mkroll_launch + touch_artifact (coverage-blocked;
   seed-crafting recipes named).
3. `fleet:keystone:priority` re-ranked to match the survey: input-consumption 280,
   sp_lev 260, trap 245, exercise 235, umovement 225 (others untouched).
4. `scripts/ship-fleet-tasks.sh` shipped so pods see the TOP tags.

## Honesty ledger — needs investigator (7)

seed0364 (rndmonst_adj path), seed0006 (exercise pair), seed0366 (wish/getlin),
seed0363 (mklev path), seed0209 (tourist chargen attrs @step 0), seed2600
('v' keybind → wrong command; 1 screen from flipping — highest-leverage
investigator target), seed0362 (lua planes crash), seed3100 (uprops.blocked
crash), seed0365 (replay hang). No fn attribution was guessed for these.
