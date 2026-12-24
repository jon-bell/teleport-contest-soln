---
name: devbox-reprovision-recovery-2026-07-07
description: "Dev-box re-provision wiped /tmp + system tools; full recovery map — what survived, what to restart, in what order"
metadata: 
  node_type: memory
  type: project
  originSessionId: 3a1de9ec-b79f-428d-a38a-d3404135c287
---

**2026-07-07 ~17:48 UTC: the dev box was re-provisioned** (catastrophic failure).
Recovery completed same day by the Fable supervisor. What it means and how to recover
again:

**Survived (never panic about these):**
- The repo `/home/researcher/teleport-contest` incl. `.secrets/credentials.env` +
  `.secrets/kubeconfig` (repo-local, NOT `~/.secrets` — that's gone) and repo-local
  node22 (`node22/` symlink → `node-v22.18.0-linux-x64/`).
- The k8s cluster + in-cluster fleet (namespace `nethack`) — it runs autonomously and
  kept producing proposals throughout the outage. Redis (`redis-0`, reached via
  `kubectl exec -n nethack redis-0 -- redis-cli`) kept all 263k keys.
- All git branches (decomp/*, ws/*) — decomposer worktrees in /tmp died but branch
  refs live in the main repo. `git worktree prune` clears the stale registrations.
- Session transcripts + this memory under `/coder/shared/.claude/` (`~/.claude` is a
  symlink there).

**Lost every re-provision (the restore list):**
- `kubectl` → `curl -sfLo ~/.local/bin/kubectl https://dl.k8s.io/release/v1.31.0/bin/linux/amd64/kubectl && chmod +x ...`
- `~/.config/teleport/secrets.env` → regenerate: `REDIS_URL` from
  `kubectl -n nethack get secret fleet-secrets -o jsonpath='{.data.REDIS_URL}' | base64 -d`
  (fleet-secrets also holds DEEPSEEK_API_KEY, OPENROUTER_API_KEY).
- Everything in `/tmp`: loop logs, lane worktrees, `/tmp/meta-ws/DECOMP-QUEUE.md`
  (regenerate from `git branch --list 'decomp/*'` + `git merge-base --is-ancestor`
  merged/pending classification).
- The four background loops (see below).
- **System dev libs — notably Lua 5.4.6** (`/usr/include/lua5.4/lua.h` +
  `/usr/local/lib/liblua5.4.a`). Without them EVERY recorder build fails at
  `hack.h → nhlua.h → <lua5.4/lua.h> No such file` (all nethack TUs include
  hack.h), so no recorder/coordseq binary can compile. Restore: `bash
  scripts/setup-build-env.sh` (downloads lua-5.4.6 from lua.org, `sudo make
  install` to /usr/local, copies headers to /usr/include/lua5.4/). **sudo is
  passwordless here** but /usr/include etc. are NOT directly writable, so the
  script's sudo steps are required. apt has NO liblua5.4-dev package. The
  script's Step 3b (epitaph data file) may fail — `build-data-files.py` doesn't
  emit epitaph; copy it from a surviving checkout's `nethack-c/dat/epitaph`
  (gitignored generated artifact). Prebuilt recorder binaries under
  `harness/build/` survive the wipe but can't be RELINKED without lua.

**The supervisor loop stack (v2, the "Fable orchestrates claude -p" design) — restart order:**
1. `git pull --ff-only` first (CI bot pushes inventory ratchets).
2. `nohup setsid bash tools/fleet/integrate-batch-loop.sh >/tmp/integrate-batch-loop.log 2>&1 &` — deterministic batch integrator, pushes to main.
3. `nohup setsid bash tools/fleet/porter-feed-loop.sh >/tmp/porter-feed-loop.log 2>&1 &` — feeds in-cluster porters.
4. `nohup setsid bash tools/fleet/claude-lane.sh >/tmp/claude-lane.log 2>&1 &` — 3x-fail escalation → local Sonnet/Opus `claude -p` porters (WS5, user-approved 2026-07-06).
5. `nohup setsid bash tools/fleet/decomposer-lane.sh >/tmp/decomposer-lane.log 2>&1 &` — exhausted-packet → Opus instrument-first decomposition (WS12).
All are Redis-idempotent (fleet:claude-lane:*, fleet:decomposer:*) — safe to relaunch blind.
6. The **WS-I integration lead** is NOT a script — it's a supervisor-dispatched Opus
   `claude -p` run that gates+merges `decomp/*` branches from DECOMP-QUEUE.md
   (gate: paths docs/tasks/tools only, valid YAML/JSON/mjs, ledger additive superset;
   precedent commits 9aa30471/8f381755). Serialize; branches conflict on
   tasks/generated/harness-infra-gaps.json.

**Gotchas:** loops expect `$PWD/.secrets/` + repo-local node22 and set their own PATH —
they work on a bare box once kubectl exists in ~/.local/bin. `claude` CLI auth survives
in /coder/shared. Kubeconfig is a namespace-scoped serviceaccount (can't list nodes —
normal). New box is 200 cores / 864 GB.

Related: [[fleet-models-deepseek-glm-only]], [[redis-single-source-of-truth]].
