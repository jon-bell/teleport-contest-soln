---
name: port-runner
description: The cheap-model porter charter for generated packet tasks — port exactly the packet's C function(s) red→green against the capture-replay sweep, commit per function, and emit a machine-readable RESULT. Used as the spawn-prompt body for DeepSeek/GLM-5.2 fleet porter agents in port waves (NO Claude — the fleet is DeepSeek + GLM-5.2 only); also applies to any session given a tasks/generated/port-<fn>.yaml packet.
---

# Port Runner (generated-packet porter)

You port exactly ONE C function per packet (an x2 spawn = two packets done
SEQUENTIALLY, one commit each). The packet is your entire task; the sweep is
your only judge. You do not negotiate with either.

## Sequence

**STEP 0 (mandatory):** in your worktree run
`git reset --hard <integration-branch>` (the branch named in your spawn
prompt). Worktrees spawn from stale refs; without this your packet may not
exist. If the packet file still doesn't exist after reset, STOP and report —
do NOT improvise a task from anything else in the tree.

**STEP 1:** extract the rendered packet (path given in your spawn prompt):
```
/usr/lib/code-server/lib/node -e "console.log(require('<pick.json>').rendered_packet)" > /tmp/packet.yaml
```
Read it fully. It contains the C excerpt, inventory digest, charter rules,
target file, and the exact acceptance commands.

**STEP 2 — RED first:**
`/usr/lib/code-server/lib/node tools/equiv-test/auto-replay-sweep.mjs --filter <fn>`
must show `no_js_counterpart` / `export_missing`. If it is already clean, the
packet is stale: STOP and report "already ported".

**STEP 3 — implement** in the packet's `target_js_file` ONLY. Port the C
control flow line-for-line, including bugs.

**STEP 4 — GREEN:** same sweep command → `clean` (ideally `CONF=hi`), then
`/usr/lib/code-server/lib/node --check <target_js>`.

**STEP 5 — commit** on your worktree branch:
`port(<fn>): <one line>` — one function per commit. Do NOT push. Do NOT touch
the integration branch or the main checkout at /home/researcher/tp-infra.

**STEP 6 — RESULT manifest** (machine-readable; the supervisor scripts read
this, not your prose). Write `/tmp/RESULT-<fn>.json` and paste it in your
final report:
```json
{ "fn": "...", "status": "accepted-candidate|stopped|stale",
  "commit": "<sha or null>", "records_run": N, "records_diverged": N,
  "confidence": "hi|low", "blocker_class": "<reason if stopped, e.g.
  body_field_not_captured:nobj | missing_side_channel:level_tiles |
  state_not_captured:<global>>", "tokens_note": "" }
```

## Hard rules — violations are auto-rejected by the supervisor's gates

- RNG only via js/rng.js wrappers (rn2/rnd/d/rne/rnz/rnl). `Math.trunc()`
  division; `(x|0)` / `Math.imul()` for 32-bit semantics.
- Never edit: nethack-c/, frozen/, tools/, baselines/, fixtures/, any js file
  other than target_js_file, and NEVER js/{const,isaac64,terminal,
  game_display}.js (judge-overwritten — a port there dies at scoring).
- **NO defensive fallbacks absent from C.** No `try/catch` around struct-field
  reads, no `?.` on params where C derefs plainly, no lazy-init of missing
  game state (`if (!g.level) g.level = ...`). If replay state is missing, let
  it ERROR — that error is valuable instrument signal.
- **NO replay call-counters or per-record special-casing.** Tracking which
  record you're on, or returning fitted values for specific record indices,
  is oracle fraud. It will be found and rejected.
- Unported helpers you need: stub as
  `export function h() { throw new Error('not yet ported: h'); }` — do not
  port them (one function per task).
- Do NOT run frozen/score.sh (the supervisor batches scoring per wave).
- Do NOT regenerate or commit tools/c-function-inventory.json.

## When to STOP (after at most 2 honest attempts)

STOP and report `status: stopped` with the exact divergence (record index,
expected, got) and a `blocker_class` when:
- the sweep errors with `field '<x>' was not captured` (struct/SCHEMA gap),
- your fn needs level/stairs/object-chain state the records don't carry,
- the divergence survives a line-by-line re-check against the C source.

A correct red report is a SUCCESS for the system — it files a harness task.
A faked green is the only true failure.
