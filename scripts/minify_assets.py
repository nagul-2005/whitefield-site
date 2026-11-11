#!/usr/bin/env python3
"""
Asset Minifier (Optional Build Step)
Whitefield Trading Co. L.L.C.

Minifies assets/css/main.css into assets/css/main.min.css with zero external dependencies.
Leaves original readable source intact for inspection and debugging.
"""

import re
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
CSS_IN = ROOT_DIR / "assets" / "css" / "main.css"
CSS_OUT = ROOT_DIR / "assets" / "css" / "main.min.css"


def minify_css(content: str) -> str:
    """Strip CSS comments, redundant whitespace, and line breaks."""
    # Remove comments
    content = re.sub(r"/\*[\s\S]*?\*/", "", content)
    # Collapse multiple whitespaces
    content = re.sub(r"\s+", " ", content)
    # Remove space around punctuation
    content = re.sub(r"\s*([\{\}\:\;\,\>])\s*", r"\1", content)
    # Remove trailing semicolons before closing braces
    content = re.sub(r";\}", "}", content)
    return content.strip()


def run():
    if not CSS_IN.exists():
        print(f"Error: {CSS_IN} not found.")
        return

    raw = CSS_IN.read_text(encoding="utf-8")
    minified = minify_css(raw)
    CSS_OUT.write_text(minified, encoding="utf-8")
    
    orig_kb = len(raw.encode("utf-8")) / 1024
    min_kb = len(minified.encode("utf-8")) / 1024
    savings = (1 - (min_kb / orig_kb)) * 100
    
    print(f"CSS Minification Complete:")
    print(f"  Input:  {CSS_IN.name} ({orig_kb:.1f} KB)")
    print(f"  Output: {CSS_OUT.name} ({min_kb:.1f} KB)")
    print(f"  Saved:  {savings:.1f}%")


if __name__ == "__main__":
    run()
