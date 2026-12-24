---
name: feedback_kubeconfig_after_credentials
description: Sourcing .secrets/credentials.env clobbers KUBECONFIG with a laptop-local path → export KUBECONFIG AFTER sourcing
metadata: 
  node_type: memory
  type: feedback
  originSessionId: d750d7d1-4423-4860-8e2b-cb41750b656b
---

When running any nethack-ns cluster tool (kubectl, `tools/fleet-port-bridge.mjs`,
the smoke drivers), `.secrets/credentials.env` sets `KUBECONFIG` to a
laptop-local path (`/home/jon/work/k8s/.../nethack/kubeconfig`) that does NOT
exist on the dev box. If you `export KUBECONFIG="$PWD/.secrets/kubeconfig"`
and THEN `source .secrets/credentials.env`, the source overwrites it, kubectl
falls back to the in-cluster service account `system:serviceaccount:coder-ws-jon:default`
(no nethack-ns RBAC), and every call dies with `Forbidden: ... cannot get
resource ... in the namespace "nethack"`.

**Why:** credentials.env is authored for jon's laptop; its KUBECONFIG line is
wrong here but its Redis password + model API keys are needed.

**How to apply:** source credentials.env FIRST, then re-export the local
kubeconfig — the exact order `tools/fleet/smoke-tick.sh` uses:
```sh
set -a; source .secrets/credentials.env 2>/dev/null; set +a
export KUBECONFIG="$PWD/.secrets/kubeconfig"
export PATH="$PWD/node-v22.18.0-linux-x64/bin:$PATH"
```
Companion to [[feedback_node22_path_for_tools]] (the other env-setup gotcha for
the same toolset).
