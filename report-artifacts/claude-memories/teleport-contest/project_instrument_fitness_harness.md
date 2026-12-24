---
name: project-instrument-fitness-harness
description: "instrument-fitness harness (tools/instrument-fitness*) — built M1–M6 2026-06-20, status + how to run"
metadata: 
  node_type: memory
  type: project
  originSessionId: 2641ff79-8768-4551-b778-d132ee7c90eb
---

The instrument-fitness harness (`docs/INSTRUMENT_FITNESS_PLAN.md`) was built to Definition-of-Done on 2026-06-20, branch `instrument-fitness-harness`. A deterministic, two-sided, per-instrument scalar fitness so a cheap-model fleet can build/improve Gate-0 instruments with zero score-floor risk. Read-only on js/frozen/src/nethack-c (faults apply to temp farm copies).

**Run:** all tools need node22 (`./node-v22.18.0-linux-x64/bin/node`); default node18 fails. See [[reference-instrument-fitness-farm]] for the copy-farm mechanism and [[reference-ripley-cluster-access]] for cluster/creds.
- `node tools/instrument-fitness.mjs --subsystem moveloop --faults 60 --seed 4200 [--from-sweep <sweep.json>] [--json]` — score one instrument (G1 spec / G2 sens≥0.85 / G3 loc≥0.90 / G4 non-vacuity; fitness = w_sens·sens + 0.5·sens·loc − 3·(1−spec)).
- `--accept --subsystem <s> --instrument-tool <path> --from-sweep <r> [--emit-redis]` — build_instrument merge gate (independence-grep + instrument-first-check + G1–G4 + candidate's OWN ood on wide PASS corpus). reward=fitness.
- `--self-test` — synthetic blind(→G2)/cry-wolf(→G1) + 2 real pre/post regression pairs; CI-wired in fortress-nightly.yml.
- `--all --from-sweep <r>` — regression report over all 18 registered instruments.
- `node tools/instrument-fitness/bakeoff.mjs --trials N --json` — M6 model bake-off.

**Architecture:** first-divergence is the independent oracle (faithful-mode default-on) giving non-vacuity filter + localization ground truth (no circularity). Per-instrument DOMAIN_PHASES scopes faults (moveloop=head/seer/movemon; trailing→gmoves). 3 fault classes: ast (dup/drop/pred), field (recorded-leaf-value corruption), git (rebased-fault `patch -R`, recency-biased, target-seed-aware, wider passing corpus). deterministic_hash + disk cache (warm 0.07s).

**Key gotcha:** the spec's regression-pair hashes (43688dc9/967f7da2) DON'T exist here — real fixes are 6de53b14 (turn-diff anchor→garbage chargen slicing on failing sessions) + 53f0ce9e (first-divergence 20k-char rhack-source truncation→false missing-command). Both live in paths the fitness SCALAR doesn't score, so the self-test verifies them via targeted pre/post differentials on documented triggers (seed0600, seed0004), NOT the fitness loop.

**M6 go/no-go (DONE):** DeepSeek(v4-flash/pro) + GLM-5.2 (z-ai/glm-5.2 via OpenRouter) bake-off. Result: mechanical instrument bug (first-divergence 20k truncation) 6/6 across all models; research-spec bug (turn-diff anchor logic) 0/6 (a bigger cheap model didn't help). DECISION = GO scoped: cheap fleet (lead deepseek-v4-flash, ~$0.008/accepted) for MECHANICAL/build-from-fixture instrument work gated by --accept; NO-GO research-spec keystones (→ Opus/human). See docs/instrument-fitness/M6-bakeoff-decision.md.

**Fleet PRODUCTIONIZED in-cluster (2026-06-20):** branch pushed to origin. Persistent Redis on Ripley ns `nethack` = StatefulSet redis + headless svc (DNS `redis.nethack.svc.cluster.local:6379`) + 50Gi ceph-rbd PVC + AOF (maxmemory 16gb); survives pod restart. Fleet image built IN-CLUSTER via kaniko (no docker daemon on dev box): context tarball → MinIO (s3://nethack/fleet-ctx.tgz, via `/tmp/awsvenv/bin/aws` since pip is PEP668-blocked), kaniko Job (aws-cli init downloads + busybox init extracts + kaniko builds infra/docker/fleet.Dockerfile + pushes registry.work.ripley.cloud/nethack/fleet:v1). Dockerfile builds recorder via `make` directly (NOT setup-build-env.sh — its data-files step hard-fails on epitaph; recorder works without engraving tables). `fleet-secrets` k8s secret (DeepSeek/OpenRouter/REDIS_URL). Smoke: `infra/k8s/nethack/fleet-bakeoff-job.yaml` ran the bake-off fully in-cluster, emitted rewards to Redis over cluster DNS (bandit:instrument-fitness:bakeoff:*), verified persistent across redis-0 restart. GOTCHA: sourcing .secrets/credentials.env clobbers KUBECONFIG (it has its own KUBECONFIG= line) — re-export KUBECONFIG=$PWD/.secrets/kubeconfig AFTER sourcing.
