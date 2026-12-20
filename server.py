#!/usr/bin/env python3
"""
RheumHub Local Server (Zero external dependencies - Python 3 stdlib only)
Serves the static web app and provides /api/updates backed by live PubMed E-utilities + Europe PMC.
"""

from __future__ import annotations

import datetime as dt
import json
import os
import re
import sys
import threading
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
CACHE_DIR = ROOT_DIR / ".cache"
CACHE_FILE = CACHE_DIR / "updates_cache.json"
SETTINGS_FILE = CACHE_DIR / "settings.json"
CACHE_TTL_SECONDS = 6 * 3600  # 6 hours
PORT = int(os.environ.get("PORT", "8765"))

DEFAULT_SETTINGS = {
    "auto_sync_enabled": True,
    "auto_sync_time": "07:00",  # HH:MM (local time)
    "days_window": 30,
    "last_auto_sync": None,
    "last_auto_sync_count": 0,
    "last_auto_sync_status": "waiting",
}
_SETTINGS_LOCK = threading.Lock()

USER_AGENT = "RheumHub/1.0 (Clinical Workstation; mailto:rheumhub-local@example.org)"

PUBMED_JOURNALS = [
    '"Ann Rheum Dis"[ta]',
    '"Arthritis Rheumatol"[ta]',
    '"Lancet Rheumatol"[ta]',
    '"Rheumatology (Oxford)"[ta]',
    '"RMD Open"[ta]',
    '"Semin Arthritis Rheum"[ta]',
    '"J Rheumatol"[ta]',
]

PUBMED_GUIDELINE_QUERY = (
    '(("N Engl J Med"[ta] OR "Lancet"[ta] OR "JAMA"[ta]) AND '
    '(rheumatoid arthritis[ti] OR systemic lupus[ti] OR lupus nephritis[ti] OR '
    'spondyloarthritis[ti] OR psoriatic arthritis[ti] OR vasculitis[ti] OR '
    'systemic sclerosis[ti] OR myositis[ti] OR gout[ti] OR "CAR T"[ti]))'
)


def classify_topic(text: str) -> str:
    t = text.lower()
    if re.search(r"\bcar[\s-]?t\b|cellular therapy|bispecific|t-cell engager", t):
        return "CAR-T"
    if re.search(r"\blupus\b|\bsle\b|lupus nephritis", t):
        return "SLE"
    if re.search(r"rheumatoid arthritis|\bra\b", t):
        return "RA"
    if re.search(r"spondyloarthritis|psoriatic arthritis|\baxspa\b|\bpsa\b|ankylosing spondylitis", t):
        return "SpA"
    if re.search(r"vasculitis|arteritis|polymyalgia|\bpmr\b|\banca\b|\bgpa\b|\bmpa\b|\begpa\b|takayasu", t):
        return "Vasculitis"
    if re.search(r"systemic sclerosis|scleroderma|\bild\b|interstitial lung|myositis|sjögren|sjogren", t):
        return "SSc/ILD"
    return "Other"


def classify_type(title: str, pub_types: list[str]) -> str:
    joined = (title + " " + " ".join(pub_types)).lower()
    if re.search(r"guideline|recommendation|consensus|points to consider|practice guideline", joined):
        return "guideline"
    if re.search(r"randomized|randomised|phase 3|phase 2|clinical trial|placebo-controlled|double-blind", joined):
        return "trial"
    if re.search(r"systematic review|meta-analysis|\breview\b", joined):
        return "review"
    return "article"


def extract_takeaway(abstract_sections: list[tuple[str, str]]) -> tuple[str, str]:
    """Extract concise result/conclusion summary sentences from a PubMed abstract."""
    if not abstract_sections:
        return (
            "คลิก 'เปิดอ่านต้นทาง' เพื่อดูบทคัดย่อและรายละเอียดฉบับเต็มจากวารสาร",
            "",
        )

    labeled = {lbl.strip().lower(): txt.strip() for lbl, txt in abstract_sections if txt.strip()}
    full_text = " ".join(txt.strip() for _, txt in abstract_sections if txt.strip())
    full_text = re.sub(r"\s+", " ", full_text)

    summary = ""
    implication = ""

    for key, val in labeled.items():
        if not summary and any(k in key for k in ("result", "finding")):
            summary = val
        elif not implication and any(k in key for k in ("conclusion", "interpretation", "clinical relevance")):
            implication = val

    if not summary:
        sentences = re.split(r"(?<=[.!?])\s+", full_text)
        summary = sentences[0] if sentences else full_text
        if len(sentences) > 1 and not implication:
            implication = sentences[-1]

    if len(summary) > 340:
        summary = summary[:337].rsplit(" ", 1)[0] + "…"
    if len(implication) > 240:
        implication = implication[:237].rsplit(" ", 1)[0] + "…"

    return summary, implication


def http_get(url: str, timeout: int = 12) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_pubmed_updates(days: int = 30, retmax: int = 24) -> list[dict]:
    days = max(1, min(365, days))
    since = (dt.date.today() - dt.timedelta(days=days)).strftime("%Y/%m/%d")
    today = (dt.date.today() + dt.timedelta(days=2)).strftime("%Y/%m/%d")
    term = f"(({' OR '.join(PUBMED_JOURNALS)}) OR {PUBMED_GUIDELINE_QUERY}) AND ({since}:{today}[dp])"

    esearch_url = (
        "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?"
        + urllib.parse.urlencode(
            {"db": "pubmed", "term": term, "retmode": "json", "retmax": retmax, "sort": "pub+date"}
        )
    )
    data = json.loads(http_get(esearch_url).decode("utf-8"))
    pmids = data.get("esearchresult", {}).get("idlist", [])
    if not pmids:
        return []

    efetch_url = (
        "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?"
        + urllib.parse.urlencode({"db": "pubmed", "id": ",".join(pmids), "retmode": "xml"})
    )
    xml_bytes = http_get(efetch_url, timeout=18)
    root = ET.fromstring(xml_bytes)

    items: list[dict] = []
    for art in root.findall(".//PubmedArticle"):
        pmid = art.findtext(".//MedlineCitation/PMID", default="").strip()
        title_el = art.find(".//Article/ArticleTitle")
        title = "".join(title_el.itertext()).strip().rstrip(".") if title_el is not None else ""
        if not title:
            continue

        journal = (
            art.findtext(".//Journal/Title")
            or art.findtext(".//MedlineJournalInfo/MedlineTA")
            or "Journal"
        ).strip()

        # Publication date
        pub_date_el = art.find(".//Article/ArticleDate")
        if pub_date_el is not None:
            y = pub_date_el.findtext("Year", "")
            m = pub_date_el.findtext("Month", "01").zfill(2)
            d = pub_date_el.findtext("Day", "01").zfill(2)
            date_str = f"{y}-{m}-{d}" if y else ""
        else:
            pd = art.find(".//JournalIssue/PubDate")
            y = pd.findtext("Year", "") if pd is not None else ""
            m_raw = pd.findtext("Month", "01") if pd is not None else "01"
            month_map = {
                "jan": "01", "feb": "02", "mar": "03", "apr": "04",
                "may": "05", "jun": "06", "jul": "07", "aug": "08",
                "sep": "09", "oct": "10", "nov": "11", "dec": "12",
            }
            m = month_map.get(m_raw.lower()[:3], m_raw.zfill(2) if m_raw.isdigit() else "01")
            d = (pd.findtext("Day", "01") if pd is not None else "01").zfill(2)
            date_str = f"{y}-{m}-{d}" if y else ""

        # Authors
        authors = []
        for au in art.findall(".//AuthorList/Author")[:4]:
            ln = au.findtext("LastName", "")
            ini = au.findtext("Initials", "")
            if ln:
                authors.append(f"{ln} {ini}".strip())
        author_str = ", ".join(authors)
        if len(art.findall(".//AuthorList/Author")) > 4:
            author_str += ", et al."

        # DOI
        doi = ""
        for aid in art.findall(".//PubmedData/ArticleIdList/ArticleId"):
            if aid.attrib.get("IdType") == "doi" and aid.text:
                doi = aid.text.strip()
                break

        # Publication types
        pub_types = [pt.text.strip() for pt in art.findall(".//PublicationTypeList/PublicationType") if pt.text]

        # Abstract
        abs_sections: list[tuple[str, str]] = []
        for ab in art.findall(".//Abstract/AbstractText"):
            lbl = ab.attrib.get("Label", "")
            txt = "".join(ab.itertext()).strip()
            if txt:
                abs_sections.append((lbl, txt))
        full_abs = "\n".join(f"{l}: {t}" if l else t for l, t in abs_sections)
        summary, implication = extract_takeaway(abs_sections)

        items.append(
            {
                "id": f"pmid_{pmid}",
                "type": classify_type(title, pub_types),
                "topic": classify_topic(title + " " + full_abs),
                "title": title,
                "authors": author_str,
                "journal": journal,
                "date": date_str,
                "doi": doi or None,
                "pmid": pmid or None,
                "url": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/" if pmid else (f"https://doi.org/{doi}" if doi else ""),
                "summary": summary,
                "implication": implication,
                "abstract": full_abs,
                "isLive": True,
            }
        )

    items.sort(key=lambda x: x.get("date", ""), reverse=True)
    return items


def fetch_europe_pmc_updates(days: int = 30, page_size: int = 20) -> list[dict]:
    since = (dt.date.today() - dt.timedelta(days=days)).isoformat()
    q = (
        '(JOURNAL:"Annals of the rheumatic diseases" OR JOURNAL:"Arthritis & rheumatology" '
        'OR JOURNAL:"The Lancet. Rheumatology" OR JOURNAL:"Rheumatology (Oxford, England)" '
        'OR JOURNAL:"RMD open") AND FIRST_PDATE:[' + since + " TO 2099-12-31]"
    )
    url = (
        "https://www.ebi.ac.uk/europepmc/webservices/rest/search?"
        + urllib.parse.urlencode(
            {"query": q, "format": "json", "pageSize": page_size, "resultType": "core", "sort": "FIRST_PDATE_D desc"}
        )
    )
    payload = json.loads(http_get(url).decode("utf-8"))
    results = payload.get("resultList", {}).get("result", [])
    items = []
    for r in results:
        title = (r.get("title") or "").rstrip(".")
        if not title:
            continue
        abs_txt = re.sub(r"<[^>]+>", " ", r.get("abstractText") or "")
        summary, implication = extract_takeaway([("", abs_txt)] if abs_txt else [])
        pmid = r.get("pmid")
        doi = r.get("doi")
        link = (
            f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/"
            if pmid
            else (f"https://doi.org/{doi}" if doi else f"https://europepmc.org/article/{r.get('source')}/{r.get('id')}")
        )
        items.append(
            {
                "id": f"epmc_{pmid or doi or r.get('id')}",
                "type": classify_type(title, [r.get("pubType", "")]),
                "topic": classify_topic(title + " " + abs_txt),
                "title": title,
                "authors": r.get("authorString", ""),
                "journal": r.get("journalTitle") or "Journal",
                "date": r.get("firstPublicationDate") or str(r.get("pubYear", "")),
                "doi": doi,
                "pmid": pmid,
                "url": link,
                "summary": summary,
                "implication": implication,
                "abstract": abs_txt,
                "isLive": True,
            }
        )
    return items


def load_or_refresh_updates(days: int = 30, force: bool = False) -> dict:
    CACHE_DIR.mkdir(exist_ok=True)
    cache_key = f"days_{days}"
    now = dt.datetime.now(dt.timezone.utc).timestamp()

    if not force and CACHE_FILE.exists():
        try:
            cache = json.loads(CACHE_FILE.read_text(encoding="utf-8"))
            entry = cache.get(cache_key)
            if entry and (now - entry.get("ts", 0) < CACHE_TTL_SECONDS) and entry.get("items"):
                return entry
        except Exception:
            pass

    source = "PubMed E-utilities (Live)"
    items: list[dict] = []
    errors: list[str] = []

    try:
        items = fetch_pubmed_updates(days=days)
    except Exception as exc:
        errors.append(f"PubMed: {exc}")

    if not items:
        try:
            items = fetch_europe_pmc_updates(days=days)
            source = "Europe PMC (Live)"
        except Exception as exc:
            errors.append(f"EuropePMC: {exc}")

    payload = {
        "ts": now,
        "fetchedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": source if items else "Unavailable (use curated fallback)",
        "days": days,
        "items": items,
        "errors": errors,
    }

    if items:
        try:
            cache = json.loads(CACHE_FILE.read_text(encoding="utf-8")) if CACHE_FILE.exists() else {}
            cache[cache_key] = payload
            CACHE_FILE.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
        except Exception:
            pass

    return payload


def load_settings() -> dict:
    with _SETTINGS_LOCK:
        if SETTINGS_FILE.exists():
            try:
                saved = json.loads(SETTINGS_FILE.read_text(encoding="utf-8"))
                return {**DEFAULT_SETTINGS, **saved}
            except Exception:
                pass
        return dict(DEFAULT_SETTINGS)


def save_settings(updates: dict) -> dict:
    CACHE_DIR.mkdir(exist_ok=True)
    with _SETTINGS_LOCK:
        cur = dict(DEFAULT_SETTINGS)
        if SETTINGS_FILE.exists():
            try:
                cur.update(json.loads(SETTINGS_FILE.read_text(encoding="utf-8")))
            except Exception:
                pass
        for k in ("auto_sync_enabled", "auto_sync_time", "days_window",
                  "last_auto_sync", "last_auto_sync_count", "last_auto_sync_status"):
            if k in updates:
                cur[k] = updates[k]
        # Validate HH:MM
        t_str = str(cur.get("auto_sync_time", "07:00")).strip()
        if not re.match(r"^([01]\d|2[0-3]):[0-5]\d$", t_str):
            cur["auto_sync_time"] = "07:00"
        cur["auto_sync_enabled"] = bool(cur.get("auto_sync_enabled", True))
        try:
            cur["days_window"] = max(1, min(90, int(cur.get("days_window", 30))))
        except Exception:
            cur["days_window"] = 30
        SETTINGS_FILE.write_text(json.dumps(cur, ensure_ascii=False, indent=2), encoding="utf-8")
        return cur


def compute_next_run_iso(time_hhmm: str) -> str:
    now = dt.datetime.now().astimezone()
    hh, mm = [int(x) for x in time_hhmm.split(":")]
    candidate = now.replace(hour=hh, minute=mm, second=0, microsecond=0)
    if candidate <= now:
        candidate += dt.timedelta(days=1)
    return candidate.isoformat()


def scheduler_status() -> dict:
    cfg = load_settings()
    return {
        **cfg,
        "next_auto_sync": compute_next_run_iso(cfg["auto_sync_time"]) if cfg["auto_sync_enabled"] else None,
        "task_script": str(ROOT_DIR / "setup_morning_sync.ps1"),
    }


def _morning_scheduler_loop(stop_event: threading.Event):
    last_fired_date = None
    while not stop_event.wait(25):
        cfg = load_settings()
        if not cfg.get("auto_sync_enabled"):
            continue
        now = dt.datetime.now()
        today_key = now.strftime("%Y-%m-%d")
        target = cfg.get("auto_sync_time", "07:00")
        if now.strftime("%H:%M") == target and last_fired_date != today_key:
            last_fired_date = today_key
            try:
                res = load_or_refresh_updates(days=int(cfg.get("days_window", 30)), force=True)
                count = len(res.get("items", []))
                save_settings({
                    "last_auto_sync": dt.datetime.now().astimezone().isoformat(),
                    "last_auto_sync_count": count,
                    "last_auto_sync_status": "ok" if count > 0 else "empty",
                })
                print(f"[AutoSync {target}] Fetched {count} rheumatology updates.")
            except Exception as exc:
                save_settings({
                    "last_auto_sync": dt.datetime.now().astimezone().isoformat(),
                    "last_auto_sync_status": f"error: {exc}",
                })
                print(f"[AutoSync {target}] Error: {exc}")


class RheumHubHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".html": "text/html; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json({"ok": True, "service": "RheumHub"})
            return

        if parsed.path == "/api/schedule":
            self._send_json(scheduler_status())
            return

        if parsed.path == "/api/updates":
            qs = urllib.parse.parse_qs(parsed.query)
            try:
                days = int(qs.get("days", ["30"])[0])
            except ValueError:
                days = 30
            force = qs.get("refresh", ["0"])[0] in ("1", "true", "yes")
            payload = load_or_refresh_updates(days=days, force=force)
            self._send_json(payload)
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/schedule":
            length = int(self.headers.get("Content-Length", "0") or "0")
            raw = self.rfile.read(min(length, 8192)) if length > 0 else b"{}"
            try:
                body = json.loads(raw.decode("utf-8"))
            except Exception:
                self._send_json({"ok": False, "error": "Invalid JSON"}, status=400)
                return
            save_settings({
                k: body[k] for k in ("auto_sync_enabled", "auto_sync_time", "days_window") if k in body
            })
            self._send_json({"ok": True, **scheduler_status()})
            return
        self._send_json({"ok": False, "error": "Not found"}, status=404)

    def _send_json(self, obj: dict, status: int = 200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    stop_event = threading.Event()
    sched_thread = threading.Thread(target=_morning_scheduler_loop, args=(stop_event,), daemon=True)
    sched_thread.start()
    cfg = scheduler_status()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), RheumHubHandler)
    print(f"RheumHub running at http://localhost:{PORT}")
    if cfg["auto_sync_enabled"]:
        print(f"Daily auto-sync enabled at {cfg['auto_sync_time']} (next: {cfg['next_auto_sync']})")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down...")
    finally:
        stop_event.set()
        server.server_close()


if __name__ == "__main__":
    main()
