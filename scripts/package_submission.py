#!/usr/bin/env python3
"""
Submission Packaging Script
Whitefield Trading Co. L.L.C.

Creates a clean distribution ZIP archive of the project for submission.
Strictly excludes:
- .env and secret files
- node_modules
- assets/logo-source (heavy working files)
- .git repository internals
- temporary caches (__pycache__, etc.)
"""

import os
import zipfile
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
OUTPUT_ZIP = ROOT_DIR / "whitefield_trading_submission.zip"

EXCLUDE_DIRS = {
    ".git",
    "node_modules",
    "assets/logo-source",
    "__pycache__",
    ".system_generated",
    ".vscode",
    ".idea"
}

EXCLUDE_FILES = {
    ".env",
    ".env.local",
    "whitefield_trading_submission.zip"
}


def should_exclude(rel_path: Path) -> bool:
    posix = rel_path.as_posix()
    
    # Check directory exclusion
    for exc_dir in EXCLUDE_DIRS:
        if posix == exc_dir or posix.startswith(exc_dir + "/"):
            return True
            
    # Check file exclusion
    if rel_path.name in EXCLUDE_FILES:
        return True
        
    return False


def package_project():
    print("=" * 60)
    print("Whitefield Trading Co. - Submission Packaging")
    print("=" * 60)

    if OUTPUT_ZIP.exists():
        OUTPUT_ZIP.unlink()

    included_count = 0
    total_bytes = 0

    with zipfile.ZipFile(OUTPUT_ZIP, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(ROOT_DIR):
            for file in files:
                full_path = Path(root) / file
                rel_path = full_path.relative_to(ROOT_DIR)

                if should_exclude(rel_path):
                    continue

                zf.write(full_path, arcname=rel_path.as_posix())
                included_count += 1
                total_bytes += full_path.stat().st_size

    size_mb = OUTPUT_ZIP.stat().st_size / (1024 * 1024)
    print(f"\nCreated: {OUTPUT_ZIP.name}")
    print(f"Files packaged: {included_count}")
    print(f"Archive size:   {size_mb:.2f} MB")
    print(f"Excluded:       .env, node_modules, assets/logo-source, .git")
    print("\nPackage is ready for email attachment or cloud drive sharing!")


if __name__ == "__main__":
    package_project()
