# Reusable Python web scraper starter.
# Usage: python scraper.py --url https://example.com --out data.xlsx
# Adapta selettori/XPath al sito del cliente.

import argparse
import csv
import json
import sys
from urllib.parse import urljoin

try:
    import requests
    from bs4 import BeautifulSoup
except ImportError:
    print("Install: pip install requests beautifulsoup4", file=sys.stderr)
    sys.exit(1)

def scrape(url):
    r = requests.get(url, timeout=30, headers={"User-Agent": "Mozilla/5.0"})
    r.raise_for_status()
    soup = BeautifulSoup(r.text, "html.parser")
    rows = []
    # ---- CUSTOMIZE: replace with real selectors ----
    for item in soup.select("li, tr, .item, .card"):
        text = item.get_text(" ", strip=True)
        if text:
            rows.append({"text": text})
    # ----
    return rows

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", required=True)
    ap.add_argument("--out", default="data.csv")
    args = ap.parse_args()
    rows = scrape(args.url)
    if args.out.endswith(".json"):
        with open(args.out, "w", encoding="utf-8") as f:
            json.dump(rows, f, ensure_ascii=False, indent=2)
    else:
        with open(args.out, "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=list(rows[0].keys()) if rows else ["text"])
            w.writeheader()
            w.writerows(rows)
    print(f"Scraped {len(rows)} rows -> {args.out}")

if __name__ == "__main__":
    main()
