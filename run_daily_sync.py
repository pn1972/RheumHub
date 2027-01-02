#!/usr/bin/env python3
"""
Standalone daily sync runner for RheumHub.
Can be run directly or scheduled every morning via Windows Task Scheduler (see setup_morning_sync.ps1).
"""

import datetime as dt
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import server  # noqa: E402


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    cfg = server.load_settings()
    days = int(cfg.get("days_window", 30))
    limit = int(cfg.get("fetch_limit", 150))
    print(f"[{dt.datetime.now().isoformat(timespec='seconds')}] Syncing RheumHub updates (last {days} days, limit {limit})...")
    res = server.load_or_refresh_updates(days=days, limit=limit, force=True)
    count = len(res.get("items", []))
    status = "ok" if count > 0 else "empty"
    server.save_settings({
        "last_auto_sync": dt.datetime.now().astimezone().isoformat(),
        "last_auto_sync_count": count,
        "last_auto_sync_status": status,
    })
    print(f"Done: {count} items cached from {res.get('source')}")
    if res.get("errors"):
        print("Warnings:", res["errors"])


if __name__ == "__main__":
    main()
