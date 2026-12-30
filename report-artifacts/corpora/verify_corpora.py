#!/usr/bin/env python3
"""Verify integrity, schema validity, baked mutants, and zero overlap of the report-artifacts/corpora bundle."""

import base64
import gzip
import hashlib
import json
import sys
import tarfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def check_sha256sums() -> None:
    sums_path = ROOT / "SHA256SUMS.txt"
    assert sums_path.exists(), "Missing SHA256SUMS.txt"
    checked = 0
    for line in sums_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        expected, name = line.split(None, 1)
        p = ROOT / name.strip()
        assert p.exists(), f"Missing listed file: {name}"
        actual = sha256_file(p)
        assert actual == expected, f"SHA-256 mismatch for {name}: {actual} != {expected}"
        checked += 1
    print(f"[PASS] SHA256SUMS.txt verified ({checked} files)")


def check_jsonl_gz(filename: str, expected_count: int) -> set:
    p = ROOT / filename
    fps = set()
    n = single = multi = wiz = tot_keys = 0
    with gzip.open(p, "rt", encoding="utf-8") as fh:
        for i, line in enumerate(fh, 1):
            rec = json.loads(line)
            for req in ("id", "corpus", "mode", "wizard", "segment_count", "total_keys", "input_sha256", "segments"):
                assert req in rec, f"{filename}:{i} missing field {req}"
            segs = rec["segments"]
            assert isinstance(segs, list) and len(segs) == rec["segment_count"] >= 1
            k_sum = 0
            for s in segs:
                raw = base64.b64decode(s["moves_b64"], validate=True)
                k_sum += len(raw)
                assert isinstance(s["seed"], int)
                assert isinstance(s["nethackrc"], str)
            assert k_sum == rec["total_keys"], f"{filename}:{i} key length mismatch"
            fps.add(rec["input_sha256"])
            n += 1
            if rec["mode"] == "single":
                single += 1
            else:
                multi += 1
            if rec["wizard"]:
                wiz += 1
            tot_keys += k_sum
    assert n == expected_count, f"{filename}: got {n}, expected {expected_count}"
    print(f"[PASS] {filename}: {n:,} tests (single={single:,}, multi={multi:,}, wiz={wiz:,}, keys={tot_keys:,})")
    return fps


def check_mutants_gz() -> None:
    p = ROOT / "mutants-500.jsonl.gz"
    strata = {}
    n = 0
    with gzip.open(p, "rt", encoding="utf-8") as fh:
        for i, line in enumerate(fh, 1):
            rec = json.loads(line)
            for req in ("mutant_id", "target_repo_commit", "rel_path", "stratum", "operator", "line_no", "original_line", "mutated_line", "mutated_file_sha256"):
                assert req in rec, f"mutants-500:{i} missing {req}"
            strata[rec["stratum"]] = strata.get(rec["stratum"], 0) + 1
            n += 1
    assert n == 500, f"Expected 500 mutants, got {n}"
    assert all(v == 125 for v in strata.values()) and len(strata) == 4, f"Unexpected strata counts: {strata}"
    print(f"[PASS] mutants-500.jsonl.gz: {n} baked mutants ({strata})")


def check_public_tar() -> None:
    p = ROOT / "public-starter-44.tar.gz"
    with tarfile.open(p, "r:gz") as tf:
        names = tf.getnames()
    sessions = [n for n in names if n.endswith(".session.json")]
    assert len(sessions) == 44, f"Expected 44 sessions in tar, got {len(sessions)}"
    print(f"[PASS] public-starter-44.tar.gz: {len(sessions)} .session.json files (+ manifest)")


def main() -> int:
    check_sha256sums()
    check_public_tar()
    check_mutants_gz()
    pub_fps = check_jsonl_gz("public-starter-44.inputs.jsonl.gz", 44)
    p1_fps = check_jsonl_gz("phase1-corpus.inputs.jsonl.gz", 49357)
    tx_fps = check_jsonl_gz("technique-x-corpus.inputs.jsonl.gz", 10218)
    assert len(tx_fps & p1_fps) == 0, "Unexpected overlap between technique_x and phase1!"
    assert len(tx_fps & pub_fps) == 0, "Unexpected overlap between technique_x and public!"
    print("[PASS] Zero overlap verified between technique-x-corpus and both phase1-corpus and public-starter-44")
    return 0


if __name__ == "__main__":
    sys.exit(main())
