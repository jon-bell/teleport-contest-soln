---
name: keystone-lane-suspended
description: fleet-keystone-porter cronjob SUSPENDED 2026-07-13 (user directive - subsystem-first over seed-divergence chasing); re-enable with kubectl patch when packet lanes drain or directive changes
metadata: 
  node_type: memory
  type: project
  originSessionId: 8b0e400e-951f-4eb9-a885-197696de5d13
---

**fleet-keystone-porter cronjob (nethack ns, :15/:45) suspended 2026-07-13
~02:50Z** per the user's repeated directive to prioritize whole-subsystem
porting with component-fuzz oracles over seed-divergence chasing. At
suspension the lane was producing pure bounces: `autopick tried:40, no
PORTABLE leaf-exact root`, falling back to MISCALL/cascade sessions
(input-consumption score 270 in fleet:keystone:priority) and bouncing to
investigator every run, ~$0.05 + a cluster slot twice hourly.

Re-enable: `kubectl patch cronjob fleet-keystone-porter -n nethack -p
'{"spec":{"suspend":false}}'` (KUBECONFIG=.secrets/kubeconfig in the repo).
Reconsider when (a) the dispatcher-handler + w2 subsystem lanes drain, or
(b) directive pivots back to score-chasing (the keystone lane is the score
lane). Note fleet-fuzz cronjob suspend=true is HISTORICAL (replaced by the
persistent fleet-afl-fuzz deployment) — do not "fix" it.

Related: [[fleet-run-failure-signatures]].
