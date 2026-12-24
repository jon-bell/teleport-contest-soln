---
name: feedback_porter_backend_quota
description: "Don't run the orchestrator with PORTER_BACKEND=claude-code from inside a Claude Code session — the spawned `claude` subprocesses share the parent session's quota and all skip on claude_code_quota_or_rate_limit."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 01f8ee2a-5c7f-420b-b270-86f600465fd8
---

2026-05-29 real `--once` cycle: `ORCH_CROSS_ROLE_BANDIT=1 PORTER_BACKEND=claude-code
node tools/orchestrator/index.js --once`. The bandit allocated and spawned 6 agents
correctly (distfleeck→porter/mid, obj_resists+dog_move→investigator/low, mkclass_aligned/
somex/getrumor→porter), each in its own worktree. **All 6 returned status=skipped,
summary "claude_code_quota_or_rate_limit"** — the local `claude` CLI backend shares the
parent Claude Code session's auth/quota, so nested concurrent `claude` subprocesses get
rate-limited and produce no validate.json.

**Why:** the orchestration machinery is fine; the backend choice was wrong for an
in-session launch.

**How to apply:**
- `--once` = ONE scheduling pass that fills up to MAX_AGENTS (6), not one agent.
- For real fleet work, use a separate-auth backend (`hermes` w/ HERMES_PROVIDER/MODEL, or
  `cursor-sdk` w/ CURSOR_API_KEY) so porters don't compete with the parent session.
- The system degrades safely on skipped: discard worktree (no commit), attempts+1,
  bandit reward r=0. BUT r=0 from a quota-skip is **infra-caused garbage signal** — reset
  the affected arms to Beta(1,1) and delete the bumped `attempts:*` counters afterward, or
  the bandit/burial-cap learns from a non-trial. See [[project_auto_allocation_bandit]],
  [[feedback_redis_single_source_of_truth]].
- Safety confirmed: commit-protocol only commits/merges to LOCAL main (no `git push`);
  on skipped nothing merged, HEAD unchanged.
