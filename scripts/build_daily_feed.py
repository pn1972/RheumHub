#!/usr/bin/env python3
"""
Builds data/daily_feed.json for static hosting (GitHub Pages / Netlify / Cloudflare / Firebase).
Fetches and merges fresh rheumatology articles and guidelines from BOTH PubMed E-utilities and Europe PMC.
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
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 200
    print(f"Fetching combined updates (days={days}, limit={limit})...")
    result = server.fetch_combined_updates(days=days, limit=limit)
    items = result.get("items", [])
    stats = result.get("stats", {})
    errors = result.get("errors", [])

    if errors:
        print("Partial warnings:", errors)

    if not items:
        print("Warning: No items fetched; keeping existing feed if present.")
        if OUT_FILE.exists():
            return

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "fetchedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": result.get("source", "PubMed + Europe PMC (Daily Digest)"),
        "days": days,
        "limit": limit,
        "stats": stats,
        "items": items,
    }
    OUT_FILE.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"Wrote {len(items)} merged items to {OUT_FILE} "
        f"(PubMed={stats.get('pubmedCount', 0)}/{stats.get('pubmedTotal', 0)}, "
        f"EuropePMC={stats.get('europePmcCount', 0)}/{stats.get('europePmcTotal', 0)})"
    )


if __name__ == "__main__":
    main()
