# NetHack 5.0 End-to-End Differential Test Corpora & Baked Mutation Benchmark (The Teleport Coding Challenge)

This archive (`report-artifacts/corpora/`) accompanies Jon Bell's entry to **The Teleport Coding Challenge** (`mazesofmenace.ai` — porting NetHack 5.0 from C to JavaScript with bit-exact replay parity). It packages three end-to-end NetHack 5.0 test corpora in one uniform, lossless replay-input schema, together with a **500-mutant stratified JavaScript mutation benchmark baked directly into the archive**:

1. **Public Starter Corpus (`public-starter-44`):** The `44` official organiser-provided NetHack 5.0 starter sessions (both original `.session.json` reference recordings and normalized replay inputs).
2. **Phase I Combined Corpus (`phase1-corpus`):** `49,357` unique deduplicated end-to-end NetHack 5.0 test inputs surviving across ~5 months of multi-strategy Phase I testing (curated `FULL` regression suite, dark-coverage authoring rounds, function validation packages, authored scenarios, and verified coverage pools).
3. **Technique X Corpus (`technique-x-corpus`):** `10,218` compacted minimal Turn-1 end-to-end NetHack 5.0 test inputs generated independently in ~24 hours (`62.53` CPU-hours) with **zero access** to the Phase I corpus or the 44 public starter sessions (`0` input overlap verified), using a new test-generation technique temporarily referred to as **"Technique X"** pending publication.
4. **Baked 500-Mutant Benchmark (`mutants-500.jsonl.gz`):** `500` independent, syntax-valid (`node --check`) JavaScript mutants across 56 modules of our finalized Phase II NetHack 5.0 JS port (pinned to commit `e2f868afc0f870f53663123202aad3d56a4580c3`), stratified `125` per state-depth tier (`shallow_ui`, `single_slot_state`, `compositional_multi_slot`, `emergent_relational`).

Every metric below was **recalculated directly from the archived files in this bundle** using **one identical NetHack 5.0 C coverage binary** (`f08b2abe387955a52602b0e2e9495f402bd9b703`, `clang-18 -fprofile-instr-generate -fcoverage-mapping -fcoverage-mcdc`), **one identical 45-bug upstream NetHack 5.0.1 oracle suite**, and **the exact 500 baked JS mutants**—with **zero historical or mixed-denominator numbers**.

---

## Archive Contents

| File | Description | Count |
|---|---|---:|
| `public-starter-44.tar.gz` | Official 44 NetHack 5.0 starter `.session.json` recordings + `manifest.json` | 44 |
| `public-starter-44.inputs.jsonl.gz` | Normalized canonical replay inputs for the 44 starter sessions | 44 |
| `phase1-corpus.inputs.jsonl.gz` | Complete deduplicated Phase I combined corpus (`42,818` single-seg, `6,539` multi-seg) | 49,357 |
| `technique-x-corpus.inputs.jsonl.gz` | Independently generated Technique X corpus (`10,117` single-seg, `101` multi-seg) | 10,218 |
| `mutants-500.jsonl.gz` | Baked 500 stratified JS mutants targeting `p2@e2f868afc0f8` (125 × 4 strata) | 500 |
| `METRICS.json` | Concise machine-readable unified-denominator metrics across all three corpora | — |
| `BENCHMARK_RESULTS.json` | Full per-mutant kill matrix (`500`), per-bug kill matrix (`45`), and coverage Venn breakdown | — |
| `verify_corpora.py` | Standalone Python 3 checksum, schema, base64, mutant, and zero-overlap verifier | — |
| `SHA256SUMS.txt` | SHA-256 checksums for every file in this archive | — |

---

## Unified-Denominator Black-Box Evaluation (Recalculated Directly From This Archive)

### 1. Exact C Coverage, MC/DC & Real Upstream Bug Detection (NetHack 5.0 `f08b2abe3`)

| Black-Box Metric (Exact Same Binary & Denominator) | Public Starter (`44`) | Phase I Combined (`49,357`) | Technique X (`10,218`) | 3-Corpus Union |
|---|---:|---:|---:|---:|
| **Generation wall time / independence** | Organiser-provided | ~5 months (multi-strategy) | `~24 h` (`62.53` CPU-h; zero Phase I / public access) | — |
| **Single / multi-segment tests** | `40` / `4` | `42,818` / `6,539` | `10,117` / `101` | `59,575` unique |
| **Wizard / normal-mode tests** | `13` / `31` | `40,448` / `8,909` | `9,806` / `412` | — |
| **Total keystrokes (median / test)** | `11,349` (`100`) | `29,962,468` (`225`) | `6,260,854` (`308`) | `36,223,322` |
| **Gameplay C branch sides (`/158,336` raw)** | **`28.85%`** (`45,679`) | **`81.47%`** (`128,990`) | **`83.44%`** (`132,117`) | **`85.17%`** (`134,856`) |
| **All-TU C branch sides (`/161,662` raw)** | **`29.25%`** (`47,293`) | **`81.22%`** (`131,308`) | **`83.20%`** (`134,503`) | **`84.95%`** (`137,326`) |
| **Gameplay C functions w/ covered branch (`/5,359`)** | **`55.83%`** (`2,992`) | **`81.99%`** (`4,394`) | **`82.78%`** (`4,436`) | **`82.87%`** (`4,441`) |
| **MC/DC condition sides (`/61,962`)** | **`27.32%`** (`16,929`) | **`80.42%`** (`49,832`) | **`82.53%`** (`51,140`) | **`84.57%`** (`52,403`) |
| **MC/DC both-sided decisions (`/11,779`)** | **`6.18%`** (`728`) | **`52.66%`** (`6,203`) | **`58.09%`** (`6,843`) | **`62.65%`** (`7,379`) |
| **Real upstream NetHack 5.0.1 bugs (`/45`, 0 FPs)** | **`4.44%`** (`2 / 45`) | **`31.11%`** (`14 / 45`) | **`33.33%`** (`15 / 45`) | **`42.22%`** (`19 / 45`) |

* **Branch-coverage complementarity:** Technique X covers **`5,866`** gameplay branch sides that Phase I missed, while Phase I covers **`2,739`** sides that Technique X missed (`0` sides unique to Public 44 over Phase I; `10` over Technique X).
* **Real-bug complementarity (all kills independently double-confirmed on `nethack_ref` and `nethack_bug` with 0 FPs):** Technique X catches `5` bugs missed by Phase I (`bug_18`, `bug_28`, `bug_32`, `bug_40`, `bug_41`), while Phase I catches `4` bugs missed by Technique X (`bug_01`, `bug_24`, `bug_27`, `bug_30`); both catch both Public 44 bugs (`bug_36`, `bug_39`).

### 2. Baked 500-Mutant Stratified JS Kill Benchmark (`mutants-500.jsonl.gz` on `p2@e2f868afc0f8`)

All three corpora were evaluated against the **exact same 500 baked mutants** using identical deterministic diversity+coverage selection, identical V8 precise-coverage reachability pre-filtering, identical baseline speed screening (`<= 5.5s`), and equal sample budgets (`80` and `275` tests for Phase I and Technique X, plus all `44` Public Starter sessions):

| Corpus Bucket | Tests | Reached | Killed (`/500`) | Kill Rate | `shallow_ui` (`/125`) | `single_slot` (`/125`) | `multi_slot` (`/125`) | `emergent_rel` (`/125`) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **`public_44`** | `44` | `231` | **`135`** | **`27.00%`** | `48` | `32` | `23` | `32` |
| **`phase1_80`** | `80` | `272` | **`166`** | **`33.20%`** | `48` | `41` | `38` | `39` |
| **`phase1_275`** | `275` | `301` | **`189`** | **`37.80%`** | `48` | `47` | `46` | `48` |
| **`techx_80`** | `80` | `312` | **`199`** | **`39.80%`** | `46` | `53` | `48` | `52` |
| **`techx_275`** | `275` | `355` | **`240`** | **`48.00%`** | `52` | `64` | `58` | `66` |
| **Union (`all`)** | — | — | **`273`** | **`54.60%`** | — | — | — | — |

At `275` tests each, Technique X beats Phase I by **`+51` mutant kills (`+10.20 pp`)**—with `76` unique kills over Phase I vs. `25` unique to Phase I—and even `80` Technique X tests (`199`) beat `275` Phase I tests (`189`), with the largest gains in the three deeper stateful strata (`+17` `single_slot`, `+12` `multi_slot`, `+18` `emergent_rel`).

---

## Schemas

### Replay Inputs (`*.inputs.jsonl.gz`)

Gzip-compressed JSON Lines (one JSON object per test case):

```json
{
  "id": "techx_00001",
  "corpus": "technique_x",
  "mode": "single",
  "wizard": true,
  "segment_count": 1,
  "total_keys": 1240,
  "input_sha256": "<sha256 of canonical segments>",
  "segments": [
    {
      "seed": 10000203,
      "datetime": "20260502143000",
      "tz_offset_min": 0,
      "nethackrc": "OPTIONS=name:Wizard,role:Wizard,...\n",
      "moves_b64": "<base64-encoded raw input bytes>"
    }
  ]
}
```

* **`moves_b64`** encodes raw keystroke bytes losslessly (preserving control bytes and arbitrary fuzzer bytes).
* **Multi-segment tests (`mode: "multi"`)** execute `segments[0], segments[1], ...` sequentially against a shared NetHack save/bones/score directory.
* **`tz_offset_min`** records the timezone offset (`300` = `EST5EDT` for Public Starter and Phase I; `0` = `UTC` for Technique X). Optional segment fields on `technique_x` (`wizard`, `username`, `eof_drain`, `argv_extra`, `extra_env`) specify exact CLI/environment flags.

### Baked Mutants (`mutants-500.jsonl.gz`)

Gzip-compressed JSON Lines (one JSON object per mutant, pinned to JS port commit `e2f868afc0f870f53663123202aad3d56a4580c3`):

```json
{
  "mutant_id": "mut_001",
  "target_repo_commit": "e2f868afc0f870f53663123202aad3d56a4580c3",
  "rel_path": "js/cmd.js",
  "stratum": "shallow_ui",
  "operator": "BRANCH_NEG",
  "line_no": 18067,
  "original_line": "if (mtmp && which_armor(mtmp, W_SADDLE)) {",
  "mutated_line": "if (!(mtmp && which_armor(mtmp, W_SADDLE))) {",
  "mutated_file_sha256": "<sha256 of mutated file>"
}
```

---

## Verification

Run the standalone verification script (Python 3.8+, standard library only):

```bash
python3 verify_corpora.py
```

This verifies every SHA-256 checksum in `SHA256SUMS.txt`, validates all `59,619` test records across the three `.inputs.jsonl.gz` archives, validates all `500` baked mutant specs in `mutants-500.jsonl.gz`, verifies `public-starter-44.tar.gz`, and confirms **`0` input overlap** between `technique-x-corpus` and both `phase1-corpus` and `public-starter-44`.

---

## Attribution & Licensing

* **Public Starter Sessions (`public-starter-44.*`):** Derived from The Teleport Coding Challenge (`davidbau/teleport-contest`, NetHack 5.0 starter sessions).
* **Phase I Combined Corpus, Technique X Corpus & Baked 500-Mutant Benchmark:** Generated by Jon Bell's contest infrastructure and released for reproducible software testing and migration research under **CC BY 4.0**.
* **NetHack 5.0** is distributed under the NetHack General Public License (NGPL).
