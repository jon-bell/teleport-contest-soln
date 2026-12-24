# Judge experiments (supervisor-owned since 12-14; one variable per judge cycle)
| # | pushed (UTC) | commit | variable | control reading | prior | outcome |
|---|---|---|---|---|---|---|
| X1 | 2026-12-14 21:5x | 393c901 | Livesnap: new exclusion fragments in source-encounter order (cx-snapexp-3) | Livesnap 152/161 on b484836 | 2% | pending: judge on >=393c901; keep if >=153 and nothing drops, else revert |
| X2 (queued) | after X1 graded | cx-snapexp2-3 5a1277d + cx-snapexp2-4 79f28fc | Livesnap continuations: single-byte unresolved replacement widths; travel mode past self-target. Local: 14 complete cuts gained / 0 lost vs C recordings (pure local wins) | X1 reading | ~1% | queued |
| X3 (queued) | after X2 | cx-snapexp2-2 e02a9a9 | clock change highlight (20/5 cuts) | | 1.5% | queued |
| X2' | 12-15T01:43Z c0253d0 -> 48a3238 (f5a8cc2 reverted, review58 P1) -> 0ce1325 snapdel fix -> ed7d49d +snapfuzz2 | gate-sf (snapfuzz 6 runtime commits) | Livesnap semantic export repairs, 36 spec mismatches, +1,423 B | X1 graded | spec-backed, replaces old X2 order | push after X1 graded |
| X1 outcome | 8359077 graded: Livesnap 152 (no gain), nothing dropped -> revert 393c901 in a later size cycle (+88 B) | | | | | |
| X3 | 12-15T06:39Z 8128f80 | cx-undolast undo.js counted-command history fix +111 B | Undo 63/64 | Undo component only | keep if Undo >=63 |
| X2' outcome | ed7d49d graded: Livesnap 152 (no gain) -> keep (spec fixes), stop direction; X1 reverted in 55e5824 | | | | | |
| X4 | 12-15T08:39Z d48ed89 | cx-lsfail1: reload option parser + vision grid on reload, +280 B | Livesnap 152 | Livesnap (X3 Undo also pending) | keep if Livesnap >=153; else keep eb908ef, reconsider 2b547ff |
| X3+X4 outcome | 0879332 graded 12-15T13:35Z: Undo 63, Livesnap 152 unchanged -> both neutral. Keep (C-confirmed/local-witness bug fixes, ~+470 B total, ~0.012 composite). Correctness levers exhausted by local hypotheses; remaining lever = readability (stale). | | | | | |
| X5 | (dropped 12-16: readings +-3, cannot isolate 104 B) | cx-readtrial b5b3d9f | readability trial edits, +104 B | fresh readability grade on 0879332 | per cx-readnext | push after regrade |
| X6 | 12-16T14:38Z 20aa43a | fb-upfix1 naming (+580 B) + cx-fix7 port (+375 B) | readability (upstream-fix half), not isolable (+-3) | stale readability | EV ~+0.24 composite | keep unless a component drops |
| X6 outcome | 20aa43a graded 12-16T19:35Z: correctness unchanged (125/152/63/58), nothing dropped -> keep. Readability still stale, so its effect is unknown. | | | | | |
| X7 | e1c8221 | cx-gen-spec d236cca: discarded merge objects kept separate on import (js/livesnap.js, +167 B, 426,836) | neutral: 97.43271, 28242 screens, Livesnap 0.9000 unchanged; kept |
| X8 | 06a1f28 (judged as 0559a10 with behaviour-identical fb-read2 renames on top) | bundle: cx-gen-when (retravel target; live sight bitmap — changes 1/346 sampled exports, ro85-seed512321 step 192) + fb-meta1 six (punished autopick, yn repeat queue, gold throw pos, Magicbane probe, menu search msg kind, 'Not carrying' history); +1,680 B -> 428,516 | neutral at 0559a10: every fraction and matchedScreens identical; composite 75.635 from size; kept |
| X9 | c4299fb | sokobanSolved exported from the Quendor level's completion state (js/livesnap.js, +95 B -> 422,532), alone | pending |
