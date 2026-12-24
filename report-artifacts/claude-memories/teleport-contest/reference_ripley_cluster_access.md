---
name: reference-ripley-cluster-access
description: Ripley k8s cluster + S3 + model API access for the instrument-fitness build (creds in .secrets/)
metadata: 
  node_type: memory
  type: reference
  originSessionId: 2641ff79-8768-4551-b778-d132ee7c90eb
---

External resources for the instrument-fitness harness (`docs/INSTRUMENT_FITNESS_PLAN.md`), provisioned 2026-06-20. Credentials live in `.secrets/` (BRIEFING.md, credentials.env, kubeconfig) — **secret, gitignored, never commit**.

- **k8s namespace `nethack`** on Ripley (`https://talos.ripley.cloud:6443`). `export KUBECONFIG=.secrets/kubeconfig`. Verified reachable from dev box 2026-06-20 (empty namespace). Quota: **128 CPU / 512Gi mem** concurrent, 64 PVCs / 500Gi. SA has namespace `admin` only. `kubectl` installed at `/usr/local/bin/kubectl` (v1.36.2).
  - If kubectl hangs/MITM: `export NO_PROXY="$NO_PROXY,talos.ripley.cloud"` (apex, no leading dot).
  - Pods MUST declare cpu+mem requests AND limits; kata pods need `requests.memory==limits.memory`. Stay <~60 CPU/pod. Use headless Services (clusterIP:None) for pod-to-pod (kata iptables quirk). Use `emptyDir{medium:Memory}` for /scratch (charge ramdisk to pod mem).
- **MinIO S3** (bulk artifacts, NOT PVCs): in-cluster `http://minio.minio-local.svc.cluster.local:9000`, external `https://s3-node1.talos.ripley.cloud`, bucket `nethack`, creds in credentials.env (AWS_*). In-namespace Secret `minio-creds` exposes them via envFrom.
- **Registry** `registry.work.ripley.cloud` (user nethack). default/nethack SAs already have imagePullSecrets; public images pull-through transparently (use upstream names).
- **Model APIs for M6 bake-off** (credentials.env): `DEEPSEEK_API_KEY` → `https://api.deepseek.com` (models: `deepseek-v4-flash`, `deepseek-v4-pro`); `OPENROUTER_API_KEY` → `https://openrouter.ai/api/v1` for GLM (tested `z-ai/glm-4.6`; **confirm exact "GLM 5.2" model id at M6**). Both verified live 2026-06-20.

Plan: M1–M4 build on the dev box (node22, Redis-free); M5/M6 use this cluster for Redis + fleet scale + the bake-off. See [[reference-instrument-fitness-farm]].
