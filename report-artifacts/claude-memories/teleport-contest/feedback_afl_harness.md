---
name: AFL Harness - Deferred Fork Mode Required
description: AFL persistent mode causes hangs; must use deferred-fork + single-run-per-child
type: feedback
originSessionId: 2df136e7-323e-4177-9f62-865c33b4a33f
---
Do NOT use `__AFL_LOOP()` persistent mode for nethack-afl. Use deferred-fork + single run per child.

**Why:** AFL++ 4.09c closes fork-server fds in children when the fork server is started by the constructor (`__afl_auto_second`). When the child later calls `__AFL_LOOP()` for the second iteration, it tries to communicate with AFL via the now-closed fds and blocks forever → 5-second timeout for every seed.

**How to apply:** The afl-harness.c main() structure must be:
1. `afl_one_time_init()` — expensive one-time setup (runs in fork-server parent)
2. `__AFL_INIT()` — start deferred fork server (parent stays here, children continue)
3. Read single input from `argv[1]` (AFL `@@` mode)
4. Parse IR, run game once
5. `return 0` — child exits, AFL records coverage, forks new child for next input

The `__AFL_HAVE_MANUAL_CONTROL` guard is needed since `__AFL_INIT()` is only available when building with afl-cc.

AFL must be invoked with `@@` (not stdin): `afl-fuzz ... -- ./nethack-afl @@`
