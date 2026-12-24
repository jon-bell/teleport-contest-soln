---
name: project_decomp_dotakeoff_ocdelay_table_drift
description: "dotakeoff 5-model exhaustion = hand-maintained oc_delay table in js/do_wear.js drifted from C, not a control-flow bug; built wear-delay parity Gate-0; don't re-mint the command-replay packet"
metadata: 
  node_type: memory
  type: project
  originSessionId: d6b1528d-548e-4612-9d3f-6816867a08c0
---

`dotakeoff` (#takeoff 'T') exhausted the whole ladder (deepseek-flash/pro, glm,
sonnet, opus — 7/7 RED, `skip=async_not_replayable`). DECOMPOSED 2026-07-20
(branch decomp/dotakeoff-*, commit 077db6cc, docs/DECOMP-dotakeoff.md).

**Root:** NOT a dotakeoff control-flow bug. First divergence ("EXTRA
hero.multi=-5") is a WRONG `oc_delay` DATA TABLE in js/do_wear.js
(`ARMOR_DELAY_CAT` + `ARMOR_DELAY_CAT_BY_OTYP`). Hand-transcribed delays drifted
from C for cloth/leather pieces: LEATHER_ARMOR(C3/JS0), ROBE(C0/JS5),
CLOAK_OF_DISPLACEMENT(C0/JS1), HAWAIIAN_SHIRT(C0/JS10). armoroff computes
`delay=-oc_delay`; nonzero delay → nomul(-delay) + defer removal to afternmv, so
a wrong delay arms a phantom countdown. **Why 5 models missed it:** "port ONE
function" scope forbids touching a shared data table; the oracle's multi-verdict
misdirects to armoroff/nomul logic. Generalizable lesson: **per-otyp/per-class
data tables hand-copied from C headers DRIFT; build a C-parity gate, don't re-port**
(cf eat.js/spell.js own their own delay tables too — audit candidates).

**Instrument built:** `tools/equiv-test/oc-delay-parity.mjs` — parses oc_delay
straight from nethack-c/include/objects.h ARMOR/CLOAK/HELM/… macro rows, asserts
every JS delay entry matches (monotonic matched/total; `--self-test` anti-fake
canary GREEN-on-correct/RED-on-wrong). Gate-0 registered as subsystem
`wear-delay` in tools/lib/subsystem-instruments.mjs. Live RED(16/23),
corrected→GREEN(23/23), instrument-first-check PASS.

**Leaf packet:** tasks/generated/port-dotakeoff-ocdelay-001.yaml (buildtool-next
lane, gated by wear-delay-parity, transcriber-spec'd). Independent score value
(real 'T' sessions e.g. seed0362 get correct takeoff occupation).

**DON'T:** re-mint the command-replay dotakeoff packet. Its residual RED (Shapes
2-4: uac/botl bracket instability, worn-slot reconstruction gap, afternmv async
deferral) is a `command-replay-oracle.mjs` limitation for deferred multi-turn
commands — an ORACLE-tool follow-on, NOT a porter or harness-unpark/STRUCT_FIELDS
packet. Fix spec in the doc §(d). Related: [[project_async_command_fns_unswept_by_replay_oracle]].
