# Infra finding — 2026-05-29 — inventory-refresh never installs the generator's sub-package

```yaml
proposal_id: infra-2026-05-29-inventory-refresh-subdeps
cadence: meta-infra-loop
pattern: >
  tools/c-function-inventory.json (the ported/unported C-function inventory the
  bug board and port-prioritisation lean on) has been frozen since 2026-05-20
  despite many main pushes. Root cause: the generator tools/c-function-inventory.mjs
  parses C via tree-sitter, whose bindings live in a SEPARATE sub-package
  (tools/c-function-inventory/package.json). inventory-refresh.yml runs only a
  root `npm ci`, never `npm install --prefix tools/c-function-inventory`, so the
  regenerate step fails ("web-tree-sitter not found … Run: npm install --prefix
  tools/c-function-inventory") on every run — no successful regen ⇒ no
  auto-commit-back ⇒ stale artifact. Compounding footgun: the regen used
  `node … > tools/c-function-inventory.json`, which truncates the committed file
  BEFORE node runs, so a crash empties the artifact.
evidence:
  - tools/c-function-inventory/package.json declares tree-sitter ^0.22.4,
    tree-sitter-c ^0.24.1, web-tree-sitter ^0.26.8 — none installed by root npm ci.
  - `node tools/c-function-inventory.mjs` locally: "Error: web-tree-sitter not
    found at tools/c-function-inventory/node_modules/web-tree-sitter".
  - inventory-refresh.yml: grep confirms NO `--prefix tools/c-function-inventory`
    install step.
  - c-function-inventory-freshness.test.mjs: 3 failures — "160 stale, 5
    unverifiable"; classifier_version test expects 3 but tool emits 3.1
    (deliberate bump in 8fb7b3d); 5 functions non-unported with no js_counterpart.
  - committed c-function-inventory.json: generated_at 2026-05-20, classifier_version
    undefined, 3745 entries; last inventory.json commit ~8fb7b3d.
proposed_change:
  files: [.github/workflows/inventory-refresh.yml]
  rationale: >
    (1) Add an "Install c-function-inventory generator deps" step
    (npm install --prefix tools/c-function-inventory) before regeneration — the
    tool's own error message documents this requirement. (2) Harden both regen
    steps to write <file>.new and replace the committed artifact only when the
    output is non-empty, so a generator crash fails the step with the prior
    artifact intact instead of emptying it.
expected_impact:
  metric: staleness of tools/c-function-inventory.json
  baseline: frozen since 2026-05-20; freshness test red (160 stale)
  target: regenerated + auto-committed on each main push; freshness test green
    (0 stale) once a successful run lands
risks: >
  Additive install + safer redirect; cannot regress scoring or other jobs.
rollout: direct
verification:
  done:
    - Reproduced the missing-dep failure locally; confirmed the sub-package
      install resolves the "web-tree-sitter not found" error.
    - YAML validates; step order correct (install precedes regen).
  NOT_done (needs a CI run on node 22 to confirm):
    - End-to-end regen did NOT complete locally: even after the sub-package
      install, `node tools/c-function-inventory.mjs` on node 18.19.1 died
      mid-parse (~file 61/129) producing 0 bytes. CI uses node 22; this may be a
      node-version issue OR a further generator bug. The non-empty guard added
      here turns that into a clean step failure (prior artifact preserved)
      rather than an emptied file — but whether the refresh fully self-heals
      must be confirmed from the next inventory-refresh run's logs.
do_not:
  - Regenerate/commit the inventory by hand: local regen is unreliable
    (node-version), so a hand-commit risks landing empty/partial data.
  - Weaken c-function-inventory-freshness.test.mjs to green: its "160 stale"
    failure is the instrument correctly reporting real drift (Cardinal Rule 5).
    It should go green only after a real refresh lands.
follow_ups:
  - Confirm next inventory-refresh CI run regenerates + commits successfully.
  - If node 22 also fails to generate, file a harness task on the generator.
  - Separately: context-staleness.test.mjs has 1 failing case (a 60-commits-back
    artifact not classified stale, testCodeFailure) — unrelated; logged for a
    future iteration.
```
