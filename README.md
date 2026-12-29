# Free Website Submission Directory

A searchable directory of places to submit an independent website or tool.
**[Browse the web directory](https://daligao.github.io/free-website-submission-directory/)** · [Download the CSV](./directories.csv)

## What is in the list?

**3,834 public channels**, deduplicated by domain.

- **766 official-source checks:** we reviewed the platform's own pricing, submission page, or documentation. We did not submit to every platform or complete every form.
- **3,068 source leads:** public candidate links, not individually checked. Some sources report a free route; others do not state pricing. A reference page may not be a submission form. Before using a lead, check pricing, eligibility, and badge or return-link rules on the official site.

The directory does not promise publication, a followed link, indexing, rankings, or traffic. A submission receipt is not evidence of a live backlink.

## Search, filter and reuse

- [Official-source checks](https://daligao.github.io/free-website-submission-directory/official-checks.html): a static, linkable shortlist of dated official-page evidence.
- [Interactive browser](https://daligao.github.io/free-website-submission-directory/): filter by audience, pricing evidence, submission method, badge condition and source; export the filtered data in CSV or JSON and share the exact search.
- [Data dictionary](./DATA-DICTIONARY.md) · [Citation metadata](./CITATION.cff) · [Changelog](./CHANGELOG.md).
- All filtering is local in the browser. No accounts, third-party trackers or submissions are required to use this directory.

## Source registry and maintenance

[Upstream sources and integration status](./SOURCES.md) · [How to maintain and verify the directory](./MAINTENANCE.md).

The December 27 update adds 36 unique public-source leads or checked routes and refreshes source-reported free and badge evidence for 13 existing records. The vast majority of entries still require official verification before use.

## Free backlink evidence checker

[Open the checker](https://daligao.github.io/free-website-submission-directory/backlink-checker.html) to inspect pasted public-page HTML for a matching link, link qualifiers, a canonical declaration, and HTML noindex hints. It runs entirely in your browser, without submitting your data. It does not prove live access, indexing, or ranking impact.

## Built by Chinese Fortune Tools

We started this directory while looking for relevant places to share [Chinese Fortune Tools](https://chinesefortunetools.com/), a collection of free tools for exploring Chinese culture, including a [Feng Shui Room Planner](https://chinesefortunetools.com/feng-shui/room-planner/), Chinese zodiac calculators, and lunar calendar tools.

If you fork or adapt the directory, retain the applicable data credits below. The project link above is an attribution, not a reciprocal-link requirement.

## Data credits

**Data: [launch-directories by Victor Studios](https://github.com/victor-studios/launch-directories) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Includes data from [Listaify](https://listaify.com) (CC BY 4.0).** We selected, deduplicated, normalized and relabeled source rows, kept the underlying link-check dates, and removed private workflow data and tracking parameters. The original license applies to the derived source rows.

Additional public data sources and applicable notices are documented in [DATA-SOURCES.md](./DATA-SOURCES.md). The import skips private workbooks and records, known risk or inactive entries, known paid-only or mandatory-link paths, and standalone subreddit posts. Unknown pricing is not considered free.

Official-source rows reference the platform's own public rules; see the CSV for the links and dates.

## Corrections

Please include the platform, an official source, the rule that changed, and the date you checked. Do not post private contacts, account information, receipts, or requests for reciprocal links.

The webpage reads `directories.csv` directly. To preview it locally, serve the repository over HTTP (for example, `python3 -m http.server`) instead of opening the HTML as a file.

## Reproducibility

Run `node --test tests/directory.test.js` to check data parsing, filter semantics, and exports. Run `python3 scripts/build-official-checks.py --check` to check the static shortlist; regenerate it after changing the CSV.
