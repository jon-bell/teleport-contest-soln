---
name: reference-prom-grafana-cluster-run
description: "Prometheus + Grafana are run CENTRALLY by the cluster, NOT in our nethack namespace — do not deploy our own prom/grafana there."
metadata: 
  node_type: memory
  type: reference
  originSessionId: db042323-f3b5-4172-a9e3-56eddcb44371
---

**Prometheus and Grafana are provided by the CLUSTER centrally — they do NOT
belong in our `nethack` namespace.** (User directive, 2026-06-21.)

Do NOT `kubectl apply` the `infra/k8s/nethack/monitoring/` prometheus.yaml /
grafana.yaml into `nethack` — that stands up a redundant, isolated stack the
team does not use. (I did this once: deployed grafana+prometheus into nethack
and "fixed" a No-Data dashboard by adding our own Prometheus — wrong; the right
move is to feed the cluster's Prometheus.)

**Correct way to surface fleet metrics on the real dashboards:**
- Keep the `fleet-metrics` exporter Deployment + Service (`:9100/metrics`,
  `app=fleet-metrics`) in `nethack` — that part is right; it translates
  `fleet:*` Redis state → Prometheus exposition (see
  `tools/fleet/src/metrics-exporter.ts`, emits `fleet_*` + `fleet_fuzz_*`).
- Let the **cluster Prometheus** scrape it — via a `ServiceMonitor` (the repo
  ships `infra/k8s/nethack/fleet-metrics.yaml` / a ServiceMonitor for exactly
  this) or the cluster's scrape-annotation convention, NOT an in-ns Prometheus.
- Add fleet dashboards (the `fleet.json` with the fuzz row) to the **cluster
  Grafana**, not a self-hosted one.

So the only monitoring artifact we own in `nethack` is the exporter + its
Service/ServiceMonitor. The `monitoring/` prom+grafana manifests are dev-only
scaffolding — treat them as such. See [[project-strands-fleet]] and
[[reference-ripley-cluster-access]].
