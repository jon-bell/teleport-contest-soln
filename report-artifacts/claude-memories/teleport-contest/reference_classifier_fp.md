---
name: reference_classifier_fp
description: The GENUINE/OFFSET classifier (tools/stub-finder + the inlined triage classifier) over-reports GENUINE when cFn has multiple rn2 sites and jsArg coincidentally matches a non-entry literal site.
metadata: 
  node_type: memory
  type: reference
  originSessionId: a37d90ee-94d1-4d2d-9c2b-1302d1b51d11
---

The GENUINE/OFFSET classifier in [[reference_stub_finder]] (tools/stub-finder/scan.mjs)
and the inlined copy in tools/fuzzing-pool/triage.mjs (added 2026-05-29, commit
8d330e2) classifies a divergence GENUINE iff `jsArg` matches a literal `rn2(K)`
site somewhere in the named cFn's cref RNG table. **This is necessary but not
sufficient** — it has a false-positive mode:

When cFn has MULTIPLE rn2 sites (e.g. blessorcurse: `rn2(chance)` at mkobj.c:1847
[dynamic] + `rn2(2)` at :1848 [literal]), a jsArg that matches the literal
(`rn2(2)`) gets flagged GENUINE even when the real scenario is an OFFSET — JS is
mid-cFn at a different call position than C (which is entering cFn firing its
first rn2). Confirmed 2026-05-29: blessorcurse fuzz "GENUINE" (JS rn2(2) vs C
rn2(4)) was actually an OFFSET; a porter clean-stopped after exhaustive caller
analysis. dmgval (also fuzz-GENUINE) WAS real (48 msize values) — so the
classifier is useful but FP-prone; treat fuzz GENUINE as "verify-or-bounce".

**Discriminator to add (infra fix, TODO):** GENUINE should additionally require
that jsArg matches the cFn RNG site EXPECTED at the divergence's execution
position (walk cref RNG order / require it be the entry/first site when C is
entering cFn), not just "any literal in cFn". Or emit a `GENUINE_MAYBE` class
for non-entry-literal matches so porters verify-fast and bounce cheaply.
Until fixed: porters on fuzz-GENUINE must verify it's a true wrong-branch/
wrong-arg early and clean-stop if it's an OFFSET (route to investigator).
