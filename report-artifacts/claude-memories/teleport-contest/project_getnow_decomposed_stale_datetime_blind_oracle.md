---
name: project_getnow_decomposed_stale_datetime_blind_oracle
description: "getnow DECOMPOSED — 5-model exhaustion was a STALE-FIXTURE datetime blind oracle, not a port; plain recapture + rescoped port"
metadata: 
  node_type: memory
  type: project
  originSessionId: 2ecc6258-6d86-496e-929a-1894ea98555e
---

getnow (calendar.c:31) exhausted 5 porter models (deepseek-v4-pro/glm/sonnet/opus, 20/20 diverged). Root = **capture-side BLIND ORACLE**: getnow.jsonl is a STALE pre-schema1 fixture — 0/20 records carry the top-level `datetime` side-channel (harness/capture.c:4445, added 2026-07-14). getnow's return is a PURE fn of NETHACK_FIXED_DATETIME (contest fixes `20000110090000` → constant `947494800` == `Date.UTC(2000,0,10,9,0,0)/1000`). At replay, seedDatetimeFromCapture (replay-core.mjs:475) gets nothing → `game.env.NETHACK_FIXED_DATETIME` null → faithful port falls to wall-clock branch → all diverge. The 07-15 opus candidate was CORRECT but starved.

**Why:** prior ledger note said "wall-clock non-deterministic" (imprecise → implied unfixable → porters kept getting re-dispatched). Actually deterministic + trivially fixable by PLAIN RECAPTURE (channel already deployed; fixture just stale).

**How to apply:** lever = whenever a no-RNG no-arg calendar/env-reading fn plateaus at K/K diverged, run `node tools/equiv-test/datetime-channel-check.mjs --fn <fn>` FIRST — RED (exit1) = datetime-blind stale fixture ⇒ recapture, not re-attempt. Spec-injection: port MUST use `Date.UTC(...)`, NOT local `new Date(...)` (recorder TZ=UTC; opus candidate's latent bug). time_from_yyyymmddhhmmss.jsonl is 0-byte ⇒ co-port it inside getnow's packet (no-capture-callee pattern). Packets: harness-getnow-datetime-recapture-001 (harness-unpark) → port-getnow-datetime-rescoped-001 (porter, gated). Doc: docs/DECOMP-getnow.md. Sibling of [[project_null_front_loaded_corpus_blind_oracle]] and the datetime-capture-gap class; same "same diverge count across model ladder ⇒ check oracle first" tell.
