---
name: project_capture_effect_audit_blind_oracle_gate
description: capture-effect-audit.mjs = pre-flight BLIND/STRONG gate; void-return artifact + empty-effect-channel class = un-passable packets (299 in corpus)
metadata: 
  node_type: memory
  type: project
  originSessionId: c3442971-7321-4c70-97fa-f8201b058dcf
---

`tools/equiv-test/capture-effect-audit.mjs` (built in decomp/mon_break_armor lane)
is a PRE-FLIGHT gate: `--fn <name>` exits 1 if the capture corpus is BLIND (void-ish
return AND 0 state_after_diff AND 0 rng on every record), 0 if STRONG/WEAK. `--all
--blind-only` ranks the whole corpus. Validated: mon_break_armor BLIND(exit1);
addinv/deferred_goto/clear_level_structures STRONG(exit0). Corpus-wide **299 BLIND /
15 WEAK / 705 STRONG** — a large latent class of un-portable packets that burn model
ladders. Add it to the wave-composition step so BLIND packets route to harness-unpark,
not the porter pool.

**Two blind-oracle signatures it catches (both = "the no-op port scores best"):**
1. **void-return artifact** — a `void` fn with a few non-null returns captured
   (mon_break_armor recs 96/120 = `return=2`). A faithful port returns undefined and
   DIVERGES on exactly those records — the "2/185" that beat sonnet+opus on
   mon_break_armor. Un-passable: match undefined→lose those recs; return the junk→
   oracle-fitting. Fix = recorder void-return marshaling must emit null.
2. **empty effect channels** — 0/N state_after_diff + 0/N rng + struct-arg body-field
   empty (mon_minvent="" on all 185 incl. the 13 with a worn bit) ⇒ which_armor()
   always null ⇒ every branch dead. Fix = minvent obj-list side-channel + before+after
   ASSERT channel (SEED before, ASSERT after — see [[project_oracle_after_assertion_channel_constraint]]).

**Doctrine reinforced:** never dispatch a porter at a BLIND packet — a faithful port
CANNOT pass (guardrail from the oracle-strength campaign). Also: inventory `status=live`
is a FALSE POSITIVE for stubs — `which_armor` shows live at js/makemon.js but its body
throws; the export exists, the body is `throw 'not yet ported'`. Related:
[[project_merged_struct_obj_ptrptr_pointee_not_captured]], [[project_mselftouch_mw_weapon_capture_gap]],
[[project_null_front_loaded_corpus_blind_oracle]]. Doc: docs/DECOMP-mon_break_armor.md.
