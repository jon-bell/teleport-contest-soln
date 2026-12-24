---
name: project_bugboard_state
description: "MAIN = 17/64 (merged 6fd0560, 2026-06-01 multi-day autonomous grind, PASS#13-17). Depth→PASS converter worked: render/message/tty completion on RNG-complete sessions. PASSES added: seed0001 (pet-AI keystone+darkroom+St:18/01), seed0011 (m_move MON_AT+pet-miss-msg), seed0070 (dog_eat+inventory+make_corpse+monster_nearby), seed1800 (getrumor+throwit-landing+can_carry/weights+getobj-$), seed1050 (find_targ LOS+objnam/xname+interactive-inventory-menu). Each PASS chases a session through a STACK of general subsystem layers; each fix deepens ~28-30 sessions broadly. Grind pattern: crack RNG root → render-complete → PASS. Closest remaining: seed0900 (96.1%). New Gate-0 instruments: cmd-dispatch, obj-creation-order, rumor-retrieval. See [[project_umovement_keystone]] for the faithful-moveloop foundation. Body below is the stale pre-breakthrough 9-10/64 snapshot."
metadata: 
  node_type: memory
  type: project
  originSessionId: 01f8ee2a-5c7f-420b-b270-86f600465fd8
---

Ground truth 2026-05-30 (orchestrator session, in-session sub-agent dispatch).

- **Contest score: 9/64 PASS** — origin/main `da22256`; local main `b7572a7` is 4 commits ahead, **NOT pushed**. PASS set: seed0012, 0077, 0100, 0101, 0102, 0105, 0501, 1300, 8000.
- **4 committed this session** (each: depth `--strict --baseline-from-ref main` exit 0 AND full P+S 9/64 preserved, independently re-gated by orchestrator):
  - `a351307 corpse_chance` — restored `((geno&G_FREQ)<2)` term in rn2 arg (dogmove.js+uhitm.js). seed1337 RNG +9 → fully matched.
  - `7a75aeb mfndpos ROWNO_MV 24→21` — latent correctness (phantom bottom-edge squares); 0 sessions move now.
  - `20c2a8e display corpse color` — corpse glyph uses mon_color(corpsenm) not oc_color (display.ts+js). C display.c:3054.
  - `b7572a7 '@' dotogglepickup` — autopickup toggle command (cmd.ts+js).
- **No PASS flip this session** (still 9). The closest session is now a long tail:

**seed1337-wiz-command-exercise = RNG-COMPLETE (2398/2398), closest to PASS #10** but blocked behind a CHAIN of ~15 unimplemented commands pressed in sequence: `;`(farlook) `?`(help) `\`(discoveries) `v`(version) `I`(inv) `D`(multidrop) `C`(call) `^O` `^P` `^R` `^T` `^X`(attrs) `^D` `<`(upstairs) `S`(save). PASS only after ALL → low per-round EV. Recorded in Redis `orchestrator:next-target`.

**Remaining failure taxonomy (55):**
1. **mfndpos count-parity coupled EPIC** — the keystone behind ~14+ per-turn sessions (m_move rn2(4*(cnt-j)), monmove.c:1987). Diagnosed: needs monster-occupancy + swimmer/flier flags + trap-reject + onscary/monlineu/garlic/sanctuary, in that order, single Opus owner, strict re-gate per sub-port. cnt diverges BOTH directions → not one off-by-one. See [[project_perturn_stub_root]], [[project_movemon_unblock]].
2. **Miscalls** (~18, diff-fn first-divergence) — need investigators; mostly route to the per-turn core or unported features (fortune-cookie eat→getrumor, Ctrl+V descent→[[goto_level epic]]).
3. **Early level-gen** (somex room-dim) — risky, low EV.
4. **next_ident cluster** — SATURATED/contested (space-handler theory falsified by depth gate). See [[feedback_ps_pass_gate_not_depth_gate]].

**Method that worked:** systematically rank failing sessions by `seq/total` (closest-to-pass) and split first-divergences into same-fn-wrong-arg (GENUINE, clean — like corpse_chance) vs diff-fn (miscall). The clean same-fn-wrong-arg wins are now largely harvested. Always gate BOTH depth --strict AND full P+S.
