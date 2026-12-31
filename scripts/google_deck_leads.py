#!/usr/bin/env python3
"""
google_deck_leads.py — build a real deck-contractor outreach batch for DeckFlip.

Uses the same headless Chromium technique as clipfactory/reviews.py (Playwright,
no Google Places API key needed). Loads the Google Maps search results page for
"deck builder <city>" and reads the result feed, then opens each place for the
phone number and website.

Output:
  ../leads/deck_builders_<city>.csv
  ../leads/deck_builders_prospects.csv   (merged)

Usage:
  python3 google_deck_leads.py --cities "Phoenix AZ,Charlotte NC" --limit 12
"""
import argparse, csv, os, re, sys, time

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "clipfactory"))
from reviews import _exe, UA  # noqa: E402

PHONE_RE = re.compile(r"\+?1?[-.\s(]*\d{3}[-.\s)]*\d{3}[-.\s]*\d{4}")


def clean(s):
    return re.sub(r"\s+", " ", (s or "")).strip()


def scrape(city, limit, headless=True):
    from playwright.sync_api import sync_playwright
    exe = _exe()
    if not exe:
        raise RuntimeError("No Chromium binary found")
    query = f"deck builder {city}"
    results = []
    with sync_playwright() as p:
        b = p.chromium.launch(headless=headless, executable_path=exe,
                              args=["--no-sandbox", "--disable-gpu"])
        ctx = b.new_context(user_agent=UA, locale="en-US",
                             viewport={"width": 1400, "height": 1000})
        pg = ctx.new_page()
        url = "https://www.google.com/maps/search/" + query.replace(" ", "+")
        pg.goto(url, timeout=60000)
        pg.wait_for_timeout(4000)
        # Google consent wall
        for sel in ('button[aria-label*="Accept all"]',
                    'button:has-text("Accept all")',
                    'button:has-text("Reject all")',
                    'button#L2AGLb'):
            try:
                btn = pg.locator(sel).first
                if btn.count() and btn.is_visible():
                    btn.click(timeout=3000)
                    pg.wait_for_timeout(2500)
                    break
            except Exception:
                continue
        pg.wait_for_timeout(2000)

        cards = pg.locator('div[role="article"]')
        seen = set()
        for _ in range(5):
            n = cards.count()
            for i in range(min(n, 40)):
                card = cards.nth(i)
                name = ""
                try:
                    links = card.locator('a[aria-label]')
                    for j in range(links.count()):
                        lab = (links.nth(j).get_attribute("aria-label") or "").strip()
                        if lab and not lab.startswith("Visit ") and "," not in lab[:1]:
                            name = lab
                            break
                except Exception:
                    name = ""
                if not name:
                    try:
                        name = clean(card.locator("h4").first.inner_text(timeout=1500))
                    except Exception:
                        name = ""
                if not name or name in seen:
                    continue
                seen.add(name)
                rating = ""
                reviews = ""
                address = ""
                href = ""
                try:
                    href = card.locator('a[href*="/maps/place/"]').first.get_attribute("href") or ""
                    txt = clean(card.inner_text(timeout=2500))
                    m = re.search(r"(\d\.\d)\s*\((\d+)\)", txt)
                    if m:
                        rating, reviews = m.group(1), m.group(2)
                    m2 = re.search(r"(\d[\d,]*\s+[A-Za-z0-9 .'-]{2,40}\s+(?:St|Ave|Rd|Blvd|Way|Ln|Dr|Ct|Pl|Pkwy|Hwy|Loop)\b[^\n]{0,60})", txt)
                    if m2:
                        address = clean(m2.group(1))[:120]
                except Exception:
                    pass
                phone = ""
                website = ""
                if href:
                    place_page = ctx.new_page()
                    try:
                        place_page.goto(href, timeout=30000, wait_until="domcontentloaded")
                        place_page.wait_for_timeout(3000)
                        body = clean(place_page.locator("body").inner_text(timeout=5000))[:5000]
                        m = PHONE_RE.search(body)
                        if m:
                            phone = m.group(0).strip()
                        site = place_page.locator('a[data-itemid*="authority"]')
                        if site.count():
                            website = site.first.get_attribute("href") or ""
                        place_page.close()
                    except Exception:
                        pass
                results.append({
                    "niche": "deck_builder",
                    "city": city.title(),
                    "name": name,
                    "phone": phone,
                    "email": "",
                    "website": website,
                    "facebook": "",
                    "street": address,
                    "addr_city": city.title(),
                    "rating": rating,
                    "review_count": reviews,
                    "maps_url": href,
                })
                print(f"  [{len(results)}] {name} | {phone} | {website} | {address}", file=sys.stderr)
                if len(results) >= limit:
                    break
            if len(results) >= limit:
                break
            pg.mouse.wheel(0, 2000)
            pg.wait_for_timeout(2500)
        b.close()
    return results


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cities", default="Phoenix AZ,Charlotte NC")
    ap.add_argument("--limit", type=int, default=10)
    ap.add_argument("--out", default=None)
    a = ap.parse_args()

    leads_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "leads")
    os.makedirs(leads_dir, exist_ok=True)
    all_rows = []
    for city in [c.strip() for c in a.cities.split(",") if c.strip()]:
        print(f"== {city}", file=sys.stderr)
        rows = []
        try:
            rows = scrape(city, a.limit)
        except Exception as exc:  # noqa: BLE001
            print(f"  city failed (partial results kept): {exc}", file=sys.stderr)
        all_rows.extend(rows)
        slug = city.lower().replace(" ", "_")
        fields = ["niche", "city", "name", "phone", "email", "website", "facebook", "street",
                  "addr_city", "rating", "review_count", "maps_url"]
        with open(os.path.join(leads_dir, f"deck_builders_{slug}.csv"), "w", newline="") as f:
            w = csv.DictWriter(f, fieldnames=fields)
            w.writeheader()
            for r in rows:
                w.writerow({k: r.get(k, "") for k in fields})
        print(f"  {city}: {len(rows)} prospects written", file=sys.stderr)

    out = a.out or os.path.join(leads_dir, "deck_builders_prospects.csv")
    fields = ["niche", "city", "name", "phone", "email", "website", "facebook", "street",
              "addr_city", "rating", "review_count", "maps_url"]
    with open(out, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        for r in all_rows:
            w.writerow({k: r.get(k, "") for k in fields})

    contactable = sum(1 for r in all_rows if r["email"] or r["phone"] or r["website"])
    print(f"prospects {len(all_rows)} | contactable {contactable} "
          f"(phone {sum(1 for r in all_rows if r['phone'])}, web {sum(1 for r in all_rows if r['website'])}) -> {out}")


if __name__ == "__main__":
    main()
