"""Step 1: fetch a ynk-techusa.com article and save it as clean JSON.

Usage:
    python pipeline/fetch_article.py https://ynk-techusa.com/latest/<slug> --reel <reel-id>
    python pipeline/fetch_article.py <slug> --reel <reel-id>
    python pipeline/fetch_article.py <slug> --reel <reel-id> --local path/to/ynk-techusa   (read from a repo clone)

ynk-techusa.com is a React app, so the article text is not in the page HTML.
Each article is published as JSON at /intelligence/articles/<slug>/{meta,en}.json,
which is what this script reads. Any other URL falls back to plain HTML extraction.

Writes public/reels/<reel-id>/article.json
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

import requests

SITE = "https://ynk-techusa.com"
ROOT = Path(__file__).resolve().parent.parent
UA = {"User-Agent": "ynk-reels/0.1 (+article-to-reel)"}


def slug_from(arg: str) -> str | None:
    if not arg.startswith("http"):
        return arg.strip("/")
    u = urlparse(arg)
    if "ynk-techusa.com" not in u.netloc:
        return None
    m = re.search(r"/(?:latest|intelligence/articles)/([a-z0-9-]+)", u.path)
    return m.group(1) if m else None


def blocks_to_text(blocks: list[dict]) -> tuple[str, list[list[list[str]]]]:
    """Flatten the site's block format into readable markdown plus a list of tables."""
    out, tables = [], []
    for b in blocks:
        t = b.get("type")
        if t in ("h2", "h3"):
            out.append(("## " if t == "h2" else "### ") + b.get("text", ""))
        elif t == "p":
            out.append(b.get("text", ""))
        elif t == "table":
            rows = b.get("rows", [])
            tables.append(rows)
            out.append("\n".join(" | ".join(r) for r in rows))
        elif t == "img":
            out.append(f"[Figure: {b.get('caption') or b.get('alt', '')}]")
        elif t in ("ul", "ol"):
            out.extend("- " + (i.get("text", "") if isinstance(i, dict) else str(i)) for i in b.get("items", []))
    return "\n\n".join(x for x in out if x), tables


def load_site_article(slug: str, local: Path | None) -> dict:
    if local:
        base = local / "ynk-react" / "public" / "intelligence" / "articles" / slug
        meta = json.loads((base / "meta.json").read_text(encoding="utf-8"))
        en = json.loads((base / "en.json").read_text(encoding="utf-8"))
    else:
        base = f"{SITE}/intelligence/articles/{slug}"
        meta = requests.get(f"{base}/meta.json", headers=UA, timeout=30).json()
        en = requests.get(f"{base}/en.json", headers=UA, timeout=30).json()
    text, tables = blocks_to_text(en.get("blocks", []))
    sources = []
    for b in en.get("blocks", []):
        if b.get("type") == "ul":
            for i in b.get("items", []):
                for r in i.get("runs", []) if isinstance(i, dict) else []:
                    if r.get("href"):
                        sources.append({"label": r.get("text", ""), "url": r["href"]})
    return {
        "slug": slug,
        "url": f"{SITE}/latest/{slug}",
        "title": en.get("title", ""),
        "summary": en.get("summary", ""),
        "type": meta.get("type", "analysis"),
        "date": meta.get("date", ""),
        "text": text,
        "tables": tables,
        "sources": sources,
    }


def load_html_article(url: str) -> dict:
    from bs4 import BeautifulSoup

    html = requests.get(url, headers=UA, timeout=30).text
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "nav", "footer", "header"]):
        tag.decompose()
    main = soup.find("article") or soup.find("main") or soup.body
    paras = [p.get_text(" ", strip=True) for p in main.find_all(["h1", "h2", "h3", "p", "li"])]
    title = (soup.find("h1") or soup.title or soup).get_text(strip=True)
    return {"slug": "", "url": url, "title": title, "summary": "", "type": "analysis", "date": "",
            "text": "\n\n".join(p for p in paras if p), "tables": [], "sources": []}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("article", help="Article URL or slug")
    ap.add_argument("--reel", required=True, help="Reel id, e.g. lobito-corridor (folder under public/reels)")
    ap.add_argument("--local", type=Path, help="Read from a local clone of the ynk-techusa repo instead of the web")
    args = ap.parse_args()

    slug = slug_from(args.article)
    article = load_site_article(slug, args.local) if slug else load_html_article(args.article)
    if not article["text"].strip():
        sys.exit("No article text found. Check the URL or slug.")

    out = ROOT / "public" / "reels" / args.reel / "article.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(article, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Saved {out} ({len(article['text'].split())} words): {article['title']}")


if __name__ == "__main__":
    main()
