#!/usr/bin/env python3
"""
Prepare code files from a directory in batches of up to 10 files.

Usage:
  python3 batch_uploader.py /path/to/repo --out ./kyh_batches --mode stage
  python3 batch_uploader.py /path/to/repo --out ./kyh_batches --mode merge
"""

from __future__ import annotations

import argparse
import json
import shutil
from pathlib import Path

BATCH_SIZE = 10
DEFAULT_EXTS = {
    ".html", ".css", ".js", ".mjs", ".json", ".py", ".md", ".txt",
    ".yml", ".yaml", ".toml", ".sh", ".svg", ".xml", ".csv", ".sln"
}
SKIP_DIRS = {
    ".git", "node_modules", "__pycache__", ".venv", "venv", "dist", "build"
}


def collect_files(root: Path, exts: set[str], max_bytes: int) -> list[Path]:
    files: list[Path] = []
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if exts and path.suffix.lower() not in exts:
            continue
        try:
            size = path.stat().st_size
        except OSError:
            continue
        if size > max_bytes:
            print(f"Skipping oversized file ({size} bytes): {path}")
            continue
        files.append(path)
    return files


def stage_batches(root: Path, files: list[Path], out_dir: Path) -> list[dict]:
    """Copy up to 10 files per numbered folder so you can select all files in a batch."""
    manifest = []
    for idx in range(0, len(files), BATCH_SIZE):
        batch_num = idx // BATCH_SIZE + 1
        chunk = files[idx : idx + BATCH_SIZE]
        batch_dir = out_dir / f"batch_{batch_num:02d}"
        batch_dir.mkdir(parents=True, exist_ok=True)

        entries = []
        for f in chunk:
            rel = f.relative_to(root)
            # Flatten path safely while preserving directory context
            safe_name = "__".join(rel.parts)
            dest = batch_dir / safe_name
            shutil.copy2(f, dest)
            entries.append({"source": str(rel), "staged_as": safe_name, "bytes": f.stat().st_size})

        manifest.append({"batch": batch_num, "count": len(entries), "files": entries})
    return manifest


def merge_batches(root: Path, files: list[Path], out_dir: Path) -> list[dict]:
    """Combine up to 10 source files per batch into a single .md file (1 upload per batch)."""
    out_dir.mkdir(parents=True, exist_ok=True)
    manifest = []
    for idx in range(0, len(files), BATCH_SIZE):
        batch_num = idx // BATCH_SIZE + 1
        chunk = files[idx : idx + BATCH_SIZE]
        merged_path = out_dir / f"batch_{batch_num:02d}_of_{(len(files) + BATCH_SIZE - 1) // BATCH_SIZE:02d}.md"

        parts: list[str] = []
        entries = []
        for f in chunk:
            rel = f.relative_to(root)
            entries.append({"source": str(rel), "bytes": f.stat().st_size})
            content = f.read_text(encoding="utf-8", errors="replace")
            lang = f.suffix.lstrip(".").lower()
            parts.append(f"## File: `{rel}`\n\n```{lang}\n{content}\n```\n")

        merged_path.write_text("\n---\n\n".join(parts), encoding="utf-8")
        manifest.append({
            "batch": batch_num,
            "count": len(entries),
            "merged_file": merged_path.name,
            "files": entries,
        })
    return manifest


def main() -> None:
    parser = argparse.ArgumentParser(description="Group directory files into 10-file batches.")
    parser.add_argument("directory", type=Path, help="Source directory to scan")
    parser.add_argument("--out", type=Path, default=Path("./upload_batches"), help="Output directory")
    parser.add_argument(
        "--mode",
        choices=["stage", "merge"],
        default="stage",
        help="'stage' creates folders of up to 10 individual files; 'merge' combines 10 files per .md",
    )
    parser.add_argument(
        "--max-kb",
        type=int,
        default=500,
        help="Skip individual files larger than this size in KB (default: 500)",
    )
    parser.add_argument(
        "--ext",
        nargs="*",
        default=None,
        help="Optional list of extensions to include, e.g. --ext .html .js .css",
    )
    args = parser.parse_args()

    root = args.directory.resolve()
    if not root.is_dir():
        raise SystemExit(f"Directory not found: {root}")

    exts = {e.lower() if e.startswith(".") else f".{e.lower()}" for e in args.ext} if args.ext else DEFAULT_EXTS
    files = collect_files(root, exts, args.max_kb * 1024)

    if not files:
        raise SystemExit("No matching files found.")

    args.out.mkdir(parents=True, exist_ok=True)
    if args.mode == "stage":
        manifest = stage_batches(root, files, args.out)
    else:
        manifest = merge_batches(root, files, args.out)

    manifest_path = args.out / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    print(f"Found {len(files)} files across {len(manifest)} batch(es) in '{args.out}'.")
    for b in manifest:
        print(f"  Batch {b['batch']:02d}: {b['count']} file(s)")
    print(f"Wrote manifest to {manifest_path}")


if __name__ == "__main__":
    main()