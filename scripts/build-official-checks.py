#!/usr/bin/env python3
"""Generate the static, linkable evidence subset from the catalog, without network access."""
import argparse
import csv
import io
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
def safe(value):
    try:
        u=urlsplit(value)
        return value if u.scheme=="https" and u.hostname and not u.username and not u.password else ""
    except ValueError:
        return ""
def link(label, val):
    return f'<a href="{escape(safe(val), quote=True)}">{escape(label)}</a>' if safe(val) else escape(label) + " (not linked)"
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true")
    args=parser.parse_args()
    with (ROOT/"directories.csv").open(encoding="utf-8",newline="") as f:
        reader=csv.DictReader(f)
        rows=list(reader)
        fields=reader.fieldnames
    official=sorted((r for r in rows if r["review_status"]=="official-checked"),key=lambda r:(r["platform"].lower(),r["domain"]))
    cards=[]
    for r in official:
        details=" · ".join([r["audience"],r["submission_method"]])
        links=link("Submission route",r["submission_url"])
        if r["official_source"]!=r["submission_url"]:
            links+=" · "+link("Official rules",r["official_source"])
        cards.append(f"""<article id="{escape(r['channel_id'],quote=True)}"><h2>{escape(r['platform'])}</h2><p class="muted">{escape(r['domain'])} · {escape(details)}</p>
<p><strong>Free route:</strong> {escape(r['free_route'])}<br><strong>Badge:</strong> {escape(r['badge_condition'])}<br><strong>Official source checked:</strong> {escape(r['checked_on'] or 'Date not recorded')}</p><p>{links}</p></article>""")
    counts=f"{len(official)} official-source checks out of {len(rows):,} public channel records"
    page=f"""<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Official-source checks | Free Website Submission Directory</title>
<meta name="description" content="A dated list of website submission platforms whose public official rules have been checked. Free routes, badge requirements and source links.">
<link rel="canonical" href="https://daligao.github.io/free-website-submission-directory/official-checks.html">
<style>body{{background:#f4f7f3;color:#122733;font:16px/1.6 system-ui,sans-serif;margin:0}}header,main,footer{{max-width:920px;margin:auto;padding:20px}}a{{color:#145b46}}h1{{font-size:clamp(2rem,6vw,3.4rem);line-height:1.15}}.note{{background:#e7efe8;padding:14px;border-left:4px solid #205b48}}article{{background:white;padding:18px;margin:12px 0;border:1px solid #d5dfd8;border-radius:9px;overflow-wrap:anywhere}}h2{{margin:0;font-size:1.3rem}}article p{{margin:8px 0}}.muted{{color:#485e67;font-size:.9rem}}footer{{font-size:.85rem}}:focus-visible{{outline:3px solid #327b63;outline-offset:3px}}</style></head>
<body><header><a href="./">← Search the full directory</a><h1>Official-source checks</h1><p>{counts}.</p><p class="note">These entries have a dated check of the platform's own public pages. An official-source check is not proof that every form works, that a listing was accepted, or that a link will be indexed or followed. Recheck current rules and relevance before submitting.</p><p><a href="./?evidence=official-checked">Filter in the interactive directory</a> · <a href="./official-checks.csv" download>Download official-check CSV</a> · <a href="./directories.csv" download>Full data</a> · <a href="https://github.com/daligao/free-website-submission-directory/blob/main/DATA-DICTIONARY.md">Data dictionary</a></p></header>
<main aria-label="Checked platforms">{''.join(cards)}</main>
<footer>Maintained by <a href="https://github.com/daligao/free-website-submission-directory">Free Website Submission Directory contributors</a>. <a href="https://github.com/daligao/free-website-submission-directory/blob/main/SOURCES.md">Sources</a> · <a href="https://github.com/daligao/free-website-submission-directory/blob/main/CITATION.cff">Cite this dataset</a>.</footer></body></html>
"""
    path=ROOT/"official-checks.html"
    csv_path=ROOT/"official-checks.csv"
    buf=io.StringIO(newline="")
    writer=csv.DictWriter(buf,fieldnames=fields,lineterminator="\n")
    writer.writeheader()
    writer.writerows(official)
    csv_text=buf.getvalue()
    if args.check:
        if not path.exists() or path.read_text(encoding="utf-8")!=page or not csv_path.exists() or csv_path.read_text(encoding="utf-8")!=csv_text:
            raise SystemExit("official-checks.html is stale; run scripts/build-official-checks.py")
        print(counts+" — matches generated page")
    else:
        path.write_text(page,encoding="utf-8")
        csv_path.write_text(csv_text,encoding="utf-8")
if __name__=="__main__":main()
