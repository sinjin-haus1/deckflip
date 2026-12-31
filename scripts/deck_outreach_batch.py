#!/usr/bin/env python3
"""
deck_outreach_batch.py — turn the deck-builder prospect list into a mail-ready
outreach batch using DeckFlip's launch copy (repo LAUNCH.md, section 4).

Output:
  ../leads/emails_deck_builders.txt   one personalised Email 1 per prospect
  ../leads/outreach_deck_builders.csv mail-merge rows

Usage:
  python3 deck_outreach_batch.py --csv ../leads/deck_builders_prospects.csv
"""
import argparse, csv, os, re

LEADS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "leads")

EMAIL_1 = """Hi {contact} team,

I noticed {name} posts great deck builds - the composite projects in {city} look sharp.

Small thing: those before/afters usually stop at a photo. Two minutes of footage and you'd have a
video that runs itself on TikTok and Reels, and "deck makeover before and after" is pulling 10.5M
views on YouTube right now.

I built DeckFlip for exactly this. You upload the before/after, it makes the vertical video with the
caption and hashtags, and it can post for you.

Want me to make one free for {city} so you can see if it holds up?

- Sinjin
DeckFlip

"""


def clean_street(raw):
    """Maps cards append 'Closed | Opens 8 AM | Website | Direct' - drop that."""
    text = re.sub(r"\s*(Closed|Open\b.*|Opens\b.*|Website|Direct\w*|Directions)\s*", " ", raw or "")
    text = re.sub(r"\s+", " ", text).strip(" ·,|")
    return text[:120]


def contact_name(company):
    """Salutation target - company name works better than a guessed first name."""
    return company.strip() or "there"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", default=os.path.join(LEADS, "deck_builders_prospects.csv"))
    a = ap.parse_args()

    with open(a.csv, newline="") as f:
        rows = list(csv.DictReader(f))
    rows = [r for r in rows if (r.get("phone") or r.get("website") or r.get("email"))]

    txt_path = os.path.join(LEADS, "emails_deck_builders.txt")
    csv_path = os.path.join(LEADS, "outreach_deck_builders.csv")
    with open(txt_path, "w") as tf, open(csv_path, "w", newline="") as cf:
        w = csv.DictWriter(cf, fieldnames=["niche", "name", "contact", "email", "phone", "website",
                                          "street", "city", "rating", "review_count", "maps_url", "status"])
        w.writeheader()
        tf.write(f"# {len(rows)} deck builders - DeckFlip Email 1 (pattern interrupt)\n\n")
        for i, r in enumerate(rows, 1):
            company = r.get("name", "").strip()
            if not company:
                continue
            city = (r.get("addr_city") or r.get("city") or "").strip()
            street = clean_street(r.get("street", ""))
            contact = contact_name(company)
            body = EMAIL_1.format(contact=contact, name=company, city=city or "your area")
            tf.write("=" * 70 + "\n")
            tf.write(f"TO: {company} {r.get('email', '')}\n".replace("  ", " "))
            tf.write(f"PHONE: {r.get('phone', '')}\n")
            tf.write(f"WEB: {r.get('website', '')}\n")
            tf.write(f"ADDRESS: {street}\n")
            tf.write(f"MAPS: {r.get('maps_url', '')}\n")
            tf.write("-" * 70 + "\n")
            tf.write(body)
            w.writerow({"niche": "deck_builder", "name": company, "contact": contact,
                        "email": r.get("email", ""), "phone": r.get("phone", ""),
                        "website": r.get("website", ""), "street": street, "city": city,
                        "rating": r.get("rating", ""), "review_count": r.get("review_count", ""),
                        "maps_url": r.get("maps_url", ""), "status": "ready"})
    print(f"{len(rows)} prospects -> {txt_path} and {csv_path}")


if __name__ == "__main__":
    main()
