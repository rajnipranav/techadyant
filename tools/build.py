#!/usr/bin/env python3
"""Copy the shared header, footer and Organization data into every page.

Edit the files in partials/ (or assets/site.css, assets/site.js), then run:

    python tools/build.py          # rewrite the pages
    python tools/build.py --check  # only report pages that are out of date
"""
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PARTS = ("header", "footer", "schema")


def read(path):
    return path.read_text(encoding="utf-8").replace("\r\n", "\n")


def version(name):
    return hashlib.sha1(read(ROOT / "assets" / name).encode("utf-8")).hexdigest()[:8]


def build(html):
    for part in PARTS:
        body = read(ROOT / "partials" / f"{part}.inc").strip("\n")
        pattern = re.compile(rf"<!-- site:{part} -->.*?<!-- /site:{part} -->", re.S)
        block = f"<!-- site:{part} -->\n{body}\n<!-- /site:{part} -->"
        html, count = pattern.subn(lambda _: block, html)
        if count != 1:
            raise ValueError(f"expected one site:{part} marker pair, found {count}")
    # /assets/ is cached for a year, so the address must change with the file.
    for name in ("site.css", "site.js", "careers.js"):
        html = re.sub(rf"/assets/{re.escape(name)}(\?v=[0-9a-f]+)?", f"/assets/{name}?v={version(name)}", html)
    return html


def main():
    check = "--check" in sys.argv
    stale = []
    for page in sorted(p for p in ROOT.rglob("*.html") if not {"node_modules", ".wrangler", "partials", "tools"} & set(p.relative_to(ROOT).parts)):
        old = read(page)
        try:
            new = build(old)
        except ValueError as error:
            sys.exit(f"{page.name}: {error}")
        if new != old:
            stale.append(page.relative_to(ROOT).as_posix())
            if not check:
                page.write_text(new, encoding="utf-8", newline="\n")
    verb = "Out of date" if check else "Updated"
    print(f"{verb}: {', '.join(stale) if stale else 'none'}")
    if check and stale:
        sys.exit(1)


if __name__ == "__main__":
    main()
