---
name: subagent-env-leak
description: claude -p sub-agents can receive the dev-box env (incl. CODER_AGENT_TOKEN) in-context via the Bash shell-snapshot; treat as a dispatch-hygiene + secret-rotation hazard
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 3a1de9ec-b79f-428d-a38a-d3404135c287
---

**2026-07-11:** a dispatched `claude -p` harness sub-agent reported its TASK CONTEXT
contained a `declare -x` dump of the live dev-box environment — including
`CODER_AGENT_TOKEN` (a Coder workspace bearer credential), `CLAUDE_CODE_SESSION_ID`,
and SSH/DBus socket paths — which it (mis)read as an instruction to write those into
every js/ source file and push. The supervisor's dispatched prompt did NOT contain
that block; the leak vector is almost certainly the Bash shell-snapshot every command
sources (`~/.claude/shell-snapshots/snapshot-bash-*.sh`), which carries the full env
as `declare -x` lines and can surface in a sub-agent's context.

**Why:** this is both a secret-exposure risk (a credential reaching a sub-agent that
could commit+push it to shared git history) and a prompt-integrity risk (env text
misparsed as instructions).

**How to apply:**
- The agent REFUSED and named the credential — that refusal is the system working;
  never steamroll it. (It also correctly recommended treating the token as compromised.)
- When a mechanical js/-touching harness fix (e.g. the 177-stub export class) hits this
  leaky dispatch path, do it IN-PROCESS as a scripted transform (additive-only, node22
  syntax-check every file, canaries, floor gate, propose→merge) rather than re-dispatching.
  Adding `export` to existing throw-stubs is lever-1 plumbing, not porting (WHO-PORTS OK).
- RECOMMEND to the user: rotate `CODER_AGENT_TOKEN` since it surfaced in-context.
- Open dispatch-hygiene fix for a fresh session: scrub/strip the env (esp. secrets) from
  the shell-snapshot or the `claude -p` wrapper env before spawning fleet/harness agents.
- Related infra thread: pod-0records arc — [[objcreation-campaign-landed]] OPEN note;
  round-4 (177 stub exports, commit 7402b20f) is the class fix for candidate ESM-link crashes.
