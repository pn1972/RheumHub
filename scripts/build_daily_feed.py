#!/usr/bin/env python3
"""
Builds data/daily_feed.json for static hosting (GitHub Pages / Netlify / Cloudflare / Firebase).
Fetches fresh rheumatology articles and guidelines from PubMed E-utilities with Europe PMC fallback.
Uses Python 3 stdlib only.
"""

import datetime as dt
import json
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))
import server  # noqa: E402

OUT_FILE = ROOT_DIR / "data" / "daily_feed.json"


def main():
    days = int(sys.argv[1]) if len(sys.argv) > 1 else 30
    source = "PubMed E-utilities (Daily Digest)"
    items = []
    errors = []

    try:
        items = server.fetch_pubmed_updates(days=days, retmax=30)
    except Exception as exc:
        errors.append(f"PubMed: {exc}")

    if not items:
        try:
            items = server.fetch_europe_pmc_updates(days=days, page_size=25)
            source = "Europe PMC (Daily Digest)"
        except Exception as exc:
            errors.append(f"EuropePMC: {exc}")

    if not items:
        print("Warning: No items fetched; keeping existing feed if present.", errors)
        if OUT_FILE.exists():
            return
        items = []

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "fetchedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": source if items else "Unavailable",
        "days": days,
        "items": items,
    }
    OUT_FILE.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {len(items)} items to {OUT_FILE} ({source})")


if __name__ == "__main__":
    main()
