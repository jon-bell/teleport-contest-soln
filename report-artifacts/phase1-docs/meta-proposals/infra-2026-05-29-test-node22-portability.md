# Infra finding — 2026-05-29 — test suites hardcode an absent vendored node22

```yaml
proposal_id: infra-2026-05-29-test-node22-portability
cadence: meta-infra-loop
pattern: >
  A sweep of all 63 tools/*.test.mjs surfaced that many test files spawn the
  CLI-under-test with a HARDCODED vendored interpreter path,
  `join(ROOT, "node22", "bin", "node")`. That path does not exist in this
  environment (node22/ is neither present nor tracked nor gitignored). spawnSync
  to a missing binary returns status=null, so every exit-code assertion fails
  silently — the tests fail for an environment reason, not a real defect, and
  obscure any genuine regression they were meant to catch.
evidence:
  - node22/bin/node absent: `ls node22/bin/node` → ENOENT; `git ls-files node22`
    empty; not gitignored.
  - spawnSync('/abs/node22/bin/node', …) → { status: null, error: ENOENT }.
  - depth-of-divergence-baseline-from-ref.test.mjs: 4/4 failing with null exit
    codes (the --baseline-from-ref RT-014 anti-tampering feature IS implemented;
    only the test's spawn was broken).
  - 9 test files used the bare hardcoded form; the 2 reviewer/integration-tests
    already had an existsSync→process.execPath fallback (the right pattern).
change:
  files:
    - tools/depth-of-divergence-baseline-from-ref.test.mjs
    - tools/stub-finder/scan.test.mjs
    - tools/reviewer/anti-scaffold-baseline-bundling.test.mjs
    - tools/reviewer/scramble-validator.test.mjs
    - tools/cref-extract/extract.test.mjs
    - tools/screen-finder/scan.test.mjs
    - tools/pass-distance/scan.test.mjs
    - tools/step-explorer/scan.test.mjs
    - tools/cascade-root/scan.test.mjs
  what: >
    Replace `const NODE = join(ROOT, "node22", "bin", "node")` with
    `const NODE = process.execPath` — spawn child CLIs under the SAME interpreter
    running the test. process.execPath is node22 when the suite is invoked via
    node22/bin/node (as CI does) and the system node otherwise, so it needs no
    filesystem probe and is correct everywhere.
verification:
  - 7 of 9 now fully GREEN (depth-of-divergence-baseline-from-ref 4/4,
    anti-scaffold-baseline-bundling 7/7, scramble-validator 5/5, cref-extract 4/4,
    screen-finder 6/6, pass-distance 8/8, step-explorer 5/5).
  - all 9 syntax-check; no unused vars introduced (ROOT/PROJECT_ROOT still used
    for CLI paths / cwd).
residuals_NOT_fixed_here (separate, pre-existing, unrelated to node22):
  - tools/stub-finder/scan.test.mjs — 2 residual fails: RNG-table classification
    expectations for dog_goal/next_ident (domain/port-state, not spawning).
  - tools/cascade-root/scan.test.mjs — 4 residual fails: tests assert "'w'
    (wield) must be unhandled (W2-B finding)", but commit eb9723c
    `port(wield)` since handled it. The expectations are STALE relative to the
    port's progress — a real but separate test-debt item (do not weaken to green;
    update to reflect that 'w' is now handled, in a follow-up that the porter/
    triage owners can confirm).
rollout: direct   # test-only change; touches no port/frozen code
```
