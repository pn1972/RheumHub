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
    "fetch_limit": 150,
    "last_auto_sync": None,
    "last_auto_sync_count": 0,
    "last_auto_sync_status": "waiting",
}
_SETTINGS_LOCK = threading.Lock()

USER_AGENT = "RheumHub/1.1 (Clinical Workstation; mailto:rheumhub-local@example.org)"

PUBMED_JOURNALS = [
    '"Ann Rheum Dis"[ta]',
    '"Arthritis Rheumatol"[ta]',
    '"Lancet Rheumatol"[ta]',
    '"Nat Rev Rheumatol"[ta]',
    '"Rheumatology (Oxford)"[ta]',
    '"RMD Open"[ta]',
    '"Arthritis Care Res (Hoboken)"[ta]',
    '"Arthritis Res Ther"[ta]',
    '"Semin Arthritis Rheum"[ta]',
    '"J Rheumatol"[ta]',
    '"Autoimmun Rev"[ta]',
    '"Clin Exp Rheumatol"[ta]',
    '"Lupus Sci Med"[ta]',
    '"Lupus"[ta]',
    '"Joint Bone Spine"[ta]',
    '"Rheumatol Adv Pract"[ta]',
    '"BMC Rheumatol"[ta]',
    '"Best Pract Res Clin Rheumatol"[ta]',
]

PUBMED_GUIDELINE_QUERY = (
    '(("N Engl J Med"[ta] OR "Lancet"[ta] OR "JAMA"[ta] OR "BMJ"[ta] OR '
    '"Ann Intern Med"[ta] OR "JAMA Intern Med"[ta]) AND '
    '(rheumatoid arthritis[tiab] OR systemic lupus[tiab] OR lupus nephritis[tiab] OR '
    'spondyloarthritis[tiab] OR ankylosing spondylitis[tiab] OR psoriatic arthritis[tiab] OR '
    'vasculitis[tiab] OR giant cell arteritis[tiab] OR polymyalgia rheumatica[tiab] OR '
    'takayasu[tiab] OR behcet[tiab] OR systemic sclerosis[tiab] OR scleroderma[tiab] OR '
    'myositis[tiab] OR dermatomyositis[tiab] OR sjogren[tiab] OR antiphospholipid[tiab] OR '
    'gout[tiab] OR "adult-onset Still"[tiab] OR ("CAR T"[tiab] AND autoimmune[tiab])))'
)

EUROPE_PMC_JOURNALS = [
    '"Annals of the rheumatic diseases"',
    '"Arthritis & rheumatology"',
    '"The Lancet. Rheumatology"',
    '"Nature reviews. Rheumatology"',
    '"Rheumatology (Oxford, England)"',
    '"RMD open"',
    '"Arthritis care & research"',
    '"Arthritis research & therapy"',
    '"Seminars in arthritis and rheumatism"',
    '"The Journal of rheumatology"',
    '"Autoimmunity reviews"',
    '"Clinical and experimental rheumatology"',
    '"Lupus science & medicine"',
    '"Lupus"',
    '"Joint bone spine"',
    '"Rheumatology advances in practice"',
    '"BMC rheumatology"',
]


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
    if re.search(r"vasculitis|arteritis|polymyalgia|\bpmr\b|\banca\b|\bgpa\b|\bmpa\b|\begpa\b|takayasu|beh[cç]et", t):
        return "Vasculitis"
    if re.search(r"systemic sclerosis|scleroderma|\bild\b|interstitial lung|myositis|dermatomyositis|sj[oö]gren", t):
        return "SSc/ILD"
    if re.search(r"\bgout\b|hyperuricemia|urate|cppd|pseudogout|calcium pyrophosphate", t):
        return "Gout"
    if re.search(r"antiphospholipid|\baps\b|anticardiolipin|beta-2-glycoprotein", t):
        return "APS"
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


def http_get(url: str, timeout: int = 18) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def http_post(url: str, data: dict, timeout: int = 24) -> bytes:
    encoded = urllib.parse.urlencode(data).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=encoded,
        headers={
            "User-Agent": USER_AGENT,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def _parse_pubmed_article(art: ET.Element) -> dict | None:
    pmid = art.findtext(".//MedlineCitation/PMID", default="").strip()
    title_el = art.find(".//Article/ArticleTitle")
    title = "".join(title_el.itertext()).strip().rstrip(".") if title_el is not None else ""
    if not title:
        return None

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
    author_nodes = art.findall(".//AuthorList/Author")
    authors = []
    for au in author_nodes[:4]:
        ln = au.findtext("LastName", "")
        ini = au.findtext("Initials", "")
        if ln:
            authors.append(f"{ln} {ini}".strip())
    author_str = ", ".join(authors)
    if len(author_nodes) > 4:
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

    return {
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
        "sources": ["PubMed"],
        "isLive": True,
    }


def fetch_pubmed_updates(days: int = 30, retmax: int = 150) -> tuple[list[dict], int]:
    """Fetch recent rheumatology articles from PubMed E-utilities with batched POST efetch."""
    days = max(1, min(365, int(days)))
    retmax = max(10, min(500, int(retmax)))
    since = (dt.date.today() - dt.timedelta(days=days)).strftime("%Y/%m/%d")
    today = (dt.date.today() + dt.timedelta(days=2)).strftime("%Y/%m/%d")
    term = f"(({' OR '.join(PUBMED_JOURNALS)}) OR {PUBMED_GUIDELINE_QUERY}) AND ({since}:{today}[dp])"

    api_key = os.environ.get("NCBI_API_KEY", "").strip()
    search_params = {
        "db": "pubmed",
        "term": term,
        "retmode": "json",
        "retmax": str(retmax),
        "sort": "pub+date",
    }
    if api_key:
        search_params["api_key"] = api_key

    data = json.loads(
        http_post("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi", search_params).decode("utf-8")
    )
    esearch = data.get("esearchresult", {})
    pmids = esearch.get("idlist", [])
    total_available = int(esearch.get("count", len(pmids)) or len(pmids))
    if not pmids:
        return [], total_available

    items: list[dict] = []
    batch_size = 80
    for idx in range(0, len(pmids), batch_size):
        chunk = pmids[idx : idx + batch_size]
        fetch_params = {"db": "pubmed", "id": ",".join(chunk), "retmode": "xml"}
        if api_key:
            fetch_params["api_key"] = api_key
        xml_bytes = http_post("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi", fetch_params, timeout=25)
        root = ET.fromstring(xml_bytes)
        for art in root.findall(".//PubmedArticle"):
            parsed = _parse_pubmed_article(art)
            if parsed:
                items.append(parsed)
        # Be polite to NCBI rate limits when fetching multiple batches without API key
        if not api_key and idx + batch_size < len(pmids):
            time.sleep(0.35)

    items.sort(key=lambda x: x.get("date", ""), reverse=True)
    return items, total_available


def fetch_europe_pmc_updates(days: int = 30, max_items: int = 150) -> tuple[list[dict], int]:
    """Fetch recent rheumatology articles from Europe PMC using cursor pagination."""
    days = max(1, min(365, int(days)))
    max_items = max(10, min(500, int(max_items)))
    since = (dt.date.today() - dt.timedelta(days=days)).isoformat()
    journal_expr = " OR ".join(f"JOURNAL:{j}" for j in EUROPE_PMC_JOURNALS)
    q = (
        f'(({journal_expr}) OR TITLE:(("ACR" OR "EULAR" OR "ASAS" OR "GRAPPA") '
        f'AND ("guideline" OR "guidelines" OR "recommendation" OR "recommendations" OR "consensus"))) '
        f"AND FIRST_PDATE:[{since} TO 2099-12-31]"
    )

    items: list[dict] = []
    cursor = "*"
    total_available = 0
    page_size = min(100, max_items)

    while len(items) < max_items:
        params = {
            "query": q,
            "format": "json",
            "pageSize": str(min(page_size, max_items - len(items))),
            "resultType": "core",
            "sort": "FIRST_PDATE_D desc",
            "cursorMark": cursor,
        }
        url = "https://www.ebi.ac.uk/europepmc/webservices/rest/search?" + urllib.parse.urlencode(params)
        payload = json.loads(http_get(url, timeout=22).decode("utf-8"))
        if total_available == 0:
            total_available = int(payload.get("hitCount", 0) or 0)
        results = payload.get("resultList", {}).get("result", [])
        if not results:
            break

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
                    "journal": r.get("journalTitle") or r.get("journalInfo", {}).get("journal", {}).get("title") or "Journal",
                    "date": r.get("firstPublicationDate") or str(r.get("pubYear", "")),
                    "doi": doi or None,
                    "pmid": pmid or None,
                    "url": link,
                    "summary": summary,
                    "implication": implication,
                    "abstract": abs_txt,
                    "sources": ["Europe PMC"],
                    "isLive": True,
                }
            )
            if len(items) >= max_items:
                break

        next_cursor = payload.get("nextCursorMark")
        if not next_cursor or next_cursor == cursor:
            break
        cursor = next_cursor

    items.sort(key=lambda x: x.get("date", ""), reverse=True)
    return items, total_available


def _norm_title(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (title or "").lower()).strip()


def merge_update_lists(pubmed_items: list[dict], epmc_items: list[dict]) -> list[dict]:
    """Merge and deduplicate articles from PubMed and Europe PMC, keeping richer abstracts."""
    merged: list[dict] = []
    by_key: dict[str, int] = {}

    for item in pubmed_items + epmc_items:
        keys = []
        if item.get("doi"):
            keys.append("doi:" + item["doi"].strip().lower())
        if item.get("pmid"):
            keys.append("pmid:" + str(item["pmid"]).strip())
        nt = _norm_title(item.get("title", ""))
        if nt:
            keys.append("title:" + nt)

        existing_idx = None
        for k in keys:
            if k in by_key:
                existing_idx = by_key[k]
                break

        if existing_idx is None:
            idx = len(merged)
            merged.append(dict(item))
            for k in keys:
                by_key[k] = idx
        else:
            cur = merged[existing_idx]
            cur_sources = list(cur.get("sources") or [])
            for s in item.get("sources") or []:
                if s not in cur_sources:
                    cur_sources.append(s)
            cur["sources"] = cur_sources

            # Prefer PubMed canonical URL when available
            if not cur.get("pmid") and item.get("pmid"):
                cur["pmid"] = item["pmid"]
                cur["url"] = item["url"]
            if not cur.get("doi") and item.get("doi"):
                cur["doi"] = item["doi"]

            # Prefer richer abstract & takeaway
            if len(item.get("abstract") or "") > len(cur.get("abstract") or ""):
                cur["abstract"] = item["abstract"]
                if item.get("summary"):
                    cur["summary"] = item["summary"]
                if item.get("implication"):
                    cur["implication"] = item["implication"]

            if not cur.get("authors") and item.get("authors"):
                cur["authors"] = item["authors"]
            if len(item.get("date") or "") > len(cur.get("date") or ""):
                cur["date"] = item["date"]

            for k in keys:
                by_key[k] = existing_idx

    merged.sort(key=lambda x: x.get("date", ""), reverse=True)
    return merged


def fetch_combined_updates(days: int = 30, limit: int = 150) -> dict:
    """Fetch concurrently from BOTH PubMed and Europe PMC and merge deduplicated results."""
    days = max(1, min(365, int(days)))
    limit = max(20, min(500, int(limit)))
    # Fetch up to `limit` per source (bounded) so merged coverage stays rich even with overlap
    per_source_limit = min(400, max(limit, 100))

    pubmed_items: list[dict] = []
    epmc_items: list[dict] = []
    pubmed_total = 0
    epmc_total = 0
    errors: list[str] = []

    def run_pubmed():
        nonlocal pubmed_items, pubmed_total
        try:
            pubmed_items, pubmed_total = fetch_pubmed_updates(days=days, retmax=per_source_limit)
        except Exception as exc:
            errors.append(f"PubMed: {exc}")

    def run_epmc():
        nonlocal epmc_items, epmc_total
        try:
            epmc_items, epmc_total = fetch_europe_pmc_updates(days=days, max_items=per_source_limit)
        except Exception as exc:
            errors.append(f"EuropePMC: {exc}")

    t1 = threading.Thread(target=run_pubmed)
    t2 = threading.Thread(target=run_epmc)
    t1.start()
    t2.start()
    t1.join()
    t2.join()

    merged = merge_update_lists(pubmed_items, epmc_items)
    truncated = len(merged) > limit
    if truncated:
        merged = merged[:limit]

    active_sources = []
    if pubmed_items:
        active_sources.append("PubMed")
    if epmc_items:
        active_sources.append("Europe PMC")
    source_label = " + ".join(active_sources) + " (Live Merged)" if active_sources else "Unavailable (use curated fallback)"

    return {
        "source": source_label,
        "days": days,
        "limit": limit,
        "items": merged,
        "stats": {
            "pubmedCount": len(pubmed_items),
            "pubmedTotal": pubmed_total,
            "europePmcCount": len(epmc_items),
            "europePmcTotal": epmc_total,
            "mergedCount": len(merged),
            "truncated": truncated,
        },
        "errors": errors,
    }


def load_or_refresh_updates(days: int = 30, force: bool = False, limit: int = 150) -> dict:
    CACHE_DIR.mkdir(exist_ok=True)
    days = max(1, min(365, int(days)))
    limit = max(20, min(500, int(limit)))
    cache_key = f"days_{days}_limit_{limit}"
    now = dt.datetime.now(dt.timezone.utc).timestamp()

    if not force and CACHE_FILE.exists():
        try:
            cache = json.loads(CACHE_FILE.read_text(encoding="utf-8"))
            entry = cache.get(cache_key)
            if entry and (now - entry.get("ts", 0) < CACHE_TTL_SECONDS) and entry.get("items"):
                return entry
        except Exception:
            pass

    result = fetch_combined_updates(days=days, limit=limit)
    payload = {
        "ts": now,
        "fetchedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        **result,
    }

    if payload["items"]:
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
        for k in ("auto_sync_enabled", "auto_sync_time", "days_window", "fetch_limit",
                  "last_auto_sync", "last_auto_sync_count", "last_auto_sync_status"):
            if k in updates:
                cur[k] = updates[k]
        # Validate HH:MM
        t_str = str(cur.get("auto_sync_time", "07:00")).strip()
        if not re.match(r"^([01]\d|2[0-3]):[0-5]\d$", t_str):
            cur["auto_sync_time"] = "07:00"
        cur["auto_sync_enabled"] = bool(cur.get("auto_sync_enabled", True))
        try:
            cur["days_window"] = max(1, min(365, int(cur.get("days_window", 30))))
        except Exception:
            cur["days_window"] = 30
        try:
            cur["fetch_limit"] = max(20, min(500, int(cur.get("fetch_limit", 150))))
        except Exception:
            cur["fetch_limit"] = 150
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
                res = load_or_refresh_updates(
                    days=int(cfg.get("days_window", 30)),
                    limit=int(cfg.get("fetch_limit", 150)),
                    force=True,
                )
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
        ".png": "image/png",
        ".webmanifest": "application/manifest+json; charset=utf-8",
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
            try:
                limit = int(qs.get("limit", [str(load_settings().get("fetch_limit", 150))])[0])
            except ValueError:
                limit = 150
            force = qs.get("refresh", ["0"])[0] in ("1", "true", "yes")
            payload = load_or_refresh_updates(days=days, force=force, limit=limit)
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
                k: body[k] for k in ("auto_sync_enabled", "auto_sync_time", "days_window", "fetch_limit") if k in body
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
